/**
 * assets/js/tools/merge-pdf.js
 * Combine several PDFs (and optionally pictures) into one PDF, in the order
 * you choose. pdf-lib in the browser; nothing is uploaded.
 */
import { h, btn, ghost, bytes, download, alertBox, toast } from '../core/dom.js';
import { loadPdfLib, openPdfLib, dropzone, progressUi, baseName } from './shared/pdf-common.js';

export function mount(root) {
  let items = []; // { file, pages, doc }
  const list = h('div', { class: 'mt-4 space-y-2' });
  const result = h('div', { class: 'mt-4' });
  const prog = progressUi();
  const nameIn = h('input', { class: 'field', type: 'text', value: 'merged', 'aria-label': 'File name' });
  const go = btn('Merge PDFs', { disabled: true, onclick: merge });

  async function add(files) {
    result.textContent = '';
    const pdfs = files.filter((f) => /\.pdf$/i.test(f.name) || f.type === 'application/pdf');
    if (!pdfs.length) { toast('Please choose PDF files', 'error'); return; }
    for (const file of pdfs) {
      const it = { file, pages: null, error: null };
      items.push(it);
      draw();
      try {
        it.doc = await openPdfLib(new Uint8Array(await file.arrayBuffer()));
        it.pages = it.doc.getPageCount();
      } catch (err) { it.error = err.message; }
      draw();
    }
    if (items.length === 1 && nameIn.value === 'merged') nameIn.value = baseName(items[0].file.name) + '-merged';
  }

  function move(i, d) { const j = i + d; if (j < 0 || j >= items.length) return; [items[i], items[j]] = [items[j], items[i]]; draw(); }

  function draw() {
    list.textContent = '';
    items.forEach((it, i) => {
      list.append(h('div', { class: 'img-row', style: { gridTemplateColumns: '2.25rem minmax(0,1fr) auto' }, draggable: 'true', 'data-i': i },
        h('span', { class: 'grid h-9 w-9 place-items-center rounded-lg bg-red-50 text-sm font-bold text-red-600', text: String(i + 1) }),
        h('div', { class: 'min-w-0' },
          h('p', { class: 'truncate text-sm font-semibold', text: it.file.name }),
          h('p', { class: 'hint mt-0.5' + (it.error ? ' text-red-600' : ''), text: it.error || (it.pages == null ? 'Reading...' : it.pages + ' page' + (it.pages === 1 ? '' : 's') + ' · ' + bytes(it.file.size)) })),
        h('div', { class: 'flex gap-1' },
          h('button', { type: 'button', class: 'btn btn-ghost btn-sm', 'aria-label': 'Move up', text: '↑', disabled: i === 0, onclick: () => move(i, -1) }),
          h('button', { type: 'button', class: 'btn btn-ghost btn-sm', 'aria-label': 'Move down', text: '↓', disabled: i === items.length - 1, onclick: () => move(i, 1) }),
          h('button', { type: 'button', class: 'btn btn-ghost btn-sm', 'aria-label': 'Remove', text: '✕', onclick: () => { items.splice(i, 1); draw(); } }))));
    });
    // drag to reorder
    list.querySelectorAll('[draggable]').forEach((row) => {
      row.addEventListener('dragstart', (e) => { e.dataTransfer.setData('text/x-row', row.dataset.i); });
      row.addEventListener('dragover', (e) => { if (e.dataTransfer.types.includes('text/x-row')) e.preventDefault(); });
      row.addEventListener('drop', (e) => {
        const from = +e.dataTransfer.getData('text/x-row'); if (Number.isNaN(from)) return;
        e.preventDefault(); e.stopPropagation();
        const [it] = items.splice(from, 1); items.splice(+row.dataset.i, 0, it); draw();
      });
    });
    const ok = items.filter((it) => it.doc);
    go.disabled = ok.length < 2;
    if (items.length) {
      const total = ok.reduce((s, it) => s + it.pages, 0);
      list.append(h('p', { class: 'hint', text: ok.length + ' PDF' + (ok.length === 1 ? '' : 's') + ', ' + total + ' pages in total. Drag rows or use the arrows to change the order.' + (ok.length < 2 ? ' Add at least one more PDF.' : '') }));
    }
  }

  async function merge() {
    const ok = items.filter((it) => it.doc);
    if (ok.length < 2) return;
    go.disabled = true; result.textContent = '';
    try {
      const { PDFDocument } = await loadPdfLib();
      const out = await PDFDocument.create();
      for (let i = 0; i < ok.length; i++) {
        prog.set((i + 0.5) / (ok.length + 1), 'Adding ' + ok[i].file.name + '...');
        const pages = await out.copyPages(ok[i].doc, ok[i].doc.getPageIndices());
        pages.forEach((p) => out.addPage(p));
      }
      prog.set(0.95, 'Saving...');
      out.setTitle(nameIn.value.trim() || 'merged');
      out.setProducer('Shehanly Merge PDF');
      const blob = new Blob([await out.save()], { type: 'application/pdf' });
      prog.set(1, 'Done');
      const name = (nameIn.value.trim() || 'merged').replace(/[\\/:*?"<>|]+/g, '-').replace(/\.pdf$/i, '') + '.pdf';
      download(name, blob);
      result.append(alertBox('success', name + ' is ready: ' + out.getPageCount() + ' pages, ' + bytes(blob.size) + '. Your download has started.'),
        h('div', { class: 'mt-3' }, btn('Download ' + name + ' again', { onclick: () => download(name, blob) })));
    } catch (err) {
      result.append(alertBox('error', 'Could not merge: ' + err.message));
    } finally { go.disabled = items.filter((it) => it.doc).length < 2; prog.done(); }
  }

  root.append(
    dropzone('merge-files', 'Drop PDF files here or click to choose', 'Add two or more PDFs, in as many goes as you like. Nothing is uploaded.', '.pdf,application/pdf', true, add),
    list,
    h('div', { class: 'mt-4 grid gap-3 sm:grid-cols-[1fr_auto] sm:items-end sm:max-w-lg' }, h('div', {}, h('span', { class: 'label', text: 'File name' }), nameIn), go),
    prog.el, result,
    h('div', { class: 'mt-4' }, alertBox('info', 'Private by design: PDFs are combined inside this browser tab and never uploaded. Bookmarks and form fields from the original files may not be carried over.')));
  loadPdfLib().catch(() => {});
  return () => {};
}
