/**
 * assets/js/tools/jpg-to-pdf.js
 * Photos and images (JPG, PNG, WebP, GIF...) to one PDF, in the order you
 * choose, on A4, Letter or pages that fit each image. pdf-lib, in the browser.
 */
import { h, btn, bytes, download, alertBox, toast } from '../core/dom.js';
import { loadPdfLib, dropzone, progressUi, toBlob, seg } from './shared/pdf-common.js';

const SIZES = { a4: [595.28, 841.89], letter: [612, 792] };

function loadImage(file) {
  return new Promise((resolve, reject) => {
    const url = URL.createObjectURL(file);
    const img = new Image();
    img.onload = () => resolve({ img, url });
    img.onerror = () => { URL.revokeObjectURL(url); reject(new Error(file.name + ' could not be opened as a picture.')); };
    img.src = url;
  });
}

export function mount(root) {
  let items = [];
  const opts = { size: 'a4', orient: 'auto', margin: 'small' };
  const list = h('div', { class: 'thumb-grid mt-4' });
  const result = h('div', { class: 'mt-4' });
  const prog = progressUi();
  const nameIn = h('input', { class: 'field', type: 'text', value: 'images', 'aria-label': 'File name' });
  const go = btn('Make PDF', { disabled: true, onclick: make });

  async function add(files) {
    result.textContent = '';
    const imgs = files.filter((f) => /^image\//.test(f.type) || /\.(jpe?g|png|webp|gif|bmp|avif)$/i.test(f.name));
    if (!imgs.length) { toast('Please choose image files', 'error'); return; }
    for (const file of imgs) {
      try { const { img, url } = await loadImage(file); items.push({ file, img, url }); } catch (e) { toast(e.message, 'error'); }
    }
    draw();
  }

  function draw() {
    list.textContent = '';
    items.forEach((it, i) => {
      list.append(h('div', { class: 'thumb is-static' },
        h('span', { class: 'thumb-img' }, h('img', { src: it.url, alt: '', class: 'h-full w-full object-contain' })),
        h('span', { class: 'thumb-num', text: String(i + 1) }),
        h('span', { class: 'thumb-actions' },
          h('button', { type: 'button', 'aria-label': 'Move left', text: '←', disabled: i === 0, onclick: () => { [items[i - 1], items[i]] = [items[i], items[i - 1]]; draw(); } }),
          h('button', { type: 'button', 'aria-label': 'Remove', text: '✕', onclick: () => { URL.revokeObjectURL(it.url); items.splice(i, 1); draw(); } }),
          h('button', { type: 'button', 'aria-label': 'Move right', text: '→', disabled: i === items.length - 1, onclick: () => { [items[i + 1], items[i]] = [items[i], items[i + 1]]; draw(); } }))));
    });
    go.disabled = !items.length;
  }

  async function embed(doc, it) {
    const t = it.file.type;
    const raw = new Uint8Array(await it.file.arrayBuffer());
    if (t === 'image/jpeg' || /\.jpe?g$/i.test(it.file.name)) { try { return await doc.embedJpg(raw); } catch (e) { /* re-encode below */ } }
    if (t === 'image/png' || /\.png$/i.test(it.file.name)) { try { return await doc.embedPng(raw); } catch (e) { /* re-encode below */ } }
    const c = document.createElement('canvas');
    c.width = it.img.naturalWidth; c.height = it.img.naturalHeight;
    const ctx = c.getContext('2d'); ctx.fillStyle = '#fff'; ctx.fillRect(0, 0, c.width, c.height); ctx.drawImage(it.img, 0, 0);
    return doc.embedJpg(new Uint8Array(await (await toBlob(c, 'image/jpeg', 0.92)).arrayBuffer()));
  }

  async function make() {
    if (!items.length) return;
    go.disabled = true; result.textContent = '';
    try {
      const { PDFDocument } = await loadPdfLib();
      const doc = await PDFDocument.create();
      for (let i = 0; i < items.length; i++) {
        prog.set((i + 0.5) / items.length, 'Adding picture ' + (i + 1) + ' of ' + items.length + '...');
        const img = await embed(doc, items[i]);
        const iw = img.width, ih = img.height;
        let pw, ph;
        if (opts.size === 'fit') { pw = iw * 0.75; ph = ih * 0.75; } else {
          [pw, ph] = SIZES[opts.size];
          const land = opts.orient === 'landscape' || (opts.orient === 'auto' && iw > ih);
          if (land) [pw, ph] = [ph, pw];
        }
        const m = opts.size === 'fit' || opts.margin === 'none' ? 0 : opts.margin === 'small' ? 20 : 40;
        const s = Math.min((pw - 2 * m) / iw, (ph - 2 * m) / ih);
        const w = iw * s, hh = ih * s;
        const page = doc.addPage([pw, ph]);
        page.drawImage(img, { x: (pw - w) / 2, y: (ph - hh) / 2, width: w, height: hh });
      }
      prog.set(1, 'Saving...');
      const blob = new Blob([await doc.save()], { type: 'application/pdf' });
      const name = (nameIn.value.trim() || 'images').replace(/[\\/:*?"<>|]+/g, '-').replace(/\.pdf$/i, '') + '.pdf';
      download(name, blob);
      result.append(alertBox('success', name + ': ' + items.length + ' page' + (items.length === 1 ? '' : 's') + ', ' + bytes(blob.size) + '. Your download has started.'),
        h('div', { class: 'mt-3' }, btn('Download ' + name + ' again', { onclick: () => download(name, blob) })));
    } catch (err) {
      result.append(alertBox('error', 'Could not make the PDF: ' + err.message));
    } finally { go.disabled = !items.length; prog.done(); }
  }

  const marginBox = h('div', {}, h('span', { class: 'label', text: 'Margin' }), seg([['none', 'None'], ['small', 'Small'], ['big', 'Big']], opts.margin, (v) => { opts.margin = v; }));
  const orientBox = h('div', {}, h('span', { class: 'label', text: 'Orientation' }), seg([['auto', 'Auto'], ['portrait', 'Portrait'], ['landscape', 'Landscape']], opts.orient, (v) => { opts.orient = v; }));
  root.append(
    dropzone('jpg2pdf-files', 'Drop photos or images here or click to choose', 'JPG, PNG, WebP, GIF. Add as many as you like. Nothing is uploaded.', 'image/*', true, add),
    list,
    h('div', { class: 'mt-4 grid gap-4 md:grid-cols-3' },
      h('div', {}, h('span', { class: 'label', text: 'Page size' }), seg([['a4', 'A4'], ['letter', 'Letter'], ['fit', 'Fit image']], opts.size, (v) => { opts.size = v; marginBox.classList.toggle('hidden', v === 'fit'); orientBox.classList.toggle('hidden', v === 'fit'); })),
      orientBox, marginBox),
    h('div', { class: 'mt-4 grid gap-3 sm:grid-cols-[1fr_auto] sm:items-end sm:max-w-lg' }, h('div', {}, h('span', { class: 'label', text: 'File name' }), nameIn), go),
    prog.el, result);
  loadPdfLib().catch(() => {});
  return () => items.forEach((it) => URL.revokeObjectURL(it.url));
}
