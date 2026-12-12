/**
 * assets/js/tools/pdf-to-jpg.js
 * Every page (or chosen pages) of a PDF to JPG or PNG images, in the browser.
 */
import { h, btn, bytes, download, alertBox } from '../core/dom.js';
import { zip } from './shared/docx-writer.js';
import { openPdfjs, renderPage, toBlob, dropzone, progressUi, parseRanges, baseName, seg } from './shared/pdf-common.js';

export function mount(root) {
  let file = null, pageCount = 0;
  const opts = { fmt: 'jpg', dpi: 150 };
  const info = h('p', { class: 'mt-3 text-sm font-semibold' });
  const rangeIn = h('input', { class: 'field mono', type: 'text', placeholder: 'All pages (or e.g. 1-3, 5)', 'aria-label': 'Pages' });
  const result = h('div', { class: 'mt-4' });
  const prog = progressUi();
  const go = btn('Convert to images', { disabled: true, onclick: run });

  async function pick(files) {
    const f = files[0]; result.textContent = '';
    if (!f) return;
    try {
      const pdf = await openPdfjs(new Uint8Array(await f.arrayBuffer()));
      pageCount = pdf.numPages; await pdf.destroy();
      file = f; info.textContent = f.name + ' · ' + pageCount + ' page' + (pageCount === 1 ? '' : 's') + ' · ' + bytes(f.size); go.disabled = false;
    } catch (err) {
      file = null; go.disabled = true;
      result.append(alertBox('error', /password/i.test(String(err && (err.name + err.message))) ? 'This PDF is password protected. Remove the password first.' : 'This file could not be read as a PDF.'));
    }
  }

  async function run() {
    if (!file) return;
    go.disabled = true; result.textContent = '';
    try {
      const pages = rangeIn.value.trim() ? parseRanges(rangeIn.value, pageCount) : Array.from({ length: pageCount }, (_, i) => i + 1);
      const pdf = await openPdfjs(new Uint8Array(await file.arrayBuffer()));
      const mime = opts.fmt === 'png' ? 'image/png' : 'image/jpeg';
      const base = baseName(file.name);
      const out = [];
      for (let i = 0; i < pages.length; i++) {
        prog.set((i + 0.5) / pages.length, 'Page ' + pages[i] + ' (' + (i + 1) + ' of ' + pages.length + ')...');
        const canvas = await renderPage(pdf, pages[i], opts.dpi / 72);
        const blob = await toBlob(canvas, mime, 0.9);
        canvas.width = canvas.height = 0;
        out.push({ name: base + '-page-' + String(pages[i]).padStart(String(pageCount).length, '0') + '.' + opts.fmt, blob });
      }
      await pdf.destroy();
      prog.set(1, 'Done');
      if (out.length === 1) {
        download(out[0].name, out[0].blob);
        result.append(alertBox('success', out[0].name + ' (' + bytes(out[0].blob.size) + ') is downloading.'));
      } else {
        const files = [];
        for (const o of out) files.push({ name: o.name, data: new Uint8Array(await o.blob.arrayBuffer()), store: true });
        const blob = await zip(files);
        download(base + '-images.zip', blob);
        result.append(alertBox('success', out.length + ' images (' + bytes(blob.size) + ' as a ZIP) are downloading.'));
      }
      const grid = h('div', { class: 'thumb-grid mt-3' });
      out.slice(0, 24).forEach((o) => {
        const url = URL.createObjectURL(o.blob);
        grid.append(h('button', { type: 'button', class: 'thumb', title: 'Download ' + o.name, onclick: () => download(o.name, o.blob) },
          h('span', { class: 'thumb-img' }, h('img', { src: url, alt: o.name, class: 'h-full w-full object-contain' })), h('span', { class: 'thumb-num', text: o.name.match(/page-(\d+)/)[1].replace(/^0+/, '') })));
      });
      result.append(h('p', { class: 'hint mt-3', text: 'Click a page to download it on its own.' }), grid);
    } catch (err) {
      result.append(alertBox('error', 'Could not convert: ' + err.message));
    } finally { go.disabled = !file; prog.done(); }
  }

  root.append(
    dropzone('pdf2jpg-file', 'Drop a PDF here or click to choose', 'Every page becomes a picture. Nothing is uploaded.', '.pdf,application/pdf', false, pick),
    info,
    h('div', { class: 'mt-4 grid gap-4 md:grid-cols-3' },
      h('div', {}, h('span', { class: 'label', text: 'Format' }), seg([['jpg', 'JPG'], ['png', 'PNG']], opts.fmt, (v) => { opts.fmt = v; })),
      h('div', {}, h('span', { class: 'label', text: 'Resolution' }), seg([[72, 'Screen'], [150, 'Standard'], [300, 'Print']], opts.dpi, (v) => { opts.dpi = v; })),
      h('div', {}, h('span', { class: 'label', text: 'Pages' }), rangeIn)),
    h('div', { class: 'mt-4' }, go),
    prog.el, result);
  return () => {};
}
