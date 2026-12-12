/**
 * assets/js/tools/compress-pdf.js
 * Make a PDF smaller, in the browser.
 *   Light:  re-saves the PDF with pdf-lib (object streams, unused data
 *           dropped). Text stays selectable. Small savings.
 *   Strong: renders every page with pdf.js and stores it as a JPEG at the
 *           chosen resolution. Big savings, but text becomes an image.
 */
import { h, btn, bytes, download, alertBox } from '../core/dom.js';
import { loadPdfLib, openPdfLib, openPdfjs, renderPage, toBlob, dropzone, progressUi, baseName, seg } from './shared/pdf-common.js';

const LEVELS = {
  strong: { scale: 96 / 72, q: 0.55, label: 'Smallest (96 dpi)' },
  medium: { scale: 130 / 72, q: 0.68, label: 'Balanced (130 dpi)' },
  high: { scale: 170 / 72, q: 0.8, label: 'Best quality (170 dpi)' },
};

export function mount(root) {
  let file = null;
  let mode = 'images';
  let level = 'medium';
  const info = h('p', { class: 'mt-3 text-sm font-semibold' });
  const result = h('div', { class: 'mt-4' });
  const prog = progressUi();
  const go = btn('Compress PDF', { disabled: true, onclick: run });
  const levelBox = h('div', { class: 'mt-3' }, h('span', { class: 'label', text: 'Quality' }),
    seg(Object.entries(LEVELS).map(([k, v]) => [k, v.label]), level, (v) => { level = v; }));
  const hint = h('p', { class: 'hint mt-2' });
  const hints = {
    images: 'Turns each page into a compressed picture: usually 50-90% smaller, ideal for scans and photo-heavy PDFs. Text can no longer be selected or searched.',
    light: 'Keeps text, links and forms exactly as they are and removes wasted space. Savings are smaller (often 5-30%).',
  };
  hint.textContent = hints[mode];

  async function run() {
    if (!file) return;
    go.disabled = true; result.textContent = '';
    const t0 = performance.now();
    try {
      const input = new Uint8Array(await file.arrayBuffer());
      const { PDFDocument } = await loadPdfLib();
      let outBytes;
      if (mode === 'light') {
        prog.set(0.4, 'Optimising...');
        const doc = await openPdfLib(input);
        outBytes = await doc.save({ useObjectStreams: true, addDefaultPage: false });
      } else {
        const L = LEVELS[level];
        const pdf = await openPdfjs(input);
        const out = await PDFDocument.create();
        for (let n = 1; n <= pdf.numPages; n++) {
          prog.set((n - 0.5) / pdf.numPages, 'Compressing page ' + n + ' of ' + pdf.numPages + '...');
          const page = await pdf.getPage(n);
          const vp = page.getViewport({ scale: 1 });
          const canvas = await renderPage(pdf, n, L.scale);
          const jpg = new Uint8Array(await (await toBlob(canvas, 'image/jpeg', L.q)).arrayBuffer());
          canvas.width = canvas.height = 0;
          const img = await out.embedJpg(jpg);
          const p = out.addPage([vp.width, vp.height]);
          p.drawImage(img, { x: 0, y: 0, width: vp.width, height: vp.height });
        }
        await pdf.destroy();
        outBytes = await out.save({ useObjectStreams: true });
      }
      prog.set(1, 'Done');
      const saved = 1 - outBytes.length / file.size;
      const name = baseName(file.name) + '-compressed.pdf';
      if (saved <= 0.01) {
        result.append(alertBox('info', 'This PDF is already well compressed: the result (' + bytes(outBytes.length) + ') would not be smaller than the original (' + bytes(file.size) + '). ' +
          (mode === 'light' ? 'Try the "Smaller file" option.' : 'Try a lower quality setting, or keep the original.')));
        return;
      }
      const blob = new Blob([outBytes], { type: 'application/pdf' });
      download(name, blob);
      result.append(
        h('div', { class: 'grid gap-3 sm:grid-cols-3' },
          h('div', { class: 'stat' }, h('p', { class: 'stat-label', text: 'Before' }), h('p', { class: 'stat-value', text: bytes(file.size) })),
          h('div', { class: 'stat' }, h('p', { class: 'stat-label', text: 'After' }), h('p', { class: 'stat-value is-accent', text: bytes(blob.size) })),
          h('div', { class: 'stat' }, h('p', { class: 'stat-label', text: 'Saved' }), h('p', { class: 'stat-value', text: Math.round(saved * 100) + '%' }))),
        h('div', { class: 'mt-3 flex flex-wrap items-center gap-3' }, btn('Download ' + name + ' again', { onclick: () => download(name, blob) }),
          h('span', { class: 'hint', text: 'Done in ' + ((performance.now() - t0) / 1000).toFixed(1) + ' s.' })));
    } catch (err) {
      result.append(alertBox('error', /password/i.test(String(err && (err.name + err.message))) ? 'This PDF is password protected. Remove the password first, then try again.' : 'Could not compress: ' + err.message));
    } finally { go.disabled = !file; prog.done(); }
  }

  root.append(
    dropzone('compress-file', 'Drop a PDF here or click to choose', 'Compressed on your device: nothing is uploaded.', '.pdf,application/pdf', false, (files) => {
      const f = files[0]; result.textContent = '';
      if (!f) return;
      if (!/\.pdf$/i.test(f.name) && f.type !== 'application/pdf') { result.append(alertBox('error', 'Please choose a PDF file.')); return; }
      file = f; info.textContent = f.name + ' · ' + bytes(f.size); go.disabled = false;
    }),
    info,
    h('div', { class: 'mt-3' }, h('span', { class: 'label', text: 'Compression' }),
      seg([['images', 'Smaller file'], ['light', 'Keep text selectable']], mode, (v) => { mode = v; hint.textContent = hints[v]; levelBox.classList.toggle('hidden', v === 'light'); }), hint),
    levelBox,
    h('div', { class: 'mt-4' }, go),
    prog.el, result);
  return () => {};
}
