/** Turn an SVG file or pasted SVG code into a PNG, JPG or WebP of any size. */
import { h, field, select, btn, alertBox, debounce, bytes, download } from '../core/dom.js';
import { dropzone, baseName, toBlob } from './shared/pdf-common.js';

export function mount(root) {
  let img = null, name = 'image', ratio = 1, url = '';
  const code = h('textarea', { class: 'field mono', rows: 5, spellcheck: 'false', placeholder: '<svg xmlns="http://www.w3.org/2000/svg" ...>', 'aria-label': 'SVG code' });
  const width = field({ type: 'number', min: 1, max: 8000, id: 'svg-w' });
  const height = field({ type: 'number', min: 1, max: 8000, id: 'svg-h' });
  const type = select({ id: 'svg-t' }, [['image/png', 'PNG'], ['image/jpeg', 'JPG'], ['image/webp', 'WebP']]);
  const bg = select({ id: 'svg-b' }, [['', 'Transparent'], ['#ffffff', 'White'], ['#000000', 'Black']]);
  const canvas = h('canvas', { class: 'max-w-full rounded border border-slate-200', style: { maxHeight: '420px', background: 'repeating-conic-gradient(#e2e8f0 0 25%, #fff 0 50%) 0 0 / 20px 20px' } });
  const msg = h('div', { class: 'mt-3' });
  const lab = (t, n) => h('div', {}, h('label', { class: 'label', for: n.id, text: t }), n);
  const presets = h('div', { class: 'flex flex-wrap gap-2' }, [64, 256, 512, 1024, 2048].map((w) => h('button', { type: 'button', class: 'chip', text: w + ' px', onclick: () => { width.value = w; sync(true); } })));
  const editor = h('div', { class: 'mt-4 hidden space-y-4' }, presets, h('div', { class: 'grid gap-4 sm:grid-cols-4' }, lab('Width', width), lab('Height', height), lab('Format', type), lab('Background', bg)), canvas,
    h('div', {}, btn('Download image', { onclick: async () => {
      const b = await toBlob(canvas, type.value, 0.93);
      download(name + '-' + canvas.width + 'x' + canvas.height + '.' + { 'image/png': 'png', 'image/jpeg': 'jpg', 'image/webp': 'webp' }[b.type], b);
      msg.replaceChildren(alertBox('success', canvas.width + ' x ' + canvas.height + ' pixels, ' + bytes(b.size) + '. Your download has started.'));
    } })));
  const clamp = (n) => Math.min(8000, Math.max(1, Math.round(n) || 1));
  function sync(fromWidth) {
    if (fromWidth) height.value = clamp(width.value / ratio); else width.value = clamp(height.value * ratio);
    paint();
  }
  function paint() {
    if (!img) return;
    canvas.width = clamp(width.value); canvas.height = clamp(height.value);
    const c = canvas.getContext('2d');
    const fill = bg.value || (type.value === 'image/jpeg' ? '#ffffff' : '');
    if (fill) { c.fillStyle = fill; c.fillRect(0, 0, canvas.width, canvas.height); }
    c.drawImage(img, 0, 0, canvas.width, canvas.height);
  }
  function load(text) {
    msg.textContent = '';
    const fail = (t) => { img = null; editor.classList.add('hidden'); msg.append(alertBox('error', t)); };
    const doc = new DOMParser().parseFromString(text.trim(), 'image/svg+xml');
    const svg = doc.documentElement;
    if (svg.nodeName.toLowerCase() !== 'svg' || doc.querySelector('parsererror')) return fail('This is not valid SVG code. It should start with <svg and end with </svg>. If it does, check that it has xmlns="http://www.w3.org/2000/svg".');
    const vb = (svg.getAttribute('viewBox') || '').split(/[\s,]+/).map(Number);
    const px = (a) => { const v = svg.getAttribute(a) || ''; return /%/.test(v) ? 0 : parseFloat(v) || 0; };
    const w = px('width') || vb[2] || 512, hh = px('height') || (vb[3] ? w * vb[3] / vb[2] : 512);
    if (vb.length !== 4) svg.setAttribute('viewBox', '0 0 ' + w + ' ' + hh);
    ratio = w / hh;
    // render at full target size, so edges stay sharp when enlarged
    const big = Math.max(1, 4096 / Math.max(w, hh));
    svg.setAttribute('width', w * big); svg.setAttribute('height', hh * big);
    if (url) URL.revokeObjectURL(url);
    url = URL.createObjectURL(new Blob([new XMLSerializer().serializeToString(svg)], { type: 'image/svg+xml' }));
    const next = new Image();
    next.onload = () => { img = next; width.value = clamp(w < 256 ? 512 : w); editor.classList.remove('hidden'); sync(true); };
    next.onerror = () => fail('The browser could not draw this SVG.');
    next.src = url;
  }
  width.addEventListener('input', () => width.value > 0 && sync(true));
  height.addEventListener('input', () => height.value > 0 && sync(false));
  [type, bg].forEach((n) => n.addEventListener('change', paint));
  code.addEventListener('input', debounce(() => code.value.trim() && load(code.value), 300));
  root.append(dropzone('svg-file', 'Drop an SVG here or click to choose', 'Logos, icons and drawings. Nothing is uploaded.', '.svg,image/svg+xml', false, async (f) => { if (f[0]) { name = baseName(f[0].name); code.value = ''; load(await f[0].text()); } }),
    h('details', { class: 'mt-3' }, h('summary', { class: 'cursor-pointer text-sm font-semibold', text: 'Or paste SVG code' }), h('div', { class: 'mt-2' }, code)), msg, editor);
  return () => { if (url) URL.revokeObjectURL(url); };
}
