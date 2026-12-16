/** Add a text or logo watermark to a photo. Browser only. */
import { h } from '../core/dom.js';
import { imagePicker, canvasDownload, baseName, extFor, formatSelect } from './shared/image-io.js';

export function mount(root) {
  let img = null, file = null, logo = null;
  const canvas = h('canvas', { class: 'max-w-full rounded border border-slate-200' });
  const text = h('input', { class: 'field', type: 'text', value: '© Your Brand' });
  const color = h('input', { type: 'color', value: '#ffffff', class: 'h-10 w-20 rounded border border-slate-300' });
  const size = h('input', { type: 'range', min: '2', max: '20', value: '6', class: 'w-full' });
  const opacity = h('input', { type: 'range', min: '10', max: '100', value: '60', class: 'w-full' });
  const position = h('select', { class: 'field' }, [['br', 'Bottom right'], ['bl', 'Bottom left'], ['tr', 'Top right'], ['tl', 'Top left'], ['c', 'Centre'], ['tile', 'Repeat across the image']].map(([v, l]) => h('option', { value: v, text: l })));
  const fmt = formatSelect(h, 'image/jpeg');
  const logoInput = h('input', { type: 'file', accept: 'image/*', class: 'field' });
  logoInput.addEventListener('change', () => { const f = logoInput.files[0]; if (!f) return; const i = new Image(); i.onload = () => { logo = i; render(); }; i.src = URL.createObjectURL(f); });

  function render() {
    if (!img) return;
    canvas.width = img.width; canvas.height = img.height;
    const ctx = canvas.getContext('2d');
    ctx.drawImage(img, 0, 0);
    ctx.globalAlpha = parseInt(opacity.value, 10) / 100;
    const s = Math.min(img.width, img.height) * parseInt(size.value, 10) / 100;
    const pad = s * 0.6;
    let w, hh, drawAt;
    if (logo) { hh = s * 1.6; w = logo.width * hh / logo.height; drawAt = (x, y) => ctx.drawImage(logo, x, y - hh, w, hh); }
    else {
      ctx.font = '600 ' + Math.round(s) + 'px Inter, Arial, sans-serif';
      ctx.fillStyle = color.value; ctx.shadowColor = 'rgba(0,0,0,.35)'; ctx.shadowBlur = s / 8;
      w = ctx.measureText(text.value).width; hh = s; ctx.textBaseline = 'bottom';
      drawAt = (x, y) => ctx.fillText(text.value, x, y);
    }
    const p = position.value;
    if (p === 'tile') {
      ctx.save(); ctx.translate(img.width / 2, img.height / 2); ctx.rotate(-Math.PI / 8); ctx.translate(-img.width, -img.height);
      for (let y = 0; y < img.height * 2; y += hh * 4) for (let x = 0; x < img.width * 2; x += w + s * 3) drawAt(x, y);
      ctx.restore();
    } else {
      const x = p.includes('l') ? pad : p === 'c' ? (img.width - w) / 2 : img.width - w - pad;
      const y = p.includes('t') ? pad + hh : p === 'c' ? (img.height + hh) / 2 : img.height - pad;
      drawAt(x, y);
    }
    ctx.globalAlpha = 1; ctx.shadowBlur = 0;
  }
  [text, color, size, opacity, position].forEach((el) => el.addEventListener('input', render));
  position.addEventListener('change', render);
  const editor = h('div', { class: 'hidden mt-4 space-y-3' },
    h('div', { class: 'grid gap-3 sm:grid-cols-2' },
      h('div', {}, h('label', { class: 'label', text: 'Watermark text' }), text),
      h('div', {}, h('label', { class: 'label', text: 'Or use a logo (PNG with transparency works best)' }), logoInput),
      h('div', {}, h('label', { class: 'label', text: 'Text colour' }), color),
      h('div', {}, h('label', { class: 'label', text: 'Position' }), position),
      h('div', {}, h('label', { class: 'label', text: 'Size' }), size),
      h('div', {}, h('label', { class: 'label', text: 'Opacity' }), opacity),
      h('div', {}, h('label', { class: 'label', text: 'Save as' }), fmt),
      h('div', { class: 'flex items-end gap-2' },
        h('button', { type: 'button', class: 'btn btn-primary', text: 'Download', onclick: () => canvasDownload(canvas, baseName(file) + '-watermarked.' + extFor(fmt.value), fmt.value, 0.9) }),
        h('button', { type: 'button', class: 'btn btn-ghost', text: 'Remove logo', onclick: () => { logo = null; logoInput.value = ''; render(); } }))),
    canvas);
  const picker = imagePicker((i, f) => { img = i; file = f; render(); editor.classList.remove('hidden'); });
  root.append(picker, editor);
  return () => picker.dispose();
}
