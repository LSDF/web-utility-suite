/** Resize and crop a photo to the exact size each social platform wants. */
import { h } from '../core/dom.js';
import { imagePicker, canvasDownload, baseName } from './shared/image-io.js';

const PRESETS = [
  ['Instagram post (square)', 1080, 1080], ['Instagram post (portrait 4:5)', 1080, 1350], ['Instagram / TikTok / Reels story', 1080, 1920],
  ['Facebook post', 1200, 630], ['Facebook cover', 851, 315], ['X (Twitter) post', 1600, 900], ['X header', 1500, 500],
  ['LinkedIn post', 1200, 627], ['LinkedIn banner', 1584, 396], ['YouTube thumbnail', 1280, 720], ['YouTube channel banner', 2560, 1440],
  ['Pinterest pin', 1000, 1500], ['WhatsApp status', 1080, 1920], ['Google Business post', 1200, 900], ['Profile picture', 800, 800],
];

export function mount(root) {
  let img = null, file = null;
  const preset = h('select', { class: 'field' }, PRESETS.map(([n, w, hh], i) => h('option', { value: String(i), text: n + ' — ' + w + ' × ' + hh })));
  const fit = h('select', { class: 'field' }, [['cover', 'Fill and crop (no borders)'], ['contain', 'Fit whole image (add background)']].map(([v, l]) => h('option', { value: v, text: l })));
  const bg = h('input', { type: 'color', value: '#ffffff', class: 'h-10 w-20 rounded border border-slate-300' });
  const posX = h('input', { type: 'range', min: '0', max: '100', value: '50', class: 'w-full' });
  const posY = h('input', { type: 'range', min: '0', max: '100', value: '50', class: 'w-full' });
  const canvas = h('canvas', { class: 'max-w-full max-h-[70vh] rounded border border-slate-200' });
  function render() {
    const [, W, H] = PRESETS[+preset.value];
    canvas.width = W; canvas.height = H;
    const ctx = canvas.getContext('2d');
    ctx.fillStyle = bg.value; ctx.fillRect(0, 0, W, H);
    const s = fit.value === 'cover' ? Math.max(W / img.width, H / img.height) : Math.min(W / img.width, H / img.height);
    const w = img.width * s, hh = img.height * s;
    const x = (W - w) * (+posX.value / 100), y = (H - hh) * (+posY.value / 100);
    ctx.imageSmoothingQuality = 'high';
    ctx.drawImage(img, x, y, w, hh);
  }
  [preset, fit, bg, posX, posY].forEach((el) => { el.addEventListener('input', () => img && render()); el.addEventListener('change', () => img && render()); });
  const editor = h('div', { class: 'hidden mt-4 space-y-3' },
    h('div', { class: 'grid gap-3 sm:grid-cols-2' },
      h('div', {}, h('label', { class: 'label', text: 'Size' }), preset),
      h('div', {}, h('label', { class: 'label', text: 'How to fit' }), fit),
      h('div', {}, h('label', { class: 'label', text: 'Move left / right' }), posX),
      h('div', {}, h('label', { class: 'label', text: 'Move up / down' }), posY),
      h('div', {}, h('label', { class: 'label', text: 'Background (for Fit)' }), bg),
      h('div', { class: 'flex items-end' }, h('button', { type: 'button', class: 'btn btn-primary w-full', text: 'Download JPG', onclick: () => canvasDownload(canvas, baseName(file) + '-' + PRESETS[+preset.value][1] + 'x' + PRESETS[+preset.value][2] + '.jpg', 'image/jpeg', 0.9) }))),
    canvas,
    h('p', { class: 'hint', text: 'Sizes are the commonly recommended upload sizes. Platforms change them from time to time and some crop the preview, so keep text away from the edges.' }));
  const picker = imagePicker((i, f) => { img = i; file = f; render(); editor.classList.remove('hidden'); });
  root.append(picker, editor);
  return () => picker.dispose();
}
