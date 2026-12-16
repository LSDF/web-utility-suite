/** Favicon and app icons (16 to 512 px) from one image, plus the HTML tags. */
import { h, copy } from '../core/dom.js';
import { imagePicker, canvasDownload } from './shared/image-io.js';

const SIZES = [[16, 'favicon-16x16.png'], [32, 'favicon-32x32.png'], [48, 'favicon-48x48.png'], [180, 'apple-touch-icon.png'], [192, 'android-chrome-192x192.png'], [512, 'android-chrome-512x512.png']];
const TAGS = '<link rel="icon" type="image/png" sizes="32x32" href="/favicon-32x32.png">\n<link rel="icon" type="image/png" sizes="16x16" href="/favicon-16x16.png">\n<link rel="apple-touch-icon" sizes="180x180" href="/apple-touch-icon.png">';

export function mount(root) {
  let img = null;
  const grid = h('div', { class: 'grid gap-3 grid-cols-2 sm:grid-cols-3' });
  const bg = h('input', { type: 'color', value: '#ffffff', class: 'h-10 w-20 rounded border border-slate-300' });
  const transparent = h('input', { type: 'checkbox', checked: true });
  const radius = h('input', { type: 'range', min: '0', max: '50', value: '0', class: 'w-full' });
  const tags = h('textarea', { class: 'field mono', rows: 4, readonly: true });
  tags.value = TAGS;
  function icon(size) {
    const c = document.createElement('canvas'); c.width = c.height = size;
    const ctx = c.getContext('2d');
    const r = size * parseInt(radius.value, 10) / 100;
    ctx.beginPath(); ctx.moveTo(r, 0); ctx.arcTo(size, 0, size, size, r); ctx.arcTo(size, size, 0, size, r); ctx.arcTo(0, size, 0, 0, r); ctx.arcTo(0, 0, size, 0, r); ctx.closePath(); ctx.clip();
    if (!transparent.checked || size === 180) { ctx.fillStyle = bg.value; ctx.fillRect(0, 0, size, size); }
    const s = Math.min(img.width, img.height);
    ctx.imageSmoothingQuality = 'high';
    ctx.drawImage(img, (img.width - s) / 2, (img.height - s) / 2, s, s, 0, 0, size, size);
    return c;
  }
  function render() {
    grid.textContent = '';
    SIZES.forEach(([size, name]) => {
      const c = icon(size);
      const show = h('img', { src: c.toDataURL(), alt: name, style: 'width:' + Math.min(size, 64) + 'px;height:' + Math.min(size, 64) + 'px;image-rendering:' + (size < 64 ? 'pixelated' : 'auto') });
      grid.append(h('div', { class: 'stat flex flex-col items-center gap-2' }, show, h('p', { class: 'text-xs mono', text: name }),
        h('button', { type: 'button', class: 'btn btn-ghost btn-sm', text: 'Download', onclick: () => canvasDownload(c, name, 'image/png') })));
    });
  }
  [bg, transparent, radius].forEach((el) => el.addEventListener('input', () => img && render()));
  transparent.addEventListener('change', () => img && render());
  const panel = h('div', { class: 'hidden mt-4 space-y-4' },
    h('div', { class: 'grid gap-3 sm:grid-cols-3 items-end' },
      h('label', { class: 'flex items-center gap-2 text-sm' }, transparent, 'Keep transparency'),
      h('div', {}, h('label', { class: 'label', text: 'Background colour' }), bg),
      h('div', {}, h('label', { class: 'label', text: 'Rounded corners' }), radius)),
    grid,
    h('button', { type: 'button', class: 'btn btn-primary', text: 'Download all sizes', onclick: () => SIZES.forEach(([size, name], i) => setTimeout(() => canvasDownload(icon(size), name, 'image/png'), i * 300)) }),
    h('div', {}, h('div', { class: 'mb-1 flex items-center justify-between' }, h('span', { class: 'label mb-0', text: 'Add these tags inside <head>' }), h('button', { type: 'button', class: 'btn btn-ghost btn-sm', text: 'Copy', onclick: () => copy(tags.value) })), tags),
    h('p', { class: 'hint', text: 'Use a square logo of at least 512 × 512 for the sharpest result. Non-square images are cropped to the centre. The Apple icon always gets a solid background because iOS shows transparency as black.' }));
  const picker = imagePicker((i) => { img = i; render(); panel.classList.remove('hidden'); }, 'Choose your logo or icon (square, 512 px or larger works best)');
  root.append(picker, panel);
  return () => picker.dispose();
}
