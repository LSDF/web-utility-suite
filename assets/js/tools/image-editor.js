/**
 * assets/js/tools/image-editor.js
 * A simple image editor and screenshot annotator, in the browser:
 * crop, rotate, flip, draw, arrows, boxes, highlighter, text, blur / pixelate
 * to hide private details, undo / redo, save as PNG or JPG.
 * The picture never leaves the device.
 */
import { h, btn, ghost, download, alertBox, toast } from '../core/dom.js';

const TOOLS = [
  ['crop', 'Crop'], ['pen', 'Draw'], ['arrow', 'Arrow'], ['rect', 'Box'],
  ['highlight', 'Highlight'], ['text', 'Text'], ['pixelate', 'Hide (pixelate)'], ['blur', 'Blur'],
];

export function mount(root) {
  const img = document.createElement('canvas');     // the picture itself
  const view = h('canvas', { class: 'editor-canvas', 'aria-label': 'Picture being edited' });
  const overlay = h('canvas', { class: 'editor-overlay' });
  const stage = h('div', { class: 'editor-stage hidden' }, view, overlay);
  const result = h('div', { class: 'mt-3' });
  let tool = 'pen', color = '#ef4444', size = 6, history = [], future = [], name = 'image';
  let drag = null, penPath = null, cropRect = null;

  const colorIn = h('input', { type: 'color', value: color, 'aria-label': 'Colour', class: 'h-10 w-12 cursor-pointer rounded border border-slate-300 bg-transparent p-0.5 dark:border-slate-700' });
  const sizeIn = h('input', { type: 'range', min: 2, max: 40, value: size, 'aria-label': 'Size', class: 'w-28' });
  const textIn = h('input', { class: 'field', type: 'text', value: 'Text', placeholder: 'Text to add', 'aria-label': 'Text to add', style: { maxWidth: '12rem' } });
  const toolBtns = TOOLS.map(([k, label]) => {
    const b = h('button', { type: 'button', text: label, 'aria-pressed': String(k === tool) });
    b.addEventListener('click', () => { tool = k; toolBtns.forEach((x) => x.setAttribute('aria-pressed', String(x === b))); cropRect = null; clearOverlay(); cropBar.classList.toggle('hidden', k !== 'crop'); textWrap.classList.toggle('hidden', k !== 'text'); hint.textContent = HINTS[k]; });
    return b;
  });
  const HINTS = {
    crop: 'Drag over the area to keep, then click Apply crop.', pen: 'Drag to draw freehand.', arrow: 'Drag from the start to the tip of the arrow.',
    rect: 'Drag to draw a box.', highlight: 'Drag over text to highlight it.', text: 'Type your text above, then click where it should go.',
    pixelate: 'Drag over names, numbers or faces to pixelate them.', blur: 'Drag over an area to blur it.',
  };
  const hint = h('p', { class: 'hint', text: HINTS[tool] });
  const cropBar = h('div', { class: 'hidden flex gap-2' }, btn('Apply crop', { class: 'btn btn-primary btn-sm', onclick: applyCrop }), ghost('Cancel', { class: 'btn btn-ghost btn-sm', onclick: () => { cropRect = null; clearOverlay(); } }));
  const textWrap = h('div', { class: 'hidden' }, textIn);
  colorIn.addEventListener('input', () => { color = colorIn.value; });
  sizeIn.addEventListener('input', () => { size = +sizeIn.value; });

  const toolbar = h('div', { class: 'editor-toolbar hidden' },
    h('div', { class: 'seg flex-wrap', role: 'group', 'aria-label': 'Tool' }, toolBtns),
    h('div', { class: 'flex flex-wrap items-center gap-3' },
      colorIn, h('label', { class: 'flex items-center gap-2 text-sm' }, 'Size', sizeIn), textWrap, cropBar,
      h('span', { class: 'flex-1' }),
      ghost('↶ Undo', { class: 'btn btn-ghost btn-sm', onclick: undo }), ghost('↷ Redo', { class: 'btn btn-ghost btn-sm', onclick: redo }),
      ghost('⟲ Rotate', { class: 'btn btn-ghost btn-sm', onclick: () => rotate(-1) }), ghost('⟳ Rotate', { class: 'btn btn-ghost btn-sm', onclick: () => rotate(1) }),
      ghost('⇋ Flip', { class: 'btn btn-ghost btn-sm', onclick: () => flip() })),
    hint);
  const saveBar = h('div', { class: 'mt-4 hidden flex flex-wrap gap-2' },
    btn('Save as PNG', { onclick: () => save('png') }), ghost('Save as JPG', { onclick: () => save('jpg') }), ghost('Copy image', { onclick: copyImage }), ghost('Open another picture', { onclick: () => input.click() }));

  /* ----------------------------------------------------------- loading */
  const input = h('input', { type: 'file', id: 'editor-file', class: 'sr-only', accept: 'image/*' });
  const zone = h('label', { class: 'dropzone block cursor-pointer', for: 'editor-file' },
    h('p', { class: 'text-base font-semibold text-slate-900 dark:text-white', text: 'Drop a picture or screenshot here, or click to choose' }),
    h('p', { class: 'hint mt-1', text: 'You can also paste a screenshot with Ctrl+V / ⌘ V. Edited on your device: nothing is uploaded.' }), input);

  function load(file) {
    if (!file || !/^image\//.test(file.type)) { toast('Please choose a picture', 'error'); return; }
    const url = URL.createObjectURL(file);
    const im = new Image();
    im.onload = () => {
      img.width = im.naturalWidth; img.height = im.naturalHeight;
      img.getContext('2d').drawImage(im, 0, 0);
      URL.revokeObjectURL(url);
      name = (file.name || 'screenshot').replace(/\.[^.]+$/, '') || 'image';
      history = []; future = [];
      [stage, toolbar, saveBar].forEach((el) => el.classList.remove('hidden'));
      zone.classList.add('hidden');
      result.textContent = '';
      redraw();
      stage.scrollIntoView({ behavior: 'smooth', block: 'center' });
    };
    im.onerror = () => { URL.revokeObjectURL(url); toast('This picture could not be opened', 'error'); };
    im.src = url;
  }

  /* ------------------------------------------------------------ helpers */
  function redraw() {
    view.width = overlay.width = img.width; view.height = overlay.height = img.height;
    view.getContext('2d').drawImage(img, 0, 0);
  }
  function clearOverlay() { overlay.getContext('2d').clearRect(0, 0, overlay.width, overlay.height); }
  function snapshot() { history.push(img.toDataURL('image/png')); if (history.length > 25) history.shift(); future = []; }
  function restore(url) { const im = new Image(); im.onload = () => { img.width = im.width; img.height = im.height; img.getContext('2d').drawImage(im, 0, 0); redraw(); }; im.src = url; }
  function undo() { if (!history.length) return; future.push(img.toDataURL('image/png')); restore(history.pop()); }
  function redo() { if (!future.length) return; history.push(img.toDataURL('image/png')); restore(future.pop()); }
  function pos(e) {
    const r = view.getBoundingClientRect();
    return { x: (e.clientX - r.left) * (img.width / r.width), y: (e.clientY - r.top) * (img.height / r.height) };
  }
  const scaleFactor = () => img.width / view.getBoundingClientRect().width; // keeps strokes a sensible on-screen size
  const norm = (a, b) => ({ x: Math.min(a.x, b.x), y: Math.min(a.y, b.y), w: Math.abs(a.x - b.x), h: Math.abs(a.y - b.y) });

  function drawShape(ctx, kind, a, b) {
    const lw = size * scaleFactor();
    ctx.save();
    ctx.lineCap = 'round'; ctx.lineJoin = 'round';
    if (kind === 'rect') { ctx.strokeStyle = color; ctx.lineWidth = lw; const r = norm(a, b); ctx.strokeRect(r.x, r.y, r.w, r.h); }
    if (kind === 'highlight') { ctx.globalAlpha = 0.35; ctx.fillStyle = color === '#ef4444' ? '#facc15' : color; const r = norm(a, b); ctx.fillRect(r.x, r.y, r.w, r.h); }
    if (kind === 'arrow') {
      ctx.strokeStyle = ctx.fillStyle = color; ctx.lineWidth = lw;
      const ang = Math.atan2(b.y - a.y, b.x - a.x), head = Math.max(12, lw * 3.5);
      ctx.beginPath(); ctx.moveTo(a.x, a.y); ctx.lineTo(b.x - Math.cos(ang) * head * 0.8, b.y - Math.sin(ang) * head * 0.8); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(b.x, b.y);
      ctx.lineTo(b.x - head * Math.cos(ang - 0.45), b.y - head * Math.sin(ang - 0.45));
      ctx.lineTo(b.x - head * Math.cos(ang + 0.45), b.y - head * Math.sin(ang + 0.45)); ctx.closePath(); ctx.fill();
    }
    if (kind === 'crop' || kind === 'pixelate' || kind === 'blur') {
      const r = norm(a, b);
      ctx.fillStyle = kind === 'crop' ? 'rgba(15,23,42,.45)' : 'rgba(44,86,201,.15)';
      if (kind === 'crop') { ctx.fillRect(0, 0, img.width, img.height); ctx.clearRect(r.x, r.y, r.w, r.h); } else ctx.fillRect(r.x, r.y, r.w, r.h);
      ctx.setLineDash([8 * scaleFactor(), 6 * scaleFactor()]); ctx.strokeStyle = '#fff'; ctx.lineWidth = 2 * scaleFactor(); ctx.strokeRect(r.x, r.y, r.w, r.h);
    }
    ctx.restore();
  }

  function obscure(kind, r) {
    if (r.w < 2 || r.h < 2) return;
    const ctx = img.getContext('2d');
    const x = Math.round(r.x), y = Math.round(r.y), w = Math.round(r.w), hh = Math.round(r.h);
    if (kind === 'pixelate') {
      const block = Math.max(8, Math.round(Math.min(w, hh) / 8));
      const t = document.createElement('canvas');
      t.width = Math.max(1, Math.ceil(w / block)); t.height = Math.max(1, Math.ceil(hh / block));
      t.getContext('2d').drawImage(img, x, y, w, hh, 0, 0, t.width, t.height);
      ctx.imageSmoothingEnabled = false;
      ctx.drawImage(t, 0, 0, t.width, t.height, x, y, w, hh);
      ctx.imageSmoothingEnabled = true;
    } else {
      const t = document.createElement('canvas'); t.width = w; t.height = hh;
      const tc = t.getContext('2d');
      tc.filter = 'blur(' + Math.max(6, Math.round(Math.min(w, hh) / 10)) + 'px)';
      for (let i = 0; i < 3; i++) tc.drawImage(i ? t : img, i ? 0 : x, i ? 0 : y, w, hh, 0, 0, w, hh); // repeated blur hides text reliably
      ctx.drawImage(t, x, y);
    }
  }

  /* ------------------------------------------------------------- input */
  overlay.addEventListener('pointerdown', (e) => {
    if (!img.width) return;
    e.preventDefault();
    overlay.setPointerCapture(e.pointerId);
    const p = pos(e);
    if (tool === 'text') {
      const txt = textIn.value.trim(); if (!txt) { textIn.focus(); return; }
      snapshot();
      const ctx = img.getContext('2d');
      const fs = Math.round((size * 3 + 10) * scaleFactor());
      ctx.font = '600 ' + fs + 'px Inter, system-ui, sans-serif';
      ctx.textBaseline = 'top';
      ctx.lineWidth = Math.max(2, fs / 8); ctx.strokeStyle = '#fff'; ctx.lineJoin = 'round';
      txt.split('\n').forEach((line, i) => { ctx.strokeText(line, p.x, p.y + i * fs * 1.2); ctx.fillStyle = color; ctx.fillText(line, p.x, p.y + i * fs * 1.2); });
      redraw(); return;
    }
    drag = { a: p, b: p };
    if (tool === 'pen') { snapshot(); penPath = [p]; }
  });
  overlay.addEventListener('pointermove', (e) => {
    if (!drag) return;
    drag.b = pos(e);
    const octx = overlay.getContext('2d');
    if (tool === 'pen') {
      const ctx = img.getContext('2d');
      const last = penPath[penPath.length - 1];
      ctx.save(); ctx.strokeStyle = color; ctx.lineWidth = size * scaleFactor(); ctx.lineCap = 'round'; ctx.lineJoin = 'round';
      ctx.beginPath(); ctx.moveTo(last.x, last.y); ctx.lineTo(drag.b.x, drag.b.y); ctx.stroke(); ctx.restore();
      penPath.push(drag.b);
      view.getContext('2d').drawImage(img, 0, 0);
      return;
    }
    octx.clearRect(0, 0, overlay.width, overlay.height);
    drawShape(octx, tool, drag.a, drag.b);
  });
  overlay.addEventListener('pointerup', () => {
    if (!drag) return;
    const { a, b } = drag; drag = null;
    if (tool === 'pen') { penPath = null; return; }
    const r = norm(a, b);
    if (tool === 'crop') { cropRect = r.w > 4 && r.h > 4 ? r : null; return; }
    clearOverlay();
    if (r.w < 3 && r.h < 3 && tool !== 'arrow') return;
    snapshot();
    if (tool === 'pixelate' || tool === 'blur') obscure(tool, r); else drawShape(img.getContext('2d'), tool, a, b);
    redraw();
  });

  function applyCrop() {
    if (!cropRect) { toast('Drag over the area you want to keep first'); return; }
    snapshot();
    const r = { x: Math.max(0, Math.round(cropRect.x)), y: Math.max(0, Math.round(cropRect.y)) };
    r.w = Math.min(img.width - r.x, Math.round(cropRect.w)); r.h = Math.min(img.height - r.y, Math.round(cropRect.h));
    const t = document.createElement('canvas'); t.width = r.w; t.height = r.h;
    t.getContext('2d').drawImage(img, r.x, r.y, r.w, r.h, 0, 0, r.w, r.h);
    img.width = r.w; img.height = r.h; img.getContext('2d').drawImage(t, 0, 0);
    cropRect = null; clearOverlay(); redraw();
  }
  function rotate(dir) {
    snapshot();
    const t = document.createElement('canvas'); t.width = img.height; t.height = img.width;
    const c = t.getContext('2d'); c.translate(t.width / 2, t.height / 2); c.rotate(dir * Math.PI / 2); c.drawImage(img, -img.width / 2, -img.height / 2);
    img.width = t.width; img.height = t.height; img.getContext('2d').drawImage(t, 0, 0); redraw();
  }
  function flip() {
    snapshot();
    const t = document.createElement('canvas'); t.width = img.width; t.height = img.height;
    const c = t.getContext('2d'); c.translate(t.width, 0); c.scale(-1, 1); c.drawImage(img, 0, 0);
    img.getContext('2d').clearRect(0, 0, img.width, img.height); img.getContext('2d').drawImage(t, 0, 0); redraw();
  }
  function save(fmt) {
    let src = img;
    if (fmt === 'jpg') { src = document.createElement('canvas'); src.width = img.width; src.height = img.height; const c = src.getContext('2d'); c.fillStyle = '#fff'; c.fillRect(0, 0, src.width, src.height); c.drawImage(img, 0, 0); }
    src.toBlob((b) => { download(name + '-edited.' + fmt, b); result.textContent = ''; result.append(alertBox('success', name + '-edited.' + fmt + ' saved (' + img.width + ' × ' + img.height + ').')); }, fmt === 'jpg' ? 'image/jpeg' : 'image/png', 0.92);
  }
  async function copyImage() {
    try {
      const blob = await new Promise((r) => img.toBlob(r, 'image/png'));
      await navigator.clipboard.write([new ClipboardItem({ 'image/png': blob })]);
      toast('Image copied: paste it into an email, chat or document');
    } catch (e) { toast('Your browser does not allow copying images. Use Save instead.', 'error'); }
  }

  document.addEventListener('keydown', function onKey(e) {
    if (!document.body.contains(root)) { document.removeEventListener('keydown', onKey); return; }
    if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'z' && img.width && !/INPUT|TEXTAREA/.test(document.activeElement.tagName)) { e.preventDefault(); e.shiftKey ? redo() : undo(); }
  });
  ['dragenter', 'dragover'].forEach((ev) => zone.addEventListener(ev, (e) => { e.preventDefault(); zone.classList.add('is-dragging'); }));
  ['dragleave', 'drop'].forEach((ev) => zone.addEventListener(ev, (e) => { e.preventDefault(); zone.classList.remove('is-dragging'); }));
  zone.addEventListener('drop', (e) => load(e.dataTransfer && e.dataTransfer.files[0]));
  input.addEventListener('change', () => { load(input.files[0]); input.value = ''; });

  root.append(zone, toolbar, stage, saveBar, result);
  return () => {};
}
