/** Draw or type a signature and place it on a PDF page. Everything stays in the browser. */
import { h, field, select, ghost } from '../core/dom.js';
import { loadPdfLib, openPdfjs, renderPage, seg } from './shared/pdf-common.js';
import { pdfEditor, labelled, viewOf, drawCentred, textImage, canvasPng } from './shared/pdf-edit.js';

/** Cut away the empty border around ink. Returns null for a blank canvas. */
function trim(canvas) {
  const { width: w, height: hh } = canvas;
  const d = canvas.getContext('2d').getImageData(0, 0, w, hh).data;
  let x0 = w, y0 = hh, x1 = -1, y1 = -1;
  for (let y = 0; y < hh; y++) for (let x = 0; x < w; x++) if (d[(y * w + x) * 4 + 3] > 8) { if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y; }
  if (x1 < 0) return null;
  const out = h('canvas', { width: x1 - x0 + 1, height: y1 - y0 + 1 });
  out.getContext('2d').drawImage(canvas, -x0, -y0);
  return out;
}

export function mount(root) {
  let mode = 'draw', pdf = null, src = null, inked = false, spot = { x: 0.72, y: 0.86 };
  const pad = h('canvas', { width: 1200, height: 400, class: 'w-full rounded-lg border border-slate-300 bg-white', style: { touchAction: 'none', aspectRatio: '3 / 1', cursor: 'crosshair' }, 'aria-label': 'Draw your signature here' });
  const ctx = pad.getContext('2d', { willReadFrequently: true });
  const name = field({ placeholder: 'Your name' });
  const color = select({}, [['#111827', 'Black'], ['#1d3fa8', 'Blue']]);
  const pageSel = select({}, []);
  const size = h('input', { type: 'range', min: 8, max: 60, value: 28, class: 'field' });
  const date = select({}, [['', 'No date'], ['1', "Add today's date under it"]]);
  const typed = h('div', { class: 'hidden' }, labelled('Type your name', name));
  const drawn = h('div', {}, pad, h('div', { class: 'mt-2' }, ghost('Clear', { onclick: () => { ctx.clearRect(0, 0, 1200, 400); inked = false; paint(); } })));
  const stage = h('div', { class: 'relative mt-2 overflow-hidden rounded-lg border border-slate-300', style: { cursor: 'pointer', maxWidth: '620px' } });
  const ghostSig = h('img', { alt: '', style: { position: 'absolute', pointerEvents: 'none', transform: 'translate(-50%,-50%)', outline: '1px dashed #2c56c9' } });

  let last = null;
  const at = (e) => { const r = pad.getBoundingClientRect(); return [(e.clientX - r.left) * 1200 / r.width, (e.clientY - r.top) * 400 / r.height]; };
  pad.addEventListener('pointerdown', (e) => { pad.setPointerCapture(e.pointerId); last = at(e); inked = true; ctx.fillStyle = color.value; ctx.beginPath(); ctx.arc(last[0], last[1], 3.5, 0, 7); ctx.fill(); });
  pad.addEventListener('pointermove', (e) => {
    if (!last) return;
    ctx.strokeStyle = color.value; ctx.lineWidth = 7; ctx.lineCap = ctx.lineJoin = 'round';
    (e.getCoalescedEvents && e.getCoalescedEvents().length ? e.getCoalescedEvents() : [e]).forEach((ev) => { const p = at(ev); ctx.beginPath(); ctx.moveTo(...last); ctx.lineTo(...p); ctx.stroke(); last = p; });
  });
  ['pointerup', 'pointercancel'].forEach((n) => pad.addEventListener(n, () => { if (last) { last = null; paint(); } }));

  function signature() {
    let sig = mode === 'draw' ? (inked ? trim(pad) : null)
      : (name.value.trim() ? trim(textImage(name.value.trim(), { color: color.value, font: 'italic 500 {s}px "Snell Roundhand", "Segoe Script", "Brush Script MT", "Apple Chancery", cursive' })) : null);
    if (sig && date.value) {
      const label = trim(textImage(new Date().toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' }), { color: color.value, size: 60 }));
      const lh = sig.width * 0.45 * label.height / label.width;
      const both = h('canvas', { width: sig.width, height: Math.ceil(sig.height + lh * 1.6) });
      const c = both.getContext('2d');
      c.drawImage(sig, 0, 0); c.drawImage(label, 0, sig.height + lh * 0.6, sig.width * 0.45, lh);
      sig = both;
    }
    return sig;
  }
  function paint() {
    const sig = signature();
    ghostSig.style.display = sig ? '' : 'none';
    if (!sig) return;
    ghostSig.src = sig.toDataURL();
    Object.assign(ghostSig.style, { left: spot.x * 100 + '%', top: spot.y * 100 + '%', width: size.value + '%' });
  }
  async function showPage() {
    if (!pdf) return;
    const c = await renderPage(pdf, +pageSel.value, 1.4);
    c.className = 'block w-full h-auto';
    stage.replaceChildren(c, ghostSig);
    paint();
  }
  stage.addEventListener('click', (e) => { const r = stage.getBoundingClientRect(); spot = { x: (e.clientX - r.left) / r.width, y: (e.clientY - r.top) / r.height }; paint(); });
  [name, size, date].forEach((n) => n.addEventListener('input', paint));
  color.addEventListener('change', () => {
    if (inked) { ctx.save(); ctx.globalCompositeOperation = 'source-in'; ctx.fillStyle = color.value; ctx.fillRect(0, 0, 1200, 400); ctx.restore(); }
    paint();
  });
  pageSel.addEventListener('change', showPage);

  pdfEditor(root, {
    id: 'sign-file', hint: 'Your PDF and your signature never leave this device.', button: 'Sign and download', suffix: '-signed',
    controls: [
      h('p', { class: 'label mt-4', text: '1. Make your signature' }),
      seg([['draw', 'Draw it'], ['type', 'Type it']], mode, (v) => { mode = v; drawn.classList.toggle('hidden', v !== 'draw'); typed.classList.toggle('hidden', v !== 'type'); paint(); }),
      h('div', { class: 'mt-3' }, drawn, typed),
      h('div', { class: 'mt-3 grid gap-4 sm:grid-cols-2' }, labelled('Ink', color), labelled('Date', date), labelled('Page to sign', pageSel), labelled('Signature size', size)),
      h('p', { class: 'label mt-4', text: '2. Click the page where the signature should go' }), stage],
    async onOpen(s) {
      src = s;
      pageSel.replaceChildren(...Array.from({ length: s.pages }, (_, i) => h('option', { value: i + 1, text: 'Page ' + (i + 1) + (i === s.pages - 1 && s.pages > 1 ? ' (last)' : '') })));
      pageSel.value = s.pages;
      pdf = await openPdfjs(s.data);
      await showPage();
    },
    async apply(doc) {
      const sig = signature();
      if (!sig) throw new Error(mode === 'draw' ? 'Draw your signature in the box first.' : 'Type your name first.');
      const lib = await loadPdfLib();
      const page = doc.getPage(+pageSel.value - 1);
      const v = viewOf(page);
      const width = v.w * size.value / 100;
      drawCentred(lib, page, await doc.embedPng(await canvasPng(sig)), { cx: spot.x * v.w, cy: (1 - spot.y) * v.h, width, height: width * sig.height / sig.width });
      return 'Signed page ' + pageSel.value + '.';
    },
  });
  loadPdfLib().catch(() => {});
}
