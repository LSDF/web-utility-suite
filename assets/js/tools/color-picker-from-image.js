/**
 * assets/js/tools/color-picker-from-image.js
 * Pick any colour from a picture (with a magnifier), and get the picture's
 * main colour palette. HEX / RGB / HSL ready to copy. In the browser.
 */
import { h, copy, toast } from '../core/dom.js';
import { rgbToHsl } from './color-converter.js';

const hex2 = (n) => n.toString(16).padStart(2, '0');
const toHex = (r, g, b) => '#' + hex2(r) + hex2(g) + hex2(b);

/** Main colours by k-means on a downsampled copy. */
function palette(canvas, k) {
  const s = Math.min(1, 120 / Math.max(canvas.width, canvas.height));
  const t = document.createElement('canvas');
  t.width = Math.max(1, Math.round(canvas.width * s)); t.height = Math.max(1, Math.round(canvas.height * s));
  const ctx = t.getContext('2d', { willReadFrequently: true });
  ctx.drawImage(canvas, 0, 0, t.width, t.height);
  const d = ctx.getImageData(0, 0, t.width, t.height).data;
  const px = [];
  for (let i = 0; i < d.length; i += 4) if (d[i + 3] > 128) px.push([d[i], d[i + 1], d[i + 2]]);
  if (!px.length) return [];
  let cent = Array.from({ length: k }, (_, i) => px[Math.floor((i + 0.5) * px.length / k)].slice());
  let counts = new Array(k).fill(0);
  for (let it = 0; it < 10; it++) {
    const sum = cent.map(() => [0, 0, 0]); counts = new Array(k).fill(0);
    px.forEach((p) => {
      let best = 0, bd = Infinity;
      cent.forEach((c, j) => { const dd = (p[0] - c[0]) ** 2 + (p[1] - c[1]) ** 2 + (p[2] - c[2]) ** 2; if (dd < bd) { bd = dd; best = j; } });
      sum[best][0] += p[0]; sum[best][1] += p[1]; sum[best][2] += p[2]; counts[best]++;
    });
    cent = cent.map((c, j) => (counts[j] ? sum[j].map((v) => Math.round(v / counts[j])) : c));
  }
  return cent.map((c, j) => ({ rgb: c, share: counts[j] / px.length })).filter((c) => c.share > 0.01).sort((a, b) => b.share - a.share);
}

export function mount(root) {
  const canvas = h('canvas', { class: 'picker-canvas hidden', 'aria-label': 'Picture: click to pick a colour' });
  const lens = h('canvas', { class: 'picker-lens hidden', width: 110, height: 110 });
  const wrap = h('div', { class: 'relative' }, canvas, lens);
  const picked = h('div', { class: 'hidden mt-4' });
  const pal = h('div', { class: 'hidden mt-5' });
  let ctx = null;

  function swatchCard(r, g, b, title) {
    const hex = toHex(r, g, b).toUpperCase(), hsl = rgbToHsl(r, g, b);
    const line = (label, v) => h('button', { type: 'button', class: 'flex w-full items-center justify-between gap-3 rounded-lg border border-slate-200 px-3 py-2 text-left hover:border-brand-400 dark:border-slate-800', onclick: () => copy(v) },
      h('span', { class: 'text-xs font-semibold uppercase tracking-wide text-slate-500', text: label }), h('code', { class: 'mono text-sm', text: v }));
    return h('div', { class: 'grid gap-3 sm:grid-cols-[8rem_1fr]' },
      h('div', { class: 'swatch', style: { height: '100%', minHeight: '6rem', background: hex } }),
      h('div', { class: 'grid gap-2' }, h('p', { class: 'text-sm font-semibold', text: title }),
        line('HEX', hex), line('RGB', 'rgb(' + r + ', ' + g + ', ' + b + ')'), line('HSL', 'hsl(' + hsl.h + ', ' + hsl.s + '%, ' + hsl.l + '%)')));
  }

  function at(e) {
    const r = canvas.getBoundingClientRect();
    const x = Math.floor((e.clientX - r.left) * canvas.width / r.width), y = Math.floor((e.clientY - r.top) * canvas.height / r.height);
    return { x: Math.max(0, Math.min(canvas.width - 1, x)), y: Math.max(0, Math.min(canvas.height - 1, y)), cx: e.clientX - r.left, cy: e.clientY - r.top };
  }

  canvas.addEventListener('pointermove', (e) => {
    if (!ctx) return;
    const p = at(e);
    const l = lens.getContext('2d');
    l.imageSmoothingEnabled = false;
    l.clearRect(0, 0, 110, 110);
    l.drawImage(canvas, p.x - 5, p.y - 5, 11, 11, 0, 0, 110, 110);
    l.strokeStyle = '#fff'; l.lineWidth = 2; l.strokeRect(50, 50, 10, 10); l.strokeStyle = '#000'; l.lineWidth = 1; l.strokeRect(49, 49, 12, 12);
    lens.style.left = (p.cx + 18) + 'px'; lens.style.top = (p.cy - 128) + 'px';
    lens.classList.remove('hidden');
  });
  canvas.addEventListener('pointerleave', () => lens.classList.add('hidden'));
  canvas.addEventListener('click', (e) => {
    if (!ctx) return;
    const p = at(e);
    const [r, g, b] = ctx.getImageData(p.x, p.y, 1, 1).data;
    picked.textContent = '';
    picked.append(swatchCard(r, g, b, 'Picked colour (click a value to copy)'));
    picked.classList.remove('hidden');
    copy(toHex(r, g, b).toUpperCase());
  });

  function load(file) {
    if (!file || !/^image\//.test(file.type)) { toast('Please choose a picture', 'error'); return; }
    const url = URL.createObjectURL(file);
    const im = new Image();
    im.onload = () => {
      const s = Math.min(1, 1600 / Math.max(im.naturalWidth, im.naturalHeight));
      canvas.width = Math.round(im.naturalWidth * s); canvas.height = Math.round(im.naturalHeight * s);
      ctx = canvas.getContext('2d', { willReadFrequently: true });
      ctx.drawImage(im, 0, 0, canvas.width, canvas.height);
      URL.revokeObjectURL(url);
      canvas.classList.remove('hidden');
      const cols = palette(canvas, 6);
      pal.textContent = '';
      pal.append(h('span', { class: 'label', text: 'Main colours in this picture (click to copy)' }),
        h('div', { class: 'grid grid-cols-3 gap-2 sm:grid-cols-6' }, cols.map((c) => {
          const hex = toHex(...c.rgb).toUpperCase();
          return h('button', { type: 'button', class: 'text-center', title: 'Copy ' + hex, onclick: () => copy(hex) },
            h('div', { class: 'swatch', style: { background: hex, height: '3.5rem' } }),
            h('span', { class: 'mono mt-1 block text-xs', text: hex }), h('span', { class: 'block text-[10px] text-slate-500', text: Math.round(c.share * 100) + '%' }));
        })),
        h('div', { class: 'mt-2' }, h('button', { type: 'button', class: 'btn btn-ghost btn-sm', text: 'Copy palette as CSS', onclick: () => copy(':root {\n' + cols.map((c, i) => '  --color-' + (i + 1) + ': ' + toHex(...c.rgb) + ';').join('\n') + '\n}') })));
      pal.classList.remove('hidden');
    };
    im.onerror = () => { URL.revokeObjectURL(url); toast('This picture could not be opened', 'error'); };
    im.src = url;
  }

  const input = h('input', { type: 'file', id: 'picker-file', class: 'sr-only', accept: 'image/*' });
  const zone = h('label', { class: 'dropzone block cursor-pointer', for: 'picker-file' },
    h('p', { class: 'text-base font-semibold text-slate-900 dark:text-white', text: 'Drop a picture or screenshot here, or click to choose' }),
    h('p', { class: 'hint mt-1', text: 'Then click anywhere on it to pick a colour. You can also paste a screenshot. Nothing is uploaded.' }), input);
  ['dragenter', 'dragover'].forEach((ev) => zone.addEventListener(ev, (e) => { e.preventDefault(); zone.classList.add('is-dragging'); }));
  ['dragleave', 'drop'].forEach((ev) => zone.addEventListener(ev, (e) => { e.preventDefault(); zone.classList.remove('is-dragging'); }));
  zone.addEventListener('drop', (e) => load(e.dataTransfer && e.dataTransfer.files[0]));
  input.addEventListener('change', () => { load(input.files[0]); input.value = ''; });

  root.append(zone, h('p', { class: 'hint mt-3', text: 'Tip: on screen, the magnifier shows the exact pixel under your pointer. The colour you click is copied as HEX automatically.' }), h('div', { class: 'mt-3' }, wrap), picked, pal);
  return () => {};
}
