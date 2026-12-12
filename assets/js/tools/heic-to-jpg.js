/**
 * assets/js/tools/heic-to-jpg.js
 * HEIC / HEIF (iPhone and Mac photos) to JPG, PNG or WebP, in the browser.
 * libheif (WebAssembly, assets/vendor/libheif) decodes the photo, applying
 * its rotation; a canvas encodes the result. EXIF/GPS data is not copied.
 */
import { h, btn, ghost, bytes, download, toast } from '../core/dom.js';
import { zip } from './shared/docx-writer.js';

let libPromise = null;
function loadLib() {
  if (!libPromise) {
    libPromise = import('/assets/vendor/libheif/libheif-bundle.mjs')
      .then((m) => m.default())
      .then((lib) => lib);
  }
  return libPromise;
}

async function decodeHeic(file) {
  const lib = await loadLib();
  const buf = new Uint8Array(await file.arrayBuffer());
  const decoder = new lib.HeifDecoder();
  const images = decoder.decode(buf);
  if (!images || !images.length) throw new Error('No picture found in this file. Is it really a HEIC photo?');
  const im = images[0];
  const w = im.get_width(), hgt = im.get_height();
  const canvas = document.createElement('canvas');
  canvas.width = w; canvas.height = hgt;
  const ctx = canvas.getContext('2d');
  const data = ctx.createImageData(w, hgt);
  await new Promise((resolve, reject) => im.display(data, (d) => (d ? resolve() : reject(new Error('This HEIC photo could not be decoded.')))));
  ctx.putImageData(data, 0, 0);
  images.forEach((i) => { try { i.free(); } catch (e) { /* older builds */ } });
  return { canvas, count: images.length };
}

const TYPES = { jpg: ['image/jpeg', 'jpg'], png: ['image/png', 'png'], webp: ['image/webp', 'webp'] };

function encode(canvas, fmt, quality) {
  const [mime] = TYPES[fmt];
  let source = canvas;
  if (fmt === 'jpg') { // JPG has no transparency: flatten onto white
    source = document.createElement('canvas');
    source.width = canvas.width; source.height = canvas.height;
    const c = source.getContext('2d');
    c.fillStyle = '#fff'; c.fillRect(0, 0, source.width, source.height); c.drawImage(canvas, 0, 0);
  }
  return new Promise((res, rej) => source.toBlob((b) => (b ? res(b) : rej(new Error('Could not save the picture.'))), mime, fmt === 'png' ? undefined : quality));
}

export function mount(root) {
  const state = { fmt: 'jpg', quality: 0.9 };
  const items = [];

  const input = h('input', { type: 'file', id: 'heic-files', class: 'sr-only', multiple: true, accept: '.heic,.heif,.hif,image/heic,image/heif' });
  const zone = h('label', { class: 'dropzone block cursor-pointer', for: 'heic-files' },
    h('p', { class: 'text-base font-semibold text-slate-900 dark:text-white', text: 'Drop iPhone or Mac photos (.HEIC) here or click to choose' }),
    h('p', { class: 'hint mt-1', text: 'Convert one photo or a whole batch. Converted on your device: nothing is uploaded.' }), input);

  const segBtns = [['jpg', 'JPG'], ['png', 'PNG'], ['webp', 'WebP']].map(([v, label]) => {
    const b = h('button', { type: 'button', text: label, 'aria-pressed': String(v === state.fmt) });
    b.addEventListener('click', () => { state.fmt = v; segBtns.forEach((x) => x.setAttribute('aria-pressed', String(x === b))); qWrap.classList.toggle('hidden', v === 'png'); reencodeAll(); });
    return b;
  });
  const qOut = h('span', { class: 'font-semibold', text: '90%' });
  const q = h('input', { type: 'range', min: 40, max: 100, value: 90, 'aria-label': 'Quality' });
  let qTimer = null;
  q.addEventListener('input', () => { state.quality = q.value / 100; qOut.textContent = q.value + '%'; clearTimeout(qTimer); qTimer = setTimeout(reencodeAll, 300); });
  const qWrap = h('div', {}, h('span', { class: 'label flex justify-between' }, h('span', { text: 'Quality' }), qOut), q);

  const list = h('div', { class: 'mt-4 space-y-2' });
  const summary = h('p', { class: 'text-sm text-slate-600 dark:text-slate-400' });
  const allBtn = btn('Download all as ZIP', { disabled: true, onclick: downloadAll });
  const footer = h('div', { class: 'mt-4 flex flex-wrap items-center justify-between gap-3' }, summary,
    h('div', { class: 'flex gap-2' }, ghost('Clear', { onclick: () => { items.splice(0).forEach((it) => URL.revokeObjectURL(it.thumb)); list.textContent = ''; refresh(); } }), allBtn));

  function outName(it) { return it.file.name.replace(/\.(heic|heif|hif)$/i, '') + '.' + TYPES[state.fmt][1]; }

  async function encodeItem(it) {
    it.status.textContent = 'Saving...';
    it.blob = await encode(it.canvas, state.fmt, state.quality);
    it.name = outName(it);
    it.status.textContent = it.canvas.width + ' × ' + it.canvas.height + ' · ' + bytes(it.file.size) + ' HEIC → ' + bytes(it.blob.size) + ' ' + TYPES[state.fmt][1].toUpperCase() +
      (it.count > 1 ? ' · first of ' + it.count + ' pictures in this file' : '');
    it.dl.disabled = false;
  }
  async function reencodeAll() { for (const it of items) { if (it.canvas) await encodeItem(it); } refresh(); }

  async function add(files) {
    const heics = files.filter((f) => /\.(heic|heif|hif)$/i.test(f.name) || /hei[cf]/i.test(f.type));
    if (!heics.length) { toast('Please choose .HEIC or .HEIF photos', 'error'); return; }
    if (heics.length < files.length) toast((files.length - heics.length) + ' file(s) skipped: not HEIC');
    for (const file of heics) {
      const status = h('p', { class: 'hint mt-0.5', text: 'Converting...' });
      const img = h('img', { alt: '' });
      const dl = ghost('Download', { disabled: true });
      const it = { file, status, dl };
      dl.addEventListener('click', () => it.blob && download(it.name, it.blob));
      list.appendChild(h('div', { class: 'img-row' }, img, h('div', { class: 'min-w-0' }, h('p', { class: 'truncate text-sm font-semibold', text: file.name }), status), dl));
      items.push(it);
      try {
        const { canvas, count } = await decodeHeic(file);
        it.canvas = canvas; it.count = count;
        const t = document.createElement('canvas');
        const s = 128 / Math.max(canvas.width, canvas.height);
        t.width = Math.max(1, Math.round(canvas.width * s)); t.height = Math.max(1, Math.round(canvas.height * s));
        t.getContext('2d').drawImage(canvas, 0, 0, t.width, t.height);
        img.src = it.thumb = t.toDataURL('image/jpeg', 0.7);
        await encodeItem(it);
      } catch (err) {
        status.textContent = (err && err.message) || 'This file could not be converted.';
        status.classList.add('text-red-600');
      }
      refresh();
    }
    if (items.length === 1 && items[0].blob) download(items[0].name, items[0].blob); // one photo: save it straight away
  }

  function refresh() {
    const done = items.filter((it) => it.blob);
    allBtn.disabled = done.length < 1;
    summary.textContent = items.length ? done.length + ' of ' + items.length + ' converted' : '';
  }

  async function downloadAll() {
    const done = items.filter((it) => it.blob);
    if (done.length === 1) { download(done[0].name, done[0].blob); return; }
    allBtn.disabled = true;
    try {
      const used = new Set();
      const files = [];
      for (const it of done) {
        let n = it.name, k = 2;
        while (used.has(n)) n = it.name.replace(/(\.\w+)$/, ' (' + (k++) + ')$1');
        used.add(n);
        files.push({ name: n, data: new Uint8Array(await it.blob.arrayBuffer()), store: true, date: new Date(it.file.lastModified || Date.now()) });
      }
      download('converted-photos.zip', await zip(files));
    } finally { allBtn.disabled = false; }
  }

  ['dragenter', 'dragover'].forEach((ev) => zone.addEventListener(ev, (e) => { e.preventDefault(); zone.classList.add('is-dragging'); }));
  ['dragleave', 'drop'].forEach((ev) => zone.addEventListener(ev, (e) => { e.preventDefault(); zone.classList.remove('is-dragging'); }));
  zone.addEventListener('drop', (e) => add(Array.from((e.dataTransfer && e.dataTransfer.files) || [])));
  input.addEventListener('change', () => { add(Array.from(input.files || [])); input.value = ''; });

  root.append(zone,
    h('div', { class: 'mt-5 grid gap-5 md:grid-cols-2' },
      h('div', {}, h('span', { class: 'label', text: 'Convert to' }), h('div', { class: 'seg', role: 'group' }, segBtns)),
      qWrap),
    h('p', { class: 'hint mt-3', text: 'JPG opens everywhere. PNG keeps every detail (bigger files). Location and camera details (EXIF) are removed, which is safer for sharing.' }),
    list, footer);
  loadLib().catch(() => {});
  return () => { items.forEach((it) => it.thumb && URL.revokeObjectURL(it.thumb)); };
}
