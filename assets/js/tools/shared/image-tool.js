/**
 * assets/js/tools/shared/image.js
 * One engine for the three image tools (compress, resize, convert).
 * Everything runs on a <canvas> in the browser: no upload, EXIF is dropped.
 *
 *   mountImageTool(root, { mode: 'compress' | 'resize' | 'convert' })
 */
import { h, ghost, btn, bytes, download, toast } from '../../core/dom.js';

const MIME = { jpg: 'image/jpeg', png: 'image/png', webp: 'image/webp' };
const EXT  = { 'image/jpeg': 'jpg', 'image/png': 'png', 'image/webp': 'webp' };

function supportsWebp() {
  const c = document.createElement('canvas');
  c.width = c.height = 1;
  return c.toDataURL('image/webp').indexOf('data:image/webp') === 0;
}

function loadImage(file) {
  return new Promise((resolve, reject) => {
    const url = URL.createObjectURL(file);
    const img = new Image();
    img.onload = () => resolve({ img, url });
    img.onerror = () => { URL.revokeObjectURL(url); reject(new Error('Your browser cannot open this file as an image.')); };
    img.src = url;
  });
}

function encode(img, w, h2, mime, quality) {
  return new Promise((resolve, reject) => {
    const canvas = document.createElement('canvas');
    canvas.width = Math.max(1, Math.round(w));
    canvas.height = Math.max(1, Math.round(h2));
    const ctx = canvas.getContext('2d');
    if (mime === 'image/jpeg') { ctx.fillStyle = '#fff'; ctx.fillRect(0, 0, canvas.width, canvas.height); }
    ctx.imageSmoothingEnabled = true;
    ctx.imageSmoothingQuality = 'high';
    ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
    canvas.toBlob((blob) => (blob ? resolve(blob) : reject(new Error('Could not encode the image.'))), mime, quality);
  });
}

function baseName(name) { return name.replace(/\.[^.]+$/, '') || 'image'; }

function seg(options, value, onChange) {
  const wrap = h('div', { class: 'seg', role: 'group' });
  const buttons = options.map(([v, label]) => {
    const b = h('button', { type: 'button', text: label, 'aria-pressed': String(v === value) });
    b.addEventListener('click', () => {
      buttons.forEach((x) => x.setAttribute('aria-pressed', String(x === b)));
      onChange(v);
    });
    return b;
  });
  buttons.forEach((b) => wrap.appendChild(b));
  return wrap;
}

export function mountImageTool(root, opts) {
  const mode = opts.mode;
  const webp = supportsWebp();
  const state = {
    format: mode === 'convert' ? 'jpg' : 'same',
    quality: mode === 'compress' ? 0.75 : 0.9,
    by: 'px', width: '', height: '', percent: 50, lock: true,
  };
  const items = []; // { file, img, url, w, h, blob, row }

  /* --------------------------------------------------------------- controls */
  const formats = [['jpg', 'JPG'], ['png', 'PNG']].concat(webp ? [['webp', 'WebP']] : []);
  const formatOpts = mode === 'convert' ? formats : [['same', 'Keep format']].concat(formats);
  const qualityOut = h('span', { class: 'font-semibold', text: Math.round(state.quality * 100) + '%' });
  const quality = h('input', { type: 'range', min: 10, max: 100, step: 1, value: Math.round(state.quality * 100), 'aria-label': 'Quality' });
  quality.addEventListener('input', () => { state.quality = quality.value / 100; qualityOut.textContent = quality.value + '%'; schedule(); });

  const widthIn = h('input', { class: 'field', type: 'number', min: 1, placeholder: 'Width', inputmode: 'numeric', 'aria-label': 'Width in pixels' });
  const heightIn = h('input', { class: 'field', type: 'number', min: 1, placeholder: 'Height', inputmode: 'numeric', 'aria-label': 'Height in pixels' });
  const lock = h('input', { type: 'checkbox', id: 'img-lock', class: 'rounded border-slate-300 text-brand-600' });
  lock.checked = true;
  const pctIn = h('input', { class: 'field', type: 'number', min: 1, max: 1000, value: 50, inputmode: 'numeric', 'aria-label': 'Percentage' });

  const firstRatio = () => (items[0] ? items[0].img.naturalHeight / items[0].img.naturalWidth : null);
  widthIn.addEventListener('input', () => {
    state.width = widthIn.value;
    const r = firstRatio();
    if (state.lock && r && widthIn.value) { heightIn.value = Math.round(widthIn.value * r); state.height = heightIn.value; }
    schedule();
  });
  heightIn.addEventListener('input', () => {
    state.height = heightIn.value;
    const r = firstRatio();
    if (state.lock && r && heightIn.value) { widthIn.value = Math.round(heightIn.value / r); state.width = widthIn.value; }
    schedule();
  });
  lock.addEventListener('change', () => { state.lock = lock.checked; schedule(); });
  pctIn.addEventListener('input', () => { state.percent = parseFloat(pctIn.value) || 100; schedule(); });

  const pxBox = h('div', { class: 'grid grid-cols-2 gap-2 sm:max-w-md' }, widthIn, heightIn,
    h('label', { class: 'col-span-2 flex items-center gap-2 text-sm', for: 'img-lock' }, lock, h('span', { text: 'Keep aspect ratio' })));
  const pctBox = h('div', { class: 'hidden flex items-center gap-2 sm:max-w-xs' }, pctIn, h('span', { class: 'text-sm', text: '% of original size' }));

  const controls = h('div', { class: 'grid gap-5 md:grid-cols-2' });
  if (mode === 'resize') {
    controls.append(h('div', { class: 'md:col-span-2' },
      h('span', { class: 'label', text: 'Resize by' }),
      seg([['px', 'Pixels'], ['pct', 'Percentage']], 'px', (v) => {
        state.by = v; pxBox.classList.toggle('hidden', v !== 'px'); pctBox.classList.toggle('hidden', v !== 'pct'); schedule();
      }),
      h('div', { class: 'mt-3' }, pxBox, pctBox)));
  }
  controls.append(
    h('div', {}, h('span', { class: 'label', text: mode === 'convert' ? 'Convert to' : 'Output format' }),
      seg(formatOpts, state.format, (v) => { state.format = v; schedule(); })),
    h('div', {}, h('span', { class: 'label flex justify-between' }, h('span', { text: mode === 'compress' ? 'Quality (lower = smaller file)' : 'Quality (JPG and WebP)' }), qualityOut), quality)
  );

  /* --------------------------------------------------------------- dropzone */
  const fileIn = h('input', { type: 'file', accept: 'image/*', multiple: true, class: 'sr-only', id: 'img-files' });
  const zone = h('label', { class: 'dropzone block cursor-pointer', for: 'img-files' },
    h('p', { class: 'text-base font-semibold text-slate-900 dark:text-white', text: 'Drop images here or click to choose' }),
    h('p', { class: 'hint mt-1', text: 'JPG, PNG, WebP, GIF and more. You can also paste a screenshot with Ctrl+V. Processed on your device, never uploaded.' }),
    fileIn);
  ['dragenter', 'dragover'].forEach((ev) => zone.addEventListener(ev, (e) => { e.preventDefault(); zone.classList.add('is-dragging'); }));
  ['dragleave', 'drop'].forEach((ev) => zone.addEventListener(ev, (e) => { e.preventDefault(); zone.classList.remove('is-dragging'); }));
  zone.addEventListener('drop', (e) => addFiles(e.dataTransfer.files));
  fileIn.addEventListener('change', () => { addFiles(fileIn.files); fileIn.value = ''; });

  const list = h('div', { class: 'mt-4 space-y-2' });
  const summary = h('p', { class: 'text-sm text-slate-600 dark:text-slate-400' });
  const allBtn = btn('Download all', { onclick: downloadAll, disabled: true });
  const clearBtn = ghost('Clear', { onclick: () => { items.splice(0).forEach((it) => URL.revokeObjectURL(it.url)); list.textContent = ''; refreshSummary(); } });
  const footer = h('div', { class: 'mt-4 flex flex-wrap items-center justify-between gap-3' }, summary, h('div', { class: 'flex gap-2' }, clearBtn, allBtn));

  const note = mode === 'convert'
    ? 'Converting to JPG fills transparent areas with white.'
    : 'PNG is lossless, so the quality slider does not change it. For big savings on PNG screenshots, choose WebP or JPG.';
  root.append(zone, h('div', { class: 'mt-5' }, controls), h('p', { class: 'hint mt-3', text: note }), list, footer);

  /* ---------------------------------------------------------------- engine */
  function outMime(file) {
    if (state.format !== 'same') return MIME[state.format];
    if (MIME[EXT[file.type]]) return file.type;
    return 'image/png';
  }

  function targetSize(it) {
    const W = it.img.naturalWidth, H = it.img.naturalHeight;
    if (mode !== 'resize') return [W, H];
    if (state.by === 'pct') { const k = state.percent / 100; return [W * k, H * k]; }
    const w = parseFloat(state.width), hh = parseFloat(state.height);
    if (state.lock) {
      if (w) return [w, w * H / W];
      if (hh) return [hh * W / H, hh];
      return [W, H];
    }
    return [w || W, hh || H];
  }

  async function process(it) {
    const mime = outMime(it.file);
    const [w, hh] = targetSize(it);
    it.row.status.textContent = 'Working...';
    try {
      it.blob = await encode(it.img, w, hh, mime, mime === 'image/png' ? undefined : state.quality);
      it.outName = baseName(it.file.name) + (mode === 'resize' ? '-' + Math.round(w) + 'x' + Math.round(hh) : mode === 'compress' ? '-compressed' : '') + '.' + EXT[mime];
      let kept = false;
      if (mode === 'compress' && state.format === 'same' && it.blob.size >= it.file.size) {
        it.blob = it.file; kept = true; // re-encoding would make it bigger: keep the original
        it.outName = it.file.name;
      }
      const diff = 1 - it.blob.size / it.file.size;
      const pct = Math.round(Math.abs(diff) * 100);
      it.row.status.textContent = '';
      it.row.status.append(
        h('span', { text: bytes(it.file.size) + ' → ' + bytes(it.blob.size) + ' · ' + Math.round(w) + '×' + Math.round(hh) + ' · ' + EXT[mime].toUpperCase() + ' ' }),
        kept ? h('span', { class: 'saving', text: 'already optimised, original kept (try WebP)' })
          : h('span', { class: 'saving' + (diff < 0 ? ' is-bad' : ''), text: diff >= 0 ? '−' + pct + '%' : '+' + pct + '%' })
      );
      it.row.dl.disabled = false;
    } catch (err) {
      it.row.status.textContent = err.message;
    }
    refreshSummary();
  }

  let timer = null;
  function schedule() { clearTimeout(timer); timer = setTimeout(() => items.forEach(process), 250); }

  async function addFiles(fileList) {
    const files = Array.from(fileList || []).filter((f) => /^image\//.test(f.type) || /\.(heic|avif|jpe?g|png|webp|gif|bmp)$/i.test(f.name));
    if (!files.length) { toast('Please choose image files', 'error'); return; }
    for (const file of files) {
      try {
        const { img, url } = await loadImage(file);
        const it = { file, img, url };
        const status = h('p', { class: 'hint mt-0.5' });
        const dl = ghost('Download', { disabled: true, onclick: () => it.blob && download(it.outName, it.blob) });
        it.row = { status, dl };
        const node = h('div', { class: 'img-row' },
          h('img', { src: url, alt: '' }),
          h('div', { class: 'min-w-0' }, h('p', { class: 'truncate text-sm font-semibold', text: file.name }), status),
          dl);
        list.appendChild(node);
        items.push(it);
        if (items.length === 1 && mode === 'resize' && !widthIn.value) {
          widthIn.value = img.naturalWidth; heightIn.value = img.naturalHeight;
          state.width = widthIn.value; state.height = heightIn.value;
        }
        process(it);
      } catch (err) {
        toast(file.name + ': ' + err.message, 'error');
      }
    }
  }

  function refreshSummary() {
    const done = items.filter((it) => it.blob);
    allBtn.disabled = done.length === 0;
    if (!items.length) { summary.textContent = ''; return; }
    const before = done.reduce((s, it) => s + it.file.size, 0);
    const after = done.reduce((s, it) => s + it.blob.size, 0);
    const saved = before ? Math.round((1 - after / before) * 100) : 0;
    summary.textContent = done.length + ' of ' + items.length + ' ready · ' + bytes(before) + ' → ' + bytes(after) + (saved > 0 ? ' (saved ' + saved + '%)' : '');
  }

  function downloadAll() {
    items.filter((it) => it.blob).forEach((it, i) => setTimeout(() => download(it.outName, it.blob), i * 350));
  }

  return () => { clearTimeout(timer); items.forEach((it) => URL.revokeObjectURL(it.url)); };
}
