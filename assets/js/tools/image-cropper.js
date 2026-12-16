/** Crop an image by dragging a box or choosing an aspect ratio. Browser only. */
import { h } from '../core/dom.js';
import { imagePicker, canvasDownload, baseName, extFor, formatSelect } from './shared/image-io.js';

export function mount(root) {
  let img = null, file = null, crop = null, drag = null, scale = 1;
  const canvas = h('canvas', { class: 'max-w-full rounded border border-slate-200 touch-none', style: 'cursor:crosshair' });
  const ratio = h('select', { class: 'field' }, [['free', 'Free'], ['1', '1:1 square'], ['1.7778', '16:9'], ['0.5625', '9:16 story'], ['0.8', '4:5 Instagram portrait'], ['1.3333', '4:3'], ['1.9048', '1.91:1 link preview']].map(([v, l]) => h('option', { value: v, text: l })));
  const fmt = formatSelect(h, 'image/png');
  const info = h('p', { class: 'hint' });
  const editor = h('div', { class: 'hidden mt-4 space-y-3' },
    h('div', { class: 'grid gap-3 sm:grid-cols-3' },
      h('div', {}, h('label', { class: 'label', text: 'Aspect ratio' }), ratio),
      h('div', {}, h('label', { class: 'label', text: 'Save as' }), fmt),
      h('div', { class: 'flex items-end' }, h('button', { type: 'button', class: 'btn btn-primary w-full', text: 'Download cropped image', onclick: save }))),
    canvas, info);

  function fitRatio(c) {
    const r = parseFloat(ratio.value);
    if (!r) return c;
    let { x, y, w, h: hh } = c;
    if (w / hh > r) w = hh * r; else hh = w / r;
    return { x, y, w, h: hh };
  }
  function defaultCrop() {
    const r = parseFloat(ratio.value) || img.width / img.height;
    let w = img.width * 0.8, hh = w / r;
    if (hh > img.height * 0.8) { hh = img.height * 0.8; w = hh * r; }
    crop = { x: (img.width - w) / 2, y: (img.height - hh) / 2, w, h: hh };
  }
  function draw() {
    const ctx = canvas.getContext('2d');
    ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
    ctx.fillStyle = 'rgba(0,0,0,.5)';
    const c = { x: crop.x / scale, y: crop.y / scale, w: crop.w / scale, h: crop.h / scale };
    ctx.fillRect(0, 0, canvas.width, c.y);
    ctx.fillRect(0, c.y + c.h, canvas.width, canvas.height - c.y - c.h);
    ctx.fillRect(0, c.y, c.x, c.h);
    ctx.fillRect(c.x + c.w, c.y, canvas.width - c.x - c.w, c.h);
    ctx.strokeStyle = '#fff'; ctx.lineWidth = 2; ctx.strokeRect(c.x, c.y, c.w, c.h);
    info.textContent = 'Crop: ' + Math.round(crop.w) + ' × ' + Math.round(crop.h) + ' px from a ' + img.width + ' × ' + img.height + ' image. Drag on the image to draw a new box.';
  }
  function pos(e) {
    const r = canvas.getBoundingClientRect();
    const p = e.touches ? e.touches[0] : e;
    return { x: (p.clientX - r.left) * (img.width / r.width), y: (p.clientY - r.top) * (img.height / r.height) };
  }
  function start(e) { e.preventDefault(); drag = pos(e); }
  function move(e) {
    if (!drag) return; e.preventDefault();
    const p = pos(e);
    let c = { x: Math.min(drag.x, p.x), y: Math.min(drag.y, p.y), w: Math.abs(p.x - drag.x), h: Math.abs(p.y - drag.y) };
    c = fitRatio(c);
    if (p.x < drag.x) c.x = drag.x - c.w;
    if (p.y < drag.y) c.y = drag.y - c.h;
    c.x = Math.max(0, c.x); c.y = Math.max(0, c.y);
    c.w = Math.min(c.w, img.width - c.x); c.h = Math.min(c.h, img.height - c.y);
    if (c.w > 4 && c.h > 4) { crop = c; draw(); }
  }
  function end() { drag = null; }
  ['mousedown', 'touchstart'].forEach((ev) => canvas.addEventListener(ev, start, { passive: false }));
  ['mousemove', 'touchmove'].forEach((ev) => canvas.addEventListener(ev, move, { passive: false }));
  ['mouseup', 'mouseleave', 'touchend'].forEach((ev) => canvas.addEventListener(ev, end));
  ratio.addEventListener('change', () => { if (img) { defaultCrop(); draw(); } });

  function save() {
    const out = document.createElement('canvas');
    out.width = Math.round(crop.w); out.height = Math.round(crop.h);
    const ctx = out.getContext('2d');
    if (fmt.value === 'image/jpeg') { ctx.fillStyle = '#fff'; ctx.fillRect(0, 0, out.width, out.height); }
    ctx.drawImage(img, crop.x, crop.y, crop.w, crop.h, 0, 0, out.width, out.height);
    canvasDownload(out, baseName(file) + '-cropped.' + extFor(fmt.value), fmt.value);
  }
  const picker = imagePicker((i, f) => {
    img = i; file = f;
    scale = Math.max(1, img.width / 900);
    canvas.width = Math.round(img.width / scale); canvas.height = Math.round(img.height / scale);
    defaultCrop(); draw(); editor.classList.remove('hidden');
  });
  root.append(picker, editor);
  return () => picker.dispose();
}
