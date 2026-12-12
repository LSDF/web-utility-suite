/**
 * assets/js/tools/split-pdf.js
 * Extract pages from a PDF, split it into single pages, or into chunks.
 * Click page thumbnails or type ranges. pdf-lib + pdf.js, in the browser.
 */
import { h, btn, bytes, download, alertBox } from '../core/dom.js';
import { zip } from './shared/docx-writer.js';
import { loadPdfLib, openPdfLib, openPdfjs, renderPage, dropzone, progressUi, parseRanges, formatRanges, baseName, seg } from './shared/pdf-common.js';

export function mount(root) {
  let src = null; // { file, doc, pages, pdfjs }
  let mode = 'extract';
  let selected = new Set();
  const body = h('div', { class: 'mt-4 hidden' });
  const thumbs = h('div', { class: 'thumb-grid mt-3' });
  const rangeIn = h('input', { class: 'field mono', type: 'text', placeholder: 'e.g. 1-3, 5, 8-', 'aria-label': 'Pages' });
  const chunkIn = h('input', { class: 'field', type: 'number', min: 1, value: 2, 'aria-label': 'Pages per file' });
  const result = h('div', { class: 'mt-4' });
  const prog = progressUi();
  const go = btn('Split PDF', { onclick: run });
  const info = h('p', { class: 'text-sm font-semibold' });

  const rangeBox = h('div', {}, h('span', { class: 'label', text: 'Pages to keep (or click the pages below)' }), rangeIn);
  const chunkBox = h('div', { class: 'hidden sm:max-w-xs' }, h('span', { class: 'label', text: 'Pages per file' }), chunkIn);
  const modeSeg = seg([['extract', 'Extract pages'], ['each', 'Every page separately'], ['chunks', 'Every N pages']], mode, (v) => {
    mode = v; rangeBox.classList.toggle('hidden', v !== 'extract'); chunkBox.classList.toggle('hidden', v !== 'chunks'); thumbs.classList.toggle('is-picking', v === 'extract');
  });

  function syncThumbs() { thumbs.querySelectorAll('[data-page]').forEach((t) => t.classList.toggle('is-selected', selected.has(+t.dataset.page))); }
  rangeIn.addEventListener('input', () => {
    try { selected = new Set(parseRanges(rangeIn.value, src.pages)); rangeIn.classList.remove('border-red-500'); } catch (e) { rangeIn.classList.add('border-red-500'); }
    syncThumbs();
  });

  async function open(files) {
    const f = files[0];
    result.textContent = '';
    if (!f) return;
    try {
      const bytesIn = new Uint8Array(await f.arrayBuffer());
      const doc = await openPdfLib(bytesIn);
      src = { file: f, doc, pages: doc.getPageCount() };
      selected = new Set();
      rangeIn.value = '';
      info.textContent = f.name + ' · ' + src.pages + ' page' + (src.pages === 1 ? '' : 's') + ' · ' + bytes(f.size);
      body.classList.remove('hidden');
      thumbs.textContent = '';
      for (let i = 1; i <= src.pages; i++) {
        const cell = h('button', { type: 'button', class: 'thumb', 'data-page': i, title: 'Page ' + i, onclick: () => {
          if (mode !== 'extract') return;
          selected.has(i) ? selected.delete(i) : selected.add(i);
          rangeIn.value = formatRanges([...selected]); syncThumbs();
        } }, h('span', { class: 'thumb-img' }), h('span', { class: 'thumb-num', text: String(i) }));
        thumbs.append(cell);
      }
      // thumbnails, rendered lazily (first 60 pages)
      openPdfjs(bytesIn).then(async (pdf) => {
        for (let i = 1; i <= Math.min(pdf.numPages, 60); i++) {
          if (!src || src.file !== f) return;
          const c = await renderPage(pdf, i, Math.min(0.6, 0.3 * (window.devicePixelRatio || 1)));
          const slot = thumbs.querySelector('[data-page="' + i + '"] .thumb-img');
          if (slot) { c.className = 'w-full h-auto'; slot.append(c); }
        }
      }).catch(() => {});
    } catch (err) {
      src = null; body.classList.add('hidden');
      result.append(alertBox('error', err.message));
    }
  }

  async function run() {
    if (!src) return;
    result.textContent = '';
    try {
      const { PDFDocument } = await loadPdfLib();
      const base = baseName(src.file.name);
      const make = async (pageNums) => {
        const out = await PDFDocument.create();
        const pages = await out.copyPages(src.doc, pageNums.map((n) => n - 1));
        pages.forEach((p) => out.addPage(p));
        return new Uint8Array(await out.save());
      };
      if (mode === 'extract') {
        let pages = [...selected].sort((a, b) => a - b);
        if (rangeIn.value.trim()) pages = parseRanges(rangeIn.value, src.pages);
        if (!pages.length) { result.append(alertBox('error', 'Choose the pages to keep: click them, or type something like 1-3, 5.')); return; }
        prog.set(0.5, 'Extracting...');
        const data = await make(pages);
        const name = base + '-pages-' + formatRanges(pages).replace(/,\s*/g, '_') + '.pdf';
        const blob = new Blob([data], { type: 'application/pdf' });
        download(name, blob);
        result.append(alertBox('success', name + ': ' + pages.length + ' page' + (pages.length === 1 ? '' : 's') + ', ' + bytes(blob.size) + '. Your download has started.'));
      } else {
        const size = mode === 'each' ? 1 : Math.max(1, parseInt(chunkIn.value, 10) || 1);
        const files = [];
        for (let start = 1; start <= src.pages; start += size) {
          const nums = []; for (let p = start; p < start + size && p <= src.pages; p++) nums.push(p);
          prog.set(start / src.pages, 'Making part ' + (files.length + 1) + '...');
          const label = nums.length === 1 ? 'page-' + nums[0] : 'pages-' + nums[0] + '-' + nums[nums.length - 1];
          files.push({ name: base + '-' + label + '.pdf', data: await make(nums) });
        }
        prog.set(1, 'Zipping...');
        const blob = await zip(files);
        download(base + '-split.zip', blob);
        result.append(alertBox('success', 'Split into ' + files.length + ' PDF files (' + bytes(blob.size) + ' as a ZIP). Your download has started.'));
      }
    } catch (err) {
      result.append(alertBox('error', 'Could not split: ' + err.message));
    } finally { prog.done(); }
  }

  body.append(info, h('div', { class: 'mt-3' }, h('span', { class: 'label', text: 'How to split' }), modeSeg), h('div', { class: 'mt-3 grid gap-3' }, rangeBox, chunkBox), thumbs,
    h('div', { class: 'mt-4' }, go));
  thumbs.classList.add('is-picking');
  root.append(
    dropzone('split-file', 'Drop a PDF here or click to choose', 'Pick pages visually or by number. Nothing is uploaded.', '.pdf,application/pdf', false, open),
    body, prog.el, result);
  loadPdfLib().catch(() => {});
  return () => {};
}
