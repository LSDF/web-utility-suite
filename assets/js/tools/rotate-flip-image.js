/** Rotate by 90/180 degrees or any angle, and flip horizontally or vertically. */
import { h } from '../core/dom.js';
import { imagePicker, canvasDownload, baseName, extFor, formatSelect } from './shared/image-io.js';

export function mount(root) {
  let img = null, file = null, angle = 0, fx = 1, fy = 1;
  const canvas = h('canvas', { class: 'max-w-full rounded border border-slate-200' });
  const custom = h('input', { class: 'field', type: 'range', min: '-180', max: '180', value: '0' });
  const customLabel = h('span', { class: 'hint', text: '0°' });
  const bg = h('select', { class: 'field' }, [['transparent', 'Transparent (PNG/WebP)'], ['#ffffff', 'White'], ['#000000', 'Black']].map(([v, l]) => h('option', { value: v, text: l })));
  const fmt = formatSelect(h, 'image/png');
  function render() {
    const rad = angle * Math.PI / 180;
    const w = Math.abs(img.width * Math.cos(rad)) + Math.abs(img.height * Math.sin(rad));
    const hh = Math.abs(img.width * Math.sin(rad)) + Math.abs(img.height * Math.cos(rad));
    canvas.width = Math.round(w); canvas.height = Math.round(hh);
    const ctx = canvas.getContext('2d');
    const fill = fmt.value === 'image/jpeg' && bg.value === 'transparent' ? '#ffffff' : bg.value;
    if (fill !== 'transparent') { ctx.fillStyle = fill; ctx.fillRect(0, 0, w, hh); }
    ctx.translate(w / 2, hh / 2); ctx.rotate(rad); ctx.scale(fx, fy);
    ctx.drawImage(img, -img.width / 2, -img.height / 2);
    customLabel.textContent = angle + '°';
  }
  const b = (t, fn) => h('button', { type: 'button', class: 'btn btn-ghost', text: t, onclick: () => { fn(); render(); } });
  const editor = h('div', { class: 'hidden mt-4 space-y-3' },
    h('div', { class: 'flex flex-wrap gap-2' },
      b('↺ Rotate left', () => { angle = ((angle - 90 + 540) % 360) - 180; custom.value = angle; }),
      b('↻ Rotate right', () => { angle = ((angle + 90 + 540) % 360) - 180; custom.value = angle; }),
      b('⇋ Flip horizontal', () => { fx *= -1; }),
      b('⇵ Flip vertical', () => { fy *= -1; }),
      b('Reset', () => { angle = 0; fx = 1; fy = 1; custom.value = 0; })),
    h('div', {}, h('label', { class: 'label', text: 'Straighten (any angle)' }), custom, customLabel),
    h('div', { class: 'grid gap-3 sm:grid-cols-3' },
      h('div', {}, h('label', { class: 'label', text: 'Corner background' }), bg),
      h('div', {}, h('label', { class: 'label', text: 'Save as' }), fmt),
      h('div', { class: 'flex items-end' }, h('button', { type: 'button', class: 'btn btn-primary w-full', text: 'Download', onclick: () => canvasDownload(canvas, baseName(file) + '-rotated.' + extFor(fmt.value), fmt.value) }))),
    canvas);
  custom.addEventListener('input', () => { angle = parseInt(custom.value, 10); render(); });
  [bg, fmt].forEach((s) => s.addEventListener('change', render));
  const picker = imagePicker((i, f) => { img = i; file = f; angle = 0; fx = 1; fy = 1; custom.value = 0; render(); editor.classList.remove('hidden'); });
  root.append(picker, editor);
  return () => picker.dispose();
}
