/**
 * assets/js/tools/pdf-to-word.js
 * PDF to Word, entirely in the browser: pdf.js reads the PDF, the text is
 * rebuilt into paragraphs, headings and bold/italic runs, and
 * shared/docx-writer.js writes a real .docx. Nothing is uploaded and no
 * API key is needed. Pages with no text (scans) are kept as pictures.
 */
import { h, btn, ghost, bytes, download, alertBox } from '../core/dom.js';
import { DocxBuilder } from './shared/docx-writer.js';

const VENDOR = '/assets/vendor/pdfjs/';
const MAX_MB = 100;
let pdfjsPromise = null;

function loadPdfjs() {
  if (!pdfjsPromise) {
    pdfjsPromise = import(VENDOR + 'pdf.min.mjs').then((lib) => {
      lib.GlobalWorkerOptions.workerSrc = VENDOR + 'pdf.worker.min.mjs';
      return lib;
    });
  }
  return pdfjsPromise;
}

const median = (arr) => {
  if (!arr.length) return 11;
  const s = arr.slice().sort((a, b) => a - b);
  return s[Math.floor(s.length / 2)];
};

/** Group a page's text items into lines of styled runs. */
function pageLines(items, fonts) {
  const glyphs = [];
  for (const it of items) {
    if (!it.str || !it.transform) continue;
    const [a, b, c, d, x, y] = it.transform;
    const size = Math.max(1, Math.hypot(c, d) || it.height || Math.hypot(a, b));
    const f = fonts[it.fontName] || {};
    glyphs.push({ str: cleanText(it.str), x, y, w: it.width || 0, size, bold: !!f.bold, italic: !!f.italic, font: f.family || null, eol: it.hasEOL });
  }
  glyphs.sort((p, q) => (Math.abs(q.y - p.y) > Math.min(p.size, q.size) * 0.45 ? q.y - p.y : p.x - q.x));
  const lines = [];
  for (const g of glyphs) {
    let line = lines.length ? lines[lines.length - 1] : null;
    if (!line || Math.abs(line.y - g.y) > Math.min(line.size, g.size) * 0.45) {
      line = { y: g.y, size: g.size, items: [] };
      lines.push(line);
    }
    line.items.push(g);
    line.size = Math.max(line.size, g.size);
  }
  for (const line of lines) {
    line.items.sort((p, q) => p.x - q.x);
    const runs = [];
    let prevEnd = null;
    for (const g of line.items) {
      let text = g.str;
      if (prevEnd !== null) {
        const gap = g.x - prevEnd;
        const last = runs.length ? runs[runs.length - 1].text : '';
        if (gap > g.size * 2.5 && !/\s$/.test(last)) text = '    ' + text.replace(/^\s+/, '');
        else if (gap > g.size * 0.18 && !/\s$/.test(last) && !/^\s/.test(text)) text = ' ' + text;
      }
      prevEnd = g.x + g.w;
      const r = runs[runs.length - 1];
      if (r && r.bold === g.bold && r.italic === g.italic && r.font === g.font && Math.abs(r.size - g.size) < 0.6) r.text += text;
      else if (r && !g.str.trim()) r.text += text; // a lone space keeps the run going
      else runs.push({ text, bold: g.bold, italic: g.italic, font: g.font, size: g.size });
    }
    line.runs = runs;
    line.text = runs.map((r) => r.text).join('');
    line.x0 = line.items[0].x;
    const lastItem = line.items[line.items.length - 1];
    line.x1 = lastItem.x + lastItem.w;
    line.chars = line.text.replace(/\s/g, '').length;
  }
  return lines.filter((l) => l.text.trim());
}

/** 'ABCDEF+TimesNewRomanPS-BoldMT' -> 'Times New Roman'. Symbol fonts and unknown names -> null. */
function fontFamily(raw) {
  let n = String(raw || '').replace(/^[A-Z]{6}\+/, '').split(/[-,]/)[0];
  n = n.replace(/(PSMT|PS|MT|Std|Pro|LT)$/g, '').replace(/(Bold|Italic|Oblique|Regular|Roman|Medium|Semibold|Light)$/i, (m) => (/light|medium|semibold/i.test(m) ? m : ''));
  if (!n || /symbol|wingding|dingbat|^g_d|^f\d|opensymbol/i.test(n) || n.length > 40) return null;
  n = n.replace(/([a-z])([A-Z])/g, '$1 $2').trim();
  // metric-compatible open fonts back to the names Word users have
  const alias = { Carlito: 'Calibri', Caladea: 'Cambria', 'Liberation Sans': 'Arial', 'Liberation Serif': 'Times New Roman', 'Liberation Mono': 'Courier New', Arimo: 'Arial', Tinos: 'Times New Roman', Cousine: 'Courier New' };
  if (alias[n]) return alias[n];
  if (/^(Helvetica|Arial)/i.test(n)) return 'Arial';
  if (/^Times/i.test(n)) return 'Times New Roman';
  if (/^Courier/i.test(n)) return 'Courier New';
  return n;
}

/** Symbol / Wingdings bullets live in the Private Use Area: show them as real bullets. */
const PUA_BULLETS = { '\uf0b7': '•', '\uf0a7': '▪', '\uf06f': '○', '\uf0d8': '►', '\uf076': '❖', '\uf0fc': '✓', '\uf0a8': '•', '\uf02d': '–' };
function cleanText(s) {
  return s.replace(/[\uf000-\uf0ff]/g, (c) => PUA_BULLETS[c] || '').replace(/\u00ad/g, '');
}

const BULLET = /^\s*([•◦▪▫●○■□►▸–\-*]|\(?\d{1,3}[.)]|\(?[a-zA-Z][.)])\s+/;

/** Lines -> paragraphs. */
function paragraphs(lines, pageWidth, bodySize) {
  const out = [];
  if (!lines.length) return out;
  const left = Math.min(...lines.map((l) => l.x0));
  const right = Math.max(...lines.map((l) => l.x1));
  const width = Math.max(1, right - left);
  let cur = null;
  for (let i = 0; i < lines.length; i++) {
    const l = lines[i];
    const prev = i ? lines[i - 1] : null;
    let start = !cur;
    if (prev && cur) {
      const gap = prev.y - l.y;
      const sizeJump = Math.abs(l.size - prev.size) > Math.max(prev.size, l.size) * 0.15;
      const prevShort = prev.x1 < left + width * 0.8 && /[.!?:;"”)]\s*$/.test(prev.text);
      const indented = l.x0 > prev.x0 + l.size * 1.5;
      const outdented = prev.x0 > l.x0 + l.size * 1.5 && !BULLET.test(cur.lines[0].text);
      if (gap > Math.max(prev.size, l.size) * 1.75 || gap < 0 || sizeJump || BULLET.test(l.text) || prevShort || indented || outdented) start = true;
    }
    if (start) {
      cur = { lines: [], runs: [] };
      out.push(cur);
    } else {
      // join with the previous line: drop a hyphen that splits a word
      const lastRun = cur.runs[cur.runs.length - 1];
      if (/[a-z]-$/.test(lastRun.text) && /^[a-z]/.test(l.text.trim())) lastRun.text = lastRun.text.slice(0, -1);
      else if (!/\s$/.test(lastRun.text)) lastRun.text += ' ';
    }
    cur.lines.push(l);
    for (const r of l.runs) {
      const last = cur.runs[cur.runs.length - 1];
      if (last && last.bold === r.bold && last.italic === r.italic && last.font === r.font && Math.abs(last.size - r.size) < 0.6) last.text += r.text;
      else cur.runs.push(Object.assign({}, r));
    }
  }
  for (const p of out) {
    p.size = median(p.lines.map((l) => l.size));
    p.text = p.runs.map((r) => r.text).join('').trim();
    const one = p.lines.length === 1 ? p.lines[0] : null;
    p.center = !!one && (one.x1 - one.x0) < pageWidth * 0.7 && Math.abs((one.x0 + one.x1) / 2 - pageWidth / 2) < pageWidth * 0.04 && one.x0 > left + width * 0.1;
    p.heading = p.text.length < 160 && p.size >= bodySize * 1.55 ? 1 : p.text.length < 160 && p.size >= bodySize * 1.18 ? 2 : 0;
    p.bullet = BULLET.test(p.text);
  }
  return out;
}

async function pageToPng(page, scale) {
  const vp = page.getViewport({ scale });
  const canvas = document.createElement('canvas');
  canvas.width = Math.ceil(vp.width);
  canvas.height = Math.ceil(vp.height);
  const ctx = canvas.getContext('2d');
  ctx.fillStyle = '#fff';
  ctx.fillRect(0, 0, canvas.width, canvas.height);
  await page.render({ canvasContext: ctx, canvas, viewport: vp }).promise;
  const blob = await new Promise((res) => canvas.toBlob(res, 'image/png'));
  const bytesOut = new Uint8Array(await blob.arrayBuffer());
  const out = { png: bytesOut, w: canvas.width, h: canvas.height };
  canvas.width = canvas.height = 0;
  return out;
}

/** Convert a PDF (ArrayBuffer) to a .docx Blob. */
export async function pdfToDocx(data, opts) {
  const o = opts || {};
  const lib = await loadPdfjs();
  const task = lib.getDocument({
    data,
    password: o.password || undefined,
    cMapUrl: VENDOR + 'cmaps/',
    cMapPacked: true,
    standardFontDataUrl: VENDOR + 'standard_fonts/',
    wasmUrl: VENDOR + 'wasm/',
    iccUrl: VENDOR + 'iccs/',
    isEvalSupported: false,
    fontExtraProperties: true, // keeps font names, so bold and italic can be detected
  });
  const pdf = await task.promise;
  const first = await pdf.getPage(1);
  const vp1 = first.getViewport({ scale: 1 });
  const layout = o.mode === 'layout';
  const doc = new DocxBuilder({ pageWidthPt: vp1.width, pageHeightPt: vp1.height, marginPt: layout ? 18 : 54, title: o.title });

  // pass 1: text of every page (and the body font size)
  const pages = [];
  const sizes = [];
  for (let n = 1; n <= pdf.numPages; n++) {
    if (o.onProgress) o.onProgress(n, pdf.numPages, 'Reading');
    const page = n === 1 ? first : await pdf.getPage(n);
    const vp = page.getViewport({ scale: 1 });
    let lines = [];
    if (!layout) {
      const tc = await page.getTextContent();
      await page.getOperatorList(); // loads the fonts, so bold / italic are known
      const fonts = {};
      for (const it of tc.items) {
        if (!it.fontName || fonts[it.fontName]) continue;
        let f = null;
        try { f = page.commonObjs.has(it.fontName) ? page.commonObjs.get(it.fontName) : null; } catch (e) { f = null; }
        const name = (f && (f.name || f.loadedName)) || '';
        const family = (tc.styles[it.fontName] && tc.styles[it.fontName].fontFamily) || '';
        fonts[it.fontName] = {
          family: fontFamily(name),
          bold: !!(f && (f.bold || f.black)) || /bold|black|heavy|semibold|demi/i.test(name + ' ' + family),
          italic: !!(f && f.italic) || /italic|oblique/i.test(name + ' ' + family),
        };
      }
      lines = pageLines(tc.items, fonts);
      for (const l of lines) for (let k = 0; k < Math.min(l.chars, 200); k++) sizes.push(Math.round(l.size * 2) / 2);
    }
    pages.push({ page, vp, lines });
  }
  const bodySize = median(sizes);

  // pass 2: write the document
  let words = 0, pictures = 0;
  for (let i = 0; i < pages.length; i++) {
    const { page, vp, lines } = pages[i];
    if (o.onProgress) o.onProgress(i + 1, pages.length, 'Writing');
    if (i > 0) doc.pageBreak();
    const chars = lines.reduce((s, l) => s + l.chars, 0);
    if (layout || chars < 15) {
      const img = await pageToPng(page, layout ? 2 : 1.75);
      doc.image(img.png, img.w, img.h, { alt: 'Page ' + (i + 1) });
      pictures++;
      continue;
    }
    for (const p of paragraphs(lines, vp.width, bodySize)) {
      words += p.text.split(/\s+/).filter(Boolean).length;
      const runs = p.runs.map((r, k) => ({
        text: k === 0 ? r.text.replace(/^\s+/, '') : k === p.runs.length - 1 ? r.text.replace(/\s+$/, '') : r.text,
        bold: r.bold, italic: r.italic, font: r.font,
        sizePt: Math.abs(r.size - bodySize) < 0.6 && !p.heading ? null : Math.round(r.size * 2) / 2,
      }));
      doc.paragraph(runs, {
        style: p.heading ? 'Heading' + p.heading : p.bullet ? 'ListParagraph' : null,
        align: p.center ? 'center' : null,
      });
    }
  }
  const blob = await doc.toBlob();
  const pageCount = pdf.numPages;
  try { await task.destroy(); } catch (e) { /* already closed */ }
  return { blob, pages: pageCount, words, pictures };
}

export function mount(root) {
  let file = null;
  let mode = 'text';
  let busy = false;

  const fileIn = h('input', { type: 'file', accept: '.pdf,application/pdf', class: 'sr-only', id: 'pdf-file' });
  const zone = h('label', { class: 'dropzone block cursor-pointer', for: 'pdf-file' },
    h('p', { class: 'text-base font-semibold text-slate-900 dark:text-white', text: 'Drop a PDF here or click to choose' }),
    h('p', { class: 'hint mt-1', text: 'Up to ' + MAX_MB + ' MB. Converted on your device: the file is never uploaded.' }),
    fileIn);
  const chosen = h('p', { class: 'mt-3 text-sm font-medium' });

  const segBtns = [['text', 'Editable text'], ['layout', 'Exact look (pages as pictures)']].map(([v, label]) => {
    const b = h('button', { type: 'button', text: label, 'aria-pressed': String(v === mode) });
    b.addEventListener('click', () => { mode = v; segBtns.forEach((x) => x.setAttribute('aria-pressed', String(x === b))); modeHint.textContent = hints[v]; });
    return b;
  });
  const hints = {
    text: 'Best for most PDFs: you can edit every word. Headings, bold and italic are kept; images and complex tables are not. Scanned pages come through as pictures.',
    layout: 'Every page becomes a picture in Word, looking exactly like the PDF. Use it when the look matters more than editing.',
  };
  const modeHint = h('p', { class: 'hint mt-2', text: hints.text });
  const pw = h('input', { class: 'field', type: 'password', placeholder: 'PDF password', autocomplete: 'off' });
  const pwBox = h('div', { class: 'mt-3 hidden max-w-xs' }, h('span', { class: 'label', text: 'This PDF is password protected' }), pw);

  const meter = h('span', {});
  const status = h('p', { class: 'hint mt-1' });
  const progress = h('div', { class: 'mt-4 hidden' }, h('div', { class: 'meter' }, meter), status);
  const result = h('div', { class: 'mt-4' });
  const go = btn('Convert to Word', { disabled: true, onclick: run });

  function setFile(f) {
    result.textContent = '';
    if (!f) return;
    if (!/\.pdf$/i.test(f.name) && f.type !== 'application/pdf') { result.append(alertBox('error', 'Please choose a PDF file.')); return; }
    if (f.size > MAX_MB * 1024 * 1024) { result.append(alertBox('error', 'That file is ' + bytes(f.size) + '. The limit is ' + MAX_MB + ' MB.')); return; }
    file = f;
    pw.value = '';
    pwBox.classList.add('hidden');
    chosen.textContent = 'Selected: ' + f.name + ' (' + bytes(f.size) + ')';
    go.disabled = false;
  }

  async function run() {
    if (!file || busy) return;
    busy = true;
    go.disabled = true;
    result.textContent = '';
    progress.classList.remove('hidden');
    meter.style.width = '3%';
    status.textContent = 'Loading the PDF reader...';
    const t0 = performance.now();
    try {
      const data = new Uint8Array(await file.arrayBuffer());
      const name = file.name.replace(/\.pdf$/i, '') || 'converted';
      const out = await pdfToDocx(data, {
        mode, password: pw.value, title: name,
        onProgress: (n, total, what) => {
          meter.style.width = Math.round(((what === 'Reading' ? 0 : 50) + (n / total) * 50)) + '%';
          status.textContent = what + ' page ' + n + ' of ' + total + '...';
        },
      });
      meter.style.width = '100%';
      const outName = name + '.docx';
      download(outName, out.blob);
      const secs = ((performance.now() - t0) / 1000).toFixed(1);
      result.append(
        alertBox('success', 'Done in ' + secs + ' s: ' + out.pages + ' page' + (out.pages === 1 ? '' : 's') +
          (mode === 'text' ? ', about ' + out.words.toLocaleString() + ' words' : '') +
          (out.pictures && mode === 'text' ? ', ' + out.pictures + ' scanned page' + (out.pictures === 1 ? '' : 's') + ' kept as pictures' : '') +
          '. Your download has started (' + bytes(out.blob.size) + ').'),
        h('div', { class: 'mt-3 flex flex-wrap gap-2' },
          btn('Download ' + outName + ' again', { onclick: () => download(outName, out.blob) }),
          ghost('Convert another PDF', { onclick: () => { file = null; fileIn.value = ''; chosen.textContent = ''; result.textContent = ''; go.disabled = true; } }))
      );
    } catch (err) {
      const msg = String((err && (err.name + ' ' + err.message)) || err);
      if (/Password/i.test(msg)) {
        pwBox.classList.remove('hidden');
        result.append(alertBox('error', pw.value ? 'That password is not right. Try again.' : 'This PDF is password protected. Type its password above and click Convert again.'));
        pw.focus();
      } else if (/Invalid PDF|InvalidPDF|structure/i.test(msg)) {
        result.append(alertBox('error', 'This file could not be read as a PDF. It may be damaged or not really a PDF.'));
      } else {
        result.append(alertBox('error', 'Conversion failed: ' + (err && err.message ? err.message : msg)));
      }
    } finally {
      busy = false;
      go.disabled = !file;
      setTimeout(() => progress.classList.add('hidden'), 600);
    }
  }

  ['dragenter', 'dragover'].forEach((ev) => zone.addEventListener(ev, (e) => { e.preventDefault(); zone.classList.add('is-dragging'); }));
  ['dragleave', 'drop'].forEach((ev) => zone.addEventListener(ev, (e) => { e.preventDefault(); zone.classList.remove('is-dragging'); }));
  zone.addEventListener('drop', (e) => setFile(e.dataTransfer && e.dataTransfer.files[0]));
  fileIn.addEventListener('change', () => setFile(fileIn.files[0]));

  root.append(
    zone, chosen,
    h('div', { class: 'mt-4' }, h('span', { class: 'label', text: 'Conversion' }), h('div', { class: 'seg', role: 'group' }, segBtns), modeHint),
    pwBox,
    h('div', { class: 'mt-4 flex flex-wrap gap-2' }, go),
    progress, result,
    h('div', { class: 'mt-4' }, alertBox('info', 'Private by design: the PDF is read and converted inside this browser tab. No upload, no account, no watermark.'))
  );
  loadPdfjs().catch(() => {}); // warm the reader while the person picks a file
  return () => {};
}
