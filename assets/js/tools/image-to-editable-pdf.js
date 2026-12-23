/**
 * assets/js/tools/image-to-editable-pdf.js
 * Picture -> PDF, with the words inside the picture editable first.
 *   1. OCR finds each piece of text and where it sits.
 *   2. Changing one paints over the old words with the colour around them and
 *      draws the new words in the closest matching font, size and colour.
 *   3. The PDF holds the finished picture plus an invisible text layer, so it
 *      can be searched and copied. Old words are really gone, not just hidden.
 * Everything runs in the browser.
 */
import { h, btn, ghost, bytes, download, alertBox, toast } from '../core/dom.js';
import { loadPdfLib, dropzone, progressUi, toBlob, seg, baseName } from './shared/pdf-common.js';
import { getWorker } from './shared/ocr.js';

const SIZES = { a4: [595.28, 841.89], letter: [612, 792] };
const FONTS = {
  sans: ['Sans (Arial)', 'Arial, "Liberation Sans", Helvetica, sans-serif'],
  serif: ['Serif (Times)', '"Times New Roman", "Liberation Serif", Times, serif'],
  mono: ['Mono (Courier)', '"Courier New", "Liberation Mono", Courier, monospace'],
};
const MAX_PIXELS = 12e6; // phones refuse canvases much larger than this
const LINE = 1.25;
const RTL = /^[^A-Za-z\u00c0-\u024f\u0590-\u08ff\ufb1d-\ufefc]*[\u0590-\u08ff\ufb1d-\ufefc]/; // the first letter decides

const fontCss = (it, size) => (it.italic ? 'italic ' : '') + (it.bold ? '700 ' : '400 ') + (size || it.size) + 'px ' + FONTS[it.family][1];
const canvas = (w, hh) => { const c = document.createElement('canvas'); c.width = Math.max(1, Math.round(w)); c.height = Math.max(1, Math.round(hh)); return c; };
const median = (a) => { const s = a.slice().sort((x, y) => x - y); return s[s.length >> 1] || 0; };
const hex = (rgb) => '#' + rgb.map((v) => Math.round(v).toString(16).padStart(2, '0')).join('');
const measure = canvas(8, 8).getContext('2d');

function openImage(file) {
  return new Promise((resolve, reject) => {
    const url = URL.createObjectURL(file);
    const img = new Image();
    img.onload = () => {
      // Small screenshots are enlarged: OCR reads them better and new text is sharp.
      let s = Math.max(img.naturalWidth, img.naturalHeight) < 1600 ? 2 : 1;
      s = Math.min(s, Math.sqrt(MAX_PIXELS / (img.naturalWidth * img.naturalHeight)));
      const c = canvas(img.naturalWidth * s, img.naturalHeight * s);
      const ctx = c.getContext('2d', { willReadFrequently: true });
      ctx.fillStyle = '#fff'; ctx.fillRect(0, 0, c.width, c.height);
      ctx.imageSmoothingQuality = 'high';
      ctx.drawImage(img, 0, 0, c.width, c.height);
      URL.revokeObjectURL(url);
      resolve({ base: c, scale: s });
    };
    img.onerror = () => { URL.revokeObjectURL(url); reject(new Error(file.name + ' could not be opened as a picture.')); };
    img.src = url;
  });
}

/* ------------------------------------------------ reading the picture */

/** One OCR line can run across table columns: cut it where the gap is wide. */
function piecesOf(line) {
  const words = (line.words || []).filter((w) => w.text.trim());
  // Judge the whole line: dropping one unsure word would leave its letters behind.
  if (!words.length || words.reduce((n, w) => n + w.confidence, 0) / words.length < 35) return [];
  const out = [];
  let cur = [];
  const height = median(words.map((w) => w.bbox.y1 - w.bbox.y0));
  const sorted = words.slice().sort((a, b) => a.bbox.x0 - b.bbox.x0);
  sorted.forEach((w, i) => {
    if (i && w.bbox.x0 - sorted[i - 1].bbox.x1 > height * 1.6) { out.push(cur); cur = []; }
    cur.push(w);
  });
  if (cur.length) out.push(cur);
  return out.map((ws) => {
    const set = new Set(ws);
    return {
      text: words.filter((w) => set.has(w)).map((w) => w.text).join(' '), // reading order, so Arabic stays right
      box: {
        x0: Math.min(...ws.map((w) => w.bbox.x0)), y0: Math.min(...ws.map((w) => w.bbox.y0)),
        x1: Math.max(...ws.map((w) => w.bbox.x1)), y1: Math.max(...ws.map((w) => w.bbox.y1)),
      },
    };
  });
}

/** Read a page at its own size, and enlarged only if that went badly. Big
 *  letters read worse when enlarged, tiny ones read better. */
async function readPage(worker, base, scale) {
  let best = null;
  for (const k of scale > 1 ? [1 / scale, 1] : [1]) {
    let src = base;
    if (k !== 1) {
      src = canvas(base.width * k, base.height * k);
      const ctx = src.getContext('2d'); ctx.imageSmoothingQuality = 'high'; ctx.drawImage(base, 0, 0, src.width, src.height);
    }
    const { data } = await worker.recognize(src, {}, { text: true, blocks: true });
    const lines = (data.blocks || []).flatMap((b) => (b.paragraphs || []).flatMap((g) => g.lines || []));
    let good = 0, chars = 0;
    lines.forEach((l) => l.words.forEach((w) => { good += w.text.length * w.confidence; chars += w.text.length; }));
    if (!best || good > best.good) best = { good, k, lines, conf: chars ? good / chars : 0 };
    if (best.conf > 80) break;
  }
  const up = (v) => v / best.k;
  return best.lines.flatMap(piecesOf).map((f) => ({ text: f.text, box: { x0: Math.max(0, Math.floor(up(f.box.x0))), y0: Math.max(0, Math.floor(up(f.box.y0))), x1: Math.min(base.width, Math.ceil(up(f.box.x1))), y1: Math.min(base.height, Math.ceil(up(f.box.y1))) } }));
}

/** Grow a box a little so soft edges of the old letters are covered too. */
function padded(base, b) {
  const p = Math.max(2, (b.y1 - b.y0) * 0.14);
  return { x0: Math.max(0, Math.floor(b.x0 - p)), y0: Math.max(0, Math.floor(b.y0 - p)), x1: Math.min(base.width, Math.ceil(b.x1 + p)), y1: Math.min(base.height, Math.ceil(b.y1 + p)) };
}

/** A patch that hides what is in the box, made from the pixels on its edge. */
function patchFor(base, b) {
  const w = b.x1 - b.x0, hh = b.y1 - b.y0;
  const px = base.getContext('2d').getImageData(b.x0, b.y0, w, hh).data;
  const at = (x, y) => { const i = (y * w + x) * 4; return [px[i], px[i + 1], px[i + 2]]; };
  const ring = [];
  for (let x = 0; x < w; x++) { ring.push(at(x, 0), at(x, hh - 1)); }
  for (let y = 0; y < hh; y++) { ring.push(at(0, y), at(w - 1, y)); }
  const mid = [0, 1, 2].map((k) => median(ring.map((c) => c[k])));
  const off = median(ring.map((c) => Math.abs(c[0] - mid[0]) + Math.abs(c[1] - mid[1]) + Math.abs(c[2] - mid[2])));
  const c = canvas(w, hh);
  const ctx = c.getContext('2d');
  if (off < 14) { ctx.fillStyle = hex(mid); ctx.fillRect(0, 0, w, hh); return c; }
  // Shaded or photo background: blend from the edge above to the edge below.
  const win = Math.max(2, Math.round(hh / 3));
  const edge = (y) => Array.from({ length: w }, (_, x) => {
    const s = [];
    for (let i = Math.max(0, x - win); i <= Math.min(w - 1, x + win); i++) s.push(at(i, y));
    return [0, 1, 2].map((k) => median(s.map((v) => v[k])));
  });
  const top = edge(0), bot = edge(hh - 1);
  const im = ctx.createImageData(w, hh);
  for (let y = 0; y < hh; y++) {
    const t = hh > 1 ? y / (hh - 1) : 0;
    for (let x = 0; x < w; x++) {
      const i = (y * w + x) * 4;
      for (let k = 0; k < 3; k++) im.data[i + k] = top[x][k] * (1 - t) + bot[x][k] * t;
      im.data[i + 3] = 255;
    }
  }
  ctx.putImageData(im, 0, 0);
  return c;
}

/** Find the colour, font, weight and size that look most like the original. */
function matchStyle(base, it) {
  const b = it.box, w = b.x1 - b.x0, hh = b.y1 - b.y0;
  const px = base.getContext('2d').getImageData(b.x0, b.y0, w, hh).data;
  const back = patchFor(base, padded(base, b)).getContext('2d').getImageData(0, 0, 1, 1).data;
  const dist = new Float32Array(w * hh);
  let max = 1;
  for (let i = 0; i < dist.length; i++) {
    dist[i] = Math.abs(px[i * 4] - back[0]) + Math.abs(px[i * 4 + 1] - back[1]) + Math.abs(px[i * 4 + 2] - back[2]);
    if (dist[i] > max) max = dist[i];
  }
  const ink = [[], [], []];
  for (let i = 0; i < dist.length; i++) if (dist[i] > max * 0.75) for (let k = 0; k < 3; k++) ink[k].push(px[i * 4 + k]);
  it.color = hex(ink.map(median));

  // Draw the same words in each candidate, stretched to the same box, and compare.
  const test = canvas(w, hh);
  const ctx = test.getContext('2d', { willReadFrequently: true });
  let best = null;
  for (const family of it.rtl ? ['sans', 'serif'] : Object.keys(FONTS)) {
    for (const bold of [false, true]) {
      const cand = { family, bold, italic: false };
      measure.font = fontCss(cand, 100);
      const m = measure.measureText(it.text);
      const mw = m.actualBoundingBoxRight + m.actualBoundingBoxLeft, mh = m.actualBoundingBoxAscent + m.actualBoundingBoxDescent;
      if (!mw || !mh) continue;
      const sx = w / mw, sy = hh / mh;
      ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.clearRect(0, 0, w, hh);
      ctx.setTransform(sx, 0, 0, sy, 0, 0);
      ctx.font = fontCss(cand, 100); ctx.fillStyle = '#000';
      ctx.fillText(it.text, m.actualBoundingBoxLeft, m.actualBoundingBoxAscent);
      const a = ctx.getImageData(0, 0, w, hh).data;
      let err = 0, sum = 1;
      for (let i = 0; i < dist.length; i++) { const d = dist[i] / max, t = a[i * 4 + 3] / 255; err += Math.abs(d - t); sum += d + t; }
      const score = err / sum + Math.abs(Math.log(sx / sy)) * 0.6; // wrong proportions count against it
      if (!best || score < best.score) best = { score, cand, size: 100 * Math.min(Math.sqrt(sx * sy), sy * 1.3), m };
    }
  }
  if (best) {
    Object.assign(it, best.cand, { size: Math.max(6, Math.round(best.size * 10) / 10) });
    const k = it.size / 100;
    it.y = b.y1 - best.m.actualBoundingBoxDescent * k;
    it.x = it.rtl ? b.x1 : b.x0 + best.m.actualBoundingBoxLeft * k;
  }
  it.styled = true;
}

/* ------------------------------------------------------------ drawing */

function drawText(ctx, it) {
  ctx.font = fontCss(it); ctx.fillStyle = it.color; ctx.textBaseline = 'alphabetic';
  ctx.direction = it.rtl ? 'rtl' : 'ltr'; ctx.textAlign = it.rtl ? 'right' : 'left';
  it.text.split('\n').forEach((t, i) => ctx.fillText(t, it.x, it.y + i * it.size * LINE));
}

/** Where the text is now, for the outline on screen. */
function boundsOf(it) {
  if (it.kind === 'erase' || !it.changed) return it.box;
  measure.font = fontCss(it);
  const lines = it.text.split('\n');
  const w = Math.max(it.size * 0.6, ...lines.map((t) => measure.measureText(t).width));
  const x0 = it.rtl ? it.x - w : it.x;
  return { x0, x1: x0 + w, y0: it.y - it.size * 0.8, y1: it.y + it.size * (0.25 + (lines.length - 1) * LINE) };
}

function paint(page, target) {
  const c = target || page.view;
  const ctx = c.getContext('2d');
  ctx.drawImage(page.base, 0, 0);
  const live = page.items.filter((it) => it.changed);
  live.forEach((it) => { // covers first, so one never hides another's new text
    if (!it.cover) return;
    const key = Object.values(it.cover).join();
    if (!page.patches.has(key)) page.patches.set(key, patchFor(page.base, it.cover));
    ctx.drawImage(page.patches.get(key), it.cover.x0, it.cover.y0);
  });
  live.forEach((it) => { if (it.text) drawText(ctx, it); });
  return c;
}

/* ---------------------------------------------------------------- tool */

export function mount(root) {
  const pages = [];
  const opts = { size: 'fit', lang: 'eng' };
  let cur = null, sel = null, mode = 'pick', nextId = 1, busy = false, gone = false;

  const prog = progressUi();
  const result = h('div', { class: 'mt-4' });
  const tabs = h('div', { class: 'thumb-grid mt-4' });
  const editor = h('div', { class: 'mt-4 hidden' });
  const stage = h('div', { style: { position: 'relative', userSelect: 'none', lineHeight: '0' }, class: 'rounded-lg border border-slate-200 dark:border-slate-700' });
  const layer = h('div', { style: { position: 'absolute', inset: '0' } });
  const help = h('p', { class: 'hint mt-2', 'aria-live': 'polite' });
  const nameIn = h('input', { class: 'field', type: 'text', value: 'edited-image', id: 'iep-name' });

  /* undo: one snapshot per action; typing in one box counts as one action */
  let lastKey = '';
  const copyItems = (p) => p.items.map((it) => ({ ...it }));
  function snap(key) {
    if (key && key === lastKey) return;
    lastKey = key || '';
    cur.undo.push(copyItems(cur)); cur.redo = [];
    if (cur.undo.length > 60) cur.undo.shift();
    syncButtons();
  }
  function travel(from, to) {
    if (!cur || !cur[from].length) return;
    cur[to].push(copyItems(cur));
    cur.items = cur[from].pop();
    lastKey = '';
    const id = sel && sel.id;
    choose(cur.items.find((it) => it.id === id && !(it.kind === 'text' && it.changed && !it.text)) || null);
  }

  /* ---- selected text panel ---- */
  const textIn = h('textarea', { class: 'field', rows: 2, id: 'iep-text', dir: 'auto', style: { minHeight: '0', height: '68px' } });
  const famIn = h('select', { class: 'field', id: 'iep-font' }, Object.entries(FONTS).map(([v, f]) => h('option', { value: v, text: f[0] })));
  const sizeIn = h('input', { class: 'field', type: 'number', min: 4, max: 800, step: 1, id: 'iep-size' });
  const colorIn = h('input', { type: 'color', id: 'iep-color', class: 'field', style: { height: '42px', padding: '4px' } });
  const boldB = ghost('Bold', { 'aria-pressed': 'false', onclick: () => change('bold', { bold: !sel.bold }) });
  const italB = ghost('Italic', { 'aria-pressed': 'false', onclick: () => change('italic', { italic: !sel.italic }) });
  const delB = ghost('Delete this text', { onclick: () => { snap(); if (sel.added) cur.items.splice(cur.items.indexOf(sel), 1); else Object.assign(sel, { text: '', changed: true }); choose(null); } });
  const lab = (t, node) => h('div', {}, h('label', { class: 'label', for: node.id, text: t }), node);
  const panel = h('div', { class: 'card mt-3 hidden', style: { scrollMarginTop: '80px' } },
    lab('Text', textIn),
    h('div', { class: 'mt-3 grid grid-cols-3 gap-3' }, lab('Font', famIn), lab('Size', sizeIn), lab('Colour', colorIn)),
    h('div', { class: 'mt-3 flex flex-wrap gap-2' }, boldB, italB, delB, btn('Done', { onclick: () => choose(null) })));

  function change(what, patch) {
    if (!sel) return;
    snap(sel.id + what);
    Object.assign(sel, patch, { changed: true });
    if (what === 'text') {
      const rtl = RTL.test(sel.text);
      if (rtl !== sel.rtl && sel.text) { const b = boundsOf(sel); sel.x = rtl ? b.x1 : b.x0; sel.rtl = rtl; }
    }
    fillPanel(); refresh();
  }
  textIn.addEventListener('input', () => change('text', { text: textIn.value }));
  famIn.addEventListener('change', () => change('font', { family: famIn.value }));
  sizeIn.addEventListener('input', () => { const n = +sizeIn.value; if (n >= 4 && n <= 800) change('size', { size: n }); });
  colorIn.addEventListener('input', () => change('color', { color: colorIn.value }));

  function fillPanel() {
    panel.classList.toggle('hidden', !sel);
    if (!sel) return;
    if (textIn.value !== sel.text) textIn.value = sel.text;
    famIn.value = sel.family; colorIn.value = sel.color;
    if (document.activeElement !== sizeIn) sizeIn.value = Math.round(sel.size);
    boldB.setAttribute('aria-pressed', String(!!sel.bold)); italB.setAttribute('aria-pressed', String(!!sel.italic));
    [[boldB, sel.bold], [italB, sel.italic]].forEach(([b, on]) => { b.style.outline = on ? '2px solid #2c56c9' : ''; });
  }

  function choose(it, focus) {
    sel = it; lastKey = '';
    if (it && !it.styled) matchStyle(cur.base, it);
    fillPanel(); refresh();
    if (it && focus) { textIn.focus({ preventScroll: true }); panel.scrollIntoView({ block: 'nearest', behavior: 'smooth' }); }
  }

  /* ---- toolbar ---- */
  const addB = ghost('+ Add text', { onclick: () => setMode(mode === 'add' ? 'pick' : 'add') });
  const eraB = ghost('Erase area', { onclick: () => setMode(mode === 'erase' ? 'pick' : 'erase') });
  const undoB = ghost('Undo', { onclick: () => travel('undo', 'redo') });
  const redoB = ghost('Redo', { onclick: () => travel('redo', 'undo') });
  function syncButtons() { undoB.disabled = !cur || !cur.undo.length; redoB.disabled = !cur || !cur.redo.length; }
  function setMode(m) {
    mode = m;
    if (m !== 'pick') { sel = null; fillPanel(); }
    [[addB, 'add'], [eraB, 'erase']].forEach(([b, k]) => { b.setAttribute('aria-pressed', String(m === k)); b.style.outline = m === k ? '2px solid #2c56c9' : ''; });
    refresh();
  }

  /* ---- page on screen ---- */
  let queued = false;
  function refresh() {
    if (queued) return;
    queued = true;
    requestAnimationFrame(() => { queued = false; if (cur && !gone) { paint(cur); drawBoxes(); syncButtons(); } });
  }
  function drawBoxes() {
    layer.textContent = '';
    layer.style.cursor = mode === 'pick' ? 'default' : 'crosshair';
    layer.style.touchAction = mode === 'erase' ? 'none' : 'auto';
    help.textContent = mode === 'add' ? 'Click the place where the new text should start.'
      : mode === 'erase' ? 'Drag over anything you want to remove, such as a stamp or a line.'
        : !cur.read ? 'Reading the text in this picture...'
          : cur.items.length ? 'Click any outlined text to change it. Drag selected text to move it.'
            : 'No text was found in this picture. You can still add text or erase an area.';
    const W = cur.base.width, H = cur.base.height;
    cur.items.forEach((it) => {
      if (it.kind === 'erase' || (it.changed && !it.text && it !== sel)) return;
      const b = boundsOf(it), p = 3, on = it === sel;
      const box = h('button', {
        type: 'button', 'aria-label': 'Edit text: ' + (it.text || 'empty'), title: 'Click to edit',
        style: {
          position: 'absolute', left: ((b.x0 - p) / W) * 100 + '%', top: ((b.y0 - p) / H) * 100 + '%',
          width: ((b.x1 - b.x0 + 2 * p) / W) * 100 + '%', height: ((b.y1 - b.y0 + 2 * p) / H) * 100 + '%',
          border: on ? '2px solid #2c56c9' : '1px dashed ' + (it.changed ? '#16a34a' : 'rgba(44,86,201,.65)'),
          background: on ? 'rgba(44,86,201,.08)' : 'transparent', borderRadius: '2px', padding: '0',
          cursor: on ? 'move' : 'text', touchAction: on ? 'none' : 'auto', pointerEvents: mode === 'pick' ? 'auto' : 'none',
        },
      });
      box.dataset.id = it.id;
      layer.append(box);
    });
  }
  const point = (e) => { const r = layer.getBoundingClientRect(); return { x: ((e.clientX - r.left) / r.width) * cur.base.width, y: ((e.clientY - r.top) / r.height) * cur.base.height }; };

  let drag = null, skipClick = false; // the click that ends a drag must not deselect
  layer.addEventListener('pointerdown', (e) => {
    skipClick = false;
    if (!cur || e.button) return;
    const p = point(e);
    if (mode === 'erase') {
      e.preventDefault(); layer.setPointerCapture(e.pointerId);
      drag = { kind: 'erase', p, el: h('div', { style: { position: 'absolute', border: '2px solid #dc2626', background: 'rgba(220,38,38,.12)' } }) };
      layer.append(drag.el);
    } else if (mode === 'pick' && sel && e.target.dataset && +e.target.dataset.id === sel.id) {
      e.preventDefault(); layer.setPointerCapture(e.pointerId);
      drag = { kind: 'move', p, x: sel.x, y: sel.y, moved: false };
    }
  });
  layer.addEventListener('pointermove', (e) => {
    if (!drag) return;
    const p = point(e), W = cur.base.width, H = cur.base.height;
    if (drag.kind === 'erase') {
      drag.q = { x: Math.min(W, Math.max(0, p.x)), y: Math.min(H, Math.max(0, p.y)) };
      Object.assign(drag.el.style, { left: (Math.min(drag.p.x, drag.q.x) / W) * 100 + '%', top: (Math.min(drag.p.y, drag.q.y) / H) * 100 + '%', width: (Math.abs(drag.q.x - drag.p.x) / W) * 100 + '%', height: (Math.abs(drag.q.y - drag.p.y) / H) * 100 + '%' });
    } else {
      if (!drag.moved && Math.hypot(p.x - drag.p.x, p.y - drag.p.y) < W / 250) return;
      if (!drag.moved) { snap(); drag.moved = true; }
      Object.assign(sel, { x: drag.x + p.x - drag.p.x, y: drag.y + p.y - drag.p.y, changed: true });
      refresh();
    }
  });
  const endDrag = (e) => {
    if (!drag) return;
    const d = drag; drag = null;
    if (d.kind === 'move') { skipClick = true; if (!d.moved && e.type === 'pointerup') textIn.focus({ preventScroll: true }); return; }
    d.el.remove();
    if (e.type !== 'pointerup' || !d.q) return;
    const box = { x0: Math.floor(Math.min(d.p.x, d.q.x)), y0: Math.floor(Math.min(d.p.y, d.q.y)), x1: Math.ceil(Math.max(d.p.x, d.q.x)), y1: Math.ceil(Math.max(d.p.y, d.q.y)) };
    box.x0 = Math.max(0, box.x0); box.y0 = Math.max(0, box.y0); box.x1 = Math.min(cur.base.width, box.x1); box.y1 = Math.min(cur.base.height, box.y1);
    if (box.x1 - box.x0 < 4 || box.y1 - box.y0 < 4) return;
    snap();
    // Words the PDF would otherwise still list as searchable text go too.
    cur.items.forEach((it) => {
      if (it.kind === 'erase') return;
      const b = boundsOf(it), mx = (b.x0 + b.x1) / 2, my = (b.y0 + b.y1) / 2;
      if (mx > box.x0 && mx < box.x1 && my > box.y0 && my < box.y1) Object.assign(it, { text: '', changed: true });
      else if (!it.changed && b.x0 < box.x1 && b.x1 > box.x0 && b.y0 < box.y1 && b.y1 > box.y0) it.partErased = true;
    });
    cur.items.push({ id: nextId++, kind: 'erase', box, cover: box, text: '', changed: true, styled: true });
    refresh();
  };
  layer.addEventListener('pointerup', endDrag);
  layer.addEventListener('pointercancel', endDrag);
  layer.addEventListener('click', (e) => {
    if (!cur) return;
    if (skipClick) { skipClick = false; return; }
    if (mode === 'add') {
      const p = point(e);
      const sizes = cur.items.filter((it) => it.kind === 'text' && it.box).map((it) => (it.box.y1 - it.box.y0) * 1.1);
      snap();
      const it = { id: nextId++, kind: 'text', added: true, text: 'New text', x: p.x, y: p.y, size: Math.round(sizes.length ? median(sizes) : cur.base.width / 30), family: 'sans', bold: false, italic: false, color: '#111111', rtl: false, changed: true, styled: true };
      cur.items.push(it);
      setMode('pick'); choose(it, true); textIn.select();
      return;
    }
    if (mode !== 'pick') return;
    const id = e.target.dataset && +e.target.dataset.id;
    if (!id) { if (e.target === layer && sel) choose(null); return; }
    if (sel && sel.id === id) return;
    choose(cur.items.find((it) => it.id === id), true);
  });

  function show(p) {
    cur = p; sel = null; lastKey = '';
    editor.classList.toggle('hidden', !p);
    fillPanel(); drawTabs();
    if (!p) return;
    stage.textContent = '';
    if (!p.view) { p.view = canvas(p.base.width, p.base.height); p.view.style.cssText = 'width:100%;height:auto;display:block'; }
    stage.append(p.view, layer);
    setMode('pick');
  }
  function drawTabs() {
    tabs.textContent = '';
    tabs.classList.toggle('hidden', pages.length < 2);
    pages.forEach((p, i) => tabs.append(h('div', { class: 'thumb is-static', style: { outline: p === cur ? '2px solid #2c56c9' : '' } },
      h('button', { type: 'button', class: 'thumb-img', 'aria-label': 'Edit page ' + (i + 1), onclick: () => show(p) }, h('img', { src: p.thumb, alt: '', class: 'h-full w-full object-contain' })),
      h('span', { class: 'thumb-num', text: String(i + 1) }),
      h('span', { class: 'thumb-actions' },
        h('button', { type: 'button', 'aria-label': 'Move left', text: '←', disabled: i === 0, onclick: () => { [pages[i - 1], pages[i]] = [pages[i], pages[i - 1]]; drawTabs(); } }),
        h('button', { type: 'button', 'aria-label': 'Remove', text: '✕', onclick: () => { pages.splice(i, 1); if (p === cur) show(pages[Math.min(i, pages.length - 1)] || null); else drawTabs(); } }),
        h('button', { type: 'button', 'aria-label': 'Move right', text: '→', disabled: i === pages.length - 1, onclick: () => { [pages[i + 1], pages[i]] = [pages[i], pages[i + 1]]; drawTabs(); } })))));
  }

  /* ---- reading ---- */
  async function add(files) {
    result.textContent = '';
    const imgs = files.filter((f) => /^image\//.test(f.type) || /\.(jpe?g|png|webp|gif|bmp|avif)$/i.test(f.name));
    if (!imgs.length) { if (files.length) toast('Please choose image files', 'error'); return; }
    for (const file of imgs) {
      try {
        const { base, scale } = await openImage(file);
        const t = Math.min(1, 240 / Math.max(base.width, base.height));
        const th = canvas(base.width * t, base.height * t);
        th.getContext('2d').drawImage(base, 0, 0, th.width, th.height);
        const p = { base, scale, thumb: th.toDataURL('image/jpeg', 0.7), items: [], undo: [], redo: [], patches: new Map(), read: false };
        if (!pages.length) nameIn.value = baseName(file.name) + '-edited';
        pages.push(p);
        if (!cur) show(p); else drawTabs();
      } catch (e) { toast(e.message, 'error'); }
    }
    readAll();
  }

  async function readAll() {
    if (busy) return;
    busy = true; go.disabled = true;
    try {
      let p;
      while (!gone && (p = pages.find((x) => !x.read))) {
        const label = pages.length > 1 ? ' on page ' + (pages.indexOf(p) + 1) : '';
        prog.set(0.03, 'Loading the text reader... (first time only, about 3-6 MB)');
        const lang = opts.lang;
        const worker = await getWorker(lang, (m) => { if (m.status === 'recognizing text') prog.set(m.progress, 'Finding text' + label + '... ' + Math.round(m.progress * 100) + '%'); });
        const found = await readPage(worker, p.base, p.scale);
        if (lang !== opts.lang) continue; // language changed meanwhile: read again
        found.forEach((f) => {
          if (f.box.x1 - f.box.x0 < 3 || f.box.y1 - f.box.y0 < 5) return;
          p.items.push({ id: nextId++, kind: 'text', text: f.text, box: f.box, cover: padded(p.base, f.box), rtl: RTL.test(f.text), family: 'sans', bold: false, italic: false, size: 20, color: '#111111', x: f.box.x0, y: f.box.y1, changed: false, styled: false });
        });
        p.read = true;
        if (p === cur) refresh();
      }
    } catch (err) {
      pages.forEach((x) => { x.read = true; }); // adding and erasing still work
      result.append(alertBox('error', 'The text could not be read: ' + ((err && err.message) || err) + ' You can still add text or erase areas.'));
      if (cur) refresh();
    } finally { busy = false; go.disabled = !pages.length; prog.done(); }
  }

  function setLang(v) {
    opts.lang = v;
    let kept = 0;
    pages.forEach((p) => {
      if (p.items.some((it) => it.changed)) { kept++; return; } // never throw away someone's edits
      p.items = []; p.undo = []; p.redo = []; p.read = false;
    });
    if (kept) toast('Pages you already edited keep their text.');
    if (cur) choose(null);
    if (pages.length) readAll();
  }

  /* ---- PDF ---- */
  async function make() {
    if (!pages.length) return;
    go.disabled = true; result.textContent = '';
    try {
      const { PDFDocument, StandardFonts } = await loadPdfLib();
      const doc = await PDFDocument.create();
      const font = await doc.embedFont(StandardFonts.Helvetica);
      for (let i = 0; i < pages.length; i++) {
        const p = pages[i];
        prog.set((i + 0.5) / pages.length, 'Making page ' + (i + 1) + ' of ' + pages.length + '...');
        const c = paint(p, canvas(p.base.width, p.base.height));
        const img = await doc.embedJpg(new Uint8Array(await (await toBlob(c, 'image/jpeg', 0.94)).arrayBuffer()));
        let pw, ph, m = 0;
        if (opts.size === 'fit') { const k = 595.28 / Math.min(c.width, c.height); pw = c.width * k; ph = c.height * k; } else {
          [pw, ph] = SIZES[opts.size]; m = 20;
          if (c.width > c.height) [pw, ph] = [ph, pw];
        }
        const s = Math.min((pw - 2 * m) / c.width, (ph - 2 * m) / c.height);
        const ox = (pw - c.width * s) / 2, oy = (ph - c.height * s) / 2;
        const page = doc.addPage([pw, ph]);
        page.drawImage(img, { x: ox, y: oy, width: c.width * s, height: c.height * s });
        c.width = c.height = 1; // give the memory back early
        p.items.forEach((it) => { // invisible words on top, for search and copy
          if (!it.text || it.partErased) return;
          const b = boundsOf(it), lines = it.text.split('\n');
          lines.forEach((t, n) => {
            try {
              if (!t.trim()) return;
              const w = font.widthOfTextAtSize(t, 100);
              measure.font = fontCss(it);
              const real = it.changed ? measure.measureText(t).width : b.x1 - b.x0;
              const base = it.changed ? it.y + n * it.size * LINE : b.y1 - (b.y1 - b.y0) * 0.2;
              page.drawText(t, { x: ox + (it.rtl ? b.x1 - real : b.x0) * s, y: oy + (p.base.height - base) * s, size: (100 * real * s) / w, font, opacity: 0 });
            } catch (e) { /* letters this PDF font does not have (Arabic): visible, not searchable */ }
          });
        });
      }
      prog.set(1, 'Saving...');
      const blob = new Blob([await doc.save()], { type: 'application/pdf' });
      const name = (nameIn.value.trim() || 'edited-image').replace(/[\\/:*?"<>|]+/g, '-').replace(/\.pdf$/i, '') + '.pdf';
      download(name, blob);
      result.append(alertBox('success', name + ': ' + pages.length + ' page' + (pages.length === 1 ? '' : 's') + ', ' + bytes(blob.size) + '. Your download has started.'),
        h('div', { class: 'mt-3' }, ghost('Download again', { onclick: () => download(name, blob) })));
    } catch (err) {
      result.append(alertBox('error', 'Could not make the PDF: ' + err.message));
    } finally { go.disabled = !pages.length; prog.done(); }
  }
  const go = btn('Download PDF', { disabled: true, onclick: make });

  const onPaste = (e) => {
    if (e.defaultPrevented) return; // chrome.js already passed the picture on
    const f = Array.from((e.clipboardData && e.clipboardData.files) || []).filter((x) => /^image\//.test(x.type));
    if (f.length) { e.preventDefault(); add(f); }
  };
  const onKey = (e) => {
    if (!cur || !(e.ctrlKey || e.metaKey) || e.key.toLowerCase() !== 'z' || (/^(INPUT|TEXTAREA|SELECT)$/.test(e.target.tagName) && e.target !== textIn)) return;
    e.preventDefault();
    if (e.shiftKey) travel('redo', 'undo'); else travel('undo', 'redo');
  };
  document.addEventListener('paste', onPaste);
  document.addEventListener('keydown', onKey);

  editor.append(
    h('div', { class: 'flex flex-wrap gap-2' }, addB, eraB, undoB, redoB),
    help, panel, h('div', { class: 'mt-3' }, stage),
    h('div', { class: 'mt-4 grid gap-4 sm:grid-cols-2' },
      h('div', {}, h('span', { class: 'label', text: 'PDF page size' }), seg([['fit', 'Fit image'], ['a4', 'A4'], ['letter', 'Letter']], opts.size, (v) => { opts.size = v; })),
      lab('File name', nameIn)),
    h('div', { class: 'mt-4' }, go));
  root.append(
    h('div', { class: 'mb-4' }, h('span', { class: 'label', text: 'Language in the picture' }), seg([['eng', 'English'], ['ara', 'Arabic'], ['eng+ara', 'Both']], opts.lang, setLang)),
    dropzone('iep-files', 'Drop a photo, scan or screenshot here or click to choose', 'JPG, PNG or WebP. You can also paste a picture. Nothing is uploaded.', 'image/*', true, add),
    prog.el, tabs, editor, result);
  loadPdfLib().catch(() => {});
  return () => { gone = true; document.removeEventListener('paste', onPaste); document.removeEventListener('keydown', onKey); };
}
