/**
 * assets/js/tools/shared/pdf-common.js
 * Shared helpers for the PDF toolkit (merge, split, compress, JPG to PDF,
 * PDF to JPG). Everything runs in the browser:
 *   pdf-lib (assets/vendor/pdf-lib.min.js, MIT) builds and edits PDFs
 *   pdf.js  (assets/vendor/pdfjs/, Apache-2.0) reads and renders pages
 */
import { h } from '../../core/dom.js';

const loaded = {};
export function script(src) {
  if (!loaded[src]) {
    loaded[src] = new Promise((resolve, reject) => {
      const s = document.createElement('script');
      s.src = src; s.async = true;
      s.onload = resolve;
      s.onerror = () => { delete loaded[src]; reject(new Error('Could not load a component. Check your connection and try again.')); };
      document.head.appendChild(s);
    });
  }
  return loaded[src];
}

export const loadPdfLib = () => script('/assets/vendor/pdf-lib.min.js').then(() => window.PDFLib);

let pdfjsPromise = null;
export function loadPdfjs() {
  if (!pdfjsPromise) {
    pdfjsPromise = import('/assets/vendor/pdfjs/pdf.min.mjs').then((lib) => {
      lib.GlobalWorkerOptions.workerSrc = '/assets/vendor/pdfjs/pdf.worker.min.mjs';
      return lib;
    });
  }
  return pdfjsPromise;
}

/** Open a PDF with pdf.js (for rendering). */
export async function openPdfjs(bytes, password) {
  const lib = await loadPdfjs();
  const task = lib.getDocument({
    data: bytes.slice(0), password: password || undefined,
    cMapUrl: '/assets/vendor/pdfjs/cmaps/', cMapPacked: true,
    standardFontDataUrl: '/assets/vendor/pdfjs/standard_fonts/',
    wasmUrl: '/assets/vendor/pdfjs/wasm/', iccUrl: '/assets/vendor/pdfjs/iccs/',
    isEvalSupported: false,
  });
  const pdf = await task.promise;
  // pdf.js 6 moved destroy() to the loading task; keep pdf.destroy() working.
  if (typeof pdf.destroy !== 'function') pdf.destroy = () => task.destroy();
  return pdf;
}

/** Open a PDF with pdf-lib (for editing). Encrypted PDFs give a clear error. */
export async function openPdfLib(bytes) {
  const { PDFDocument } = await loadPdfLib();
  try {
    return await PDFDocument.load(bytes, { updateMetadata: false });
  } catch (err) {
    if (/encrypt/i.test(String(err && err.message))) {
      throw new Error('This PDF is password protected. Remove the password first (open it, then print or save it as a new PDF), and try again.');
    }
    throw new Error('This file could not be read as a PDF. It may be damaged.');
  }
}

/** Render one page to a canvas at `scale` (1 = 72 dpi). */
export async function renderPage(pdf, n, scale) {
  const page = await pdf.getPage(n);
  const vp = page.getViewport({ scale });
  const canvas = document.createElement('canvas');
  canvas.width = Math.max(1, Math.floor(vp.width));
  canvas.height = Math.max(1, Math.floor(vp.height));
  const ctx = canvas.getContext('2d');
  ctx.fillStyle = '#fff';
  ctx.fillRect(0, 0, canvas.width, canvas.height);
  await page.render({ canvasContext: ctx, canvas, viewport: vp }).promise;
  page.cleanup();
  return canvas;
}

export const toBlob = (canvas, type, q) => new Promise((res, rej) => canvas.toBlob((b) => (b ? res(b) : rej(new Error('Could not save the image.'))), type, q));

/** "1-3, 5, 8-" -> [1,2,3,5,8,...max]. Throws on nonsense. */
export function parseRanges(text, max) {
  const out = [];
  const t = String(text || '').trim();
  if (!t) return out;
  t.split(/[,;\s]+/).filter(Boolean).forEach((part) => {
    const m = part.match(/^(\d*)\s*-\s*(\d*)$/);
    let a, b;
    if (m) { a = m[1] ? +m[1] : 1; b = m[2] ? +m[2] : max; } else if (/^\d+$/.test(part)) { a = b = +part; } else { throw new Error('"' + part + '" is not a page number or range. Use something like 1-3, 5.'); }
    if (a < 1 || b > max || a > b) throw new Error('Pages must be between 1 and ' + max + ' ("' + part + '").');
    for (let i = a; i <= b; i++) if (!out.includes(i)) out.push(i);
  });
  return out;
}

/** Turn a sorted page list into "1-3, 5". */
export function formatRanges(pages) {
  const s = pages.slice().sort((x, y) => x - y);
  const out = [];
  for (let i = 0; i < s.length; i++) {
    let j = i;
    while (j + 1 < s.length && s[j + 1] === s[j] + 1) j++;
    out.push(i === j ? String(s[i]) : s[i] + '-' + s[j]);
    i = j;
  }
  return out.join(', ');
}

export function baseName(name) { return String(name || 'document').replace(/\.[^.]+$/, '') || 'document'; }

/** A dropzone bound to a hidden file input. */
export function dropzone(id, title, hint, accept, multiple, onFiles) {
  const input = h('input', { type: 'file', id, class: 'sr-only', accept, multiple: !!multiple });
  const zone = h('label', { class: 'dropzone block cursor-pointer', for: id },
    h('p', { class: 'text-base font-semibold text-slate-900 dark:text-white', text: title }),
    h('p', { class: 'hint mt-1', text: hint }), input);
  ['dragenter', 'dragover'].forEach((ev) => zone.addEventListener(ev, (e) => { e.preventDefault(); zone.classList.add('is-dragging'); }));
  ['dragleave', 'drop'].forEach((ev) => zone.addEventListener(ev, (e) => { e.preventDefault(); zone.classList.remove('is-dragging'); }));
  zone.addEventListener('drop', (e) => onFiles(Array.from((e.dataTransfer && e.dataTransfer.files) || [])));
  input.addEventListener('change', () => { onFiles(Array.from(input.files || [])); input.value = ''; });
  return zone;
}

/** Progress bar + status line. */
export function progressUi() {
  const bar = h('span', { class: 'meter-fill' });
  const status = h('p', { class: 'hint mt-1' });
  const el = h('div', { class: 'mt-4 hidden' }, h('div', { class: 'meter' }, bar), status);
  return {
    el,
    set(f, text) { el.classList.remove('hidden'); bar.style.width = Math.round(Math.max(0, Math.min(1, f)) * 100) + '%'; if (text) status.textContent = text; },
    done() { setTimeout(() => el.classList.add('hidden'), 500); },
  };
}

/** Segmented control. */
export function seg(options, value, onChange) {
  const wrap = h('div', { class: 'seg', role: 'group' });
  const btns = options.map(([v, label]) => {
    const b = h('button', { type: 'button', text: label, 'aria-pressed': String(v === value) });
    b.addEventListener('click', () => { btns.forEach((x) => x.setAttribute('aria-pressed', String(x === b))); onChange(v); });
    return b;
  });
  btns.forEach((b) => wrap.appendChild(b));
  return wrap;
}
