/**
 * assets/js/tools/word-to-pdf.js
 * Word (.docx) to PDF, entirely in the browser:
 *   mammoth.js reads the .docx into clean HTML (headings, lists, tables,
 *   bold/italic, images). "Download PDF" draws the laid-out pages at high
 *   resolution (html2canvas) into a PDF (jsPDF), which works for every
 *   language. "Selectable text" opens the same layout in the browser's own
 *   Save as PDF dialog, which keeps text searchable. Nothing is uploaded.
 */
import { h, btn, ghost, bytes, download, alertBox, select } from '../core/dom.js';

const VENDOR = '/assets/vendor/';
const MAX_MB = 50;
const loaded = {};

function script(src) {
  if (!loaded[src]) {
    loaded[src] = new Promise((resolve, reject) => {
      const s = document.createElement('script');
      s.src = src;
      s.async = true;
      s.onload = resolve;
      s.onerror = () => { delete loaded[src]; reject(new Error('Could not load ' + src.split('/').pop() + '. Check your connection and try again.')); };
      document.head.appendChild(s);
    });
  }
  return loaded[src];
}
const loadLibs = () => Promise.all([
  script(VENDOR + 'mammoth.browser.min.js'),
  script(VENDOR + 'html2canvas.min.js'),
  script(VENDOR + 'purify.min.js'),
]).then(() => script(VENDOR + 'jspdf.umd.min.js'));

const PAGES = { a4: [595.28, 841.89], letter: [612, 792] };

/** Styles for the laid-out document (also used for the on-screen preview). */
const DOC_CSS = `
.w2p{font-family:Helvetica,Arial,sans-serif;font-size:11pt;line-height:1.45;color:#111;background:#fff;word-wrap:break-word}
.w2p h1{font-size:20pt;margin:0 0 10pt;line-height:1.2}
.w2p h2{font-size:15pt;margin:14pt 0 6pt;line-height:1.25}
.w2p h3{font-size:12.5pt;margin:12pt 0 5pt}
.w2p h4,.w2p h5,.w2p h6{font-size:11pt;margin:10pt 0 4pt}
.w2p p{margin:0 0 7pt}
.w2p ul,.w2p ol{margin:0 0 8pt 18pt;padding:0}
.w2p li{margin:0 0 3pt}
.w2p table{border-collapse:collapse;width:100%;margin:0 0 9pt;font-size:10pt}
.w2p td,.w2p th{border:1px solid #999;padding:3pt 5pt;vertical-align:top}
.w2p img{max-width:100%;height:auto}
.w2p a{color:#1d4ed8}
.w2p p,.w2p li,.w2p tr,.w2p img,.w2p h1,.w2p h2,.w2p h3{break-inside:avoid}
`;

/** .docx -> sanitised HTML (shared by both outputs). */
async function docxHtml(arrayBuffer) {
  await loadLibs();
  const res = await window.mammoth.convertToHtml({ arrayBuffer }, {
    styleMap: ["p[style-name='Title'] => h1:fresh", "p[style-name='Subtitle'] => h2:fresh"],
  });
  const rtl = /[֐-ࣿ]/.test(res.value.replace(/<[^>]+>/g, '').slice(0, 2000));
  return { html: window.DOMPurify.sanitize(res.value, { USE_PROFILES: { html: true } }) || '<p></p>', rtl };
}

export async function docxToPdf(arrayBuffer, opts) {
  const o = opts || {};
  const { html, rtl } = await docxHtml(arrayBuffer);
  const [pw, ph] = PAGES[o.page] || PAGES.a4;
  const margin = 50;
  const cssWidth = 720; // layout width in CSS px, mapped onto the page's text width

  const holder = h('div', { style: { position: 'absolute', left: '-20000px', top: '0', width: cssWidth + 'px', background: '#fff' } });
  const style = document.createElement('style');
  style.textContent = DOC_CSS;
  const content = h('div', { class: 'w2p', dir: rtl ? 'rtl' : 'ltr', html, style: { padding: '2px 0 12px' } });
  holder.append(style, content);
  // html2canvas does not draw list markers: write them in as text
  content.querySelectorAll('ul, ol').forEach((list) => {
    const ordered = list.tagName === 'OL';
    let n = parseInt(list.getAttribute('start') || '1', 10);
    list.style.listStyle = 'none';
    Array.from(list.children).forEach((li) => {
      if (li.tagName !== 'LI') return;
      const mark = document.createElement('span');
      mark.textContent = ordered ? (n++) + '. ' : '\u2022 ';
      mark.style.cssText = 'display:inline-block;min-width:14pt';
      li.insertBefore(mark, li.firstChild);
    });
  });
  document.body.appendChild(holder);
  try {
    await Promise.all(Array.from(content.querySelectorAll('img')).map((img) => (img.complete ? null : new Promise((r) => { img.onload = img.onerror = r; }))));
    if (document.fonts && document.fonts.ready) await document.fonts.ready;
    const canvas = await window.html2canvas(content, {
      scale: 2.2, backgroundColor: '#ffffff', logging: false, useCORS: true,
      width: cssWidth, height: content.scrollHeight, windowWidth: cssWidth + 40, windowHeight: content.scrollHeight + 40, scrollX: 0, scrollY: 0,
    });
    const { jsPDF } = window.jspdf;
    const pdf = new jsPDF({ unit: 'pt', format: [pw, ph], compress: true });
    pdf.setProperties({ title: o.title || 'Document', creator: 'Shehanly Word to PDF' });
    const usableW = pw - 2 * margin, usableH = ph - 2 * margin;
    const pxPerPt = canvas.width / usableW;
    const slicePx = Math.floor(usableH * pxPerPt);
    const ctx = canvas.getContext('2d', { willReadFrequently: true });
    let top = 0, pageNo = 0;
    while (top < canvas.height - 4) {
      let cut = Math.min(top + slicePx, canvas.height);
      if (cut < canvas.height) {
        // move the cut up to a blank row so no line of text is split across pages
        for (let y = cut; y > cut - slicePx * 0.3; y -= 2) {
          const row = ctx.getImageData(0, y, canvas.width, 1).data;
          let blank = true;
          for (let i = 0; i < row.length; i += 12) { if (row[i] < 250 || row[i + 1] < 250 || row[i + 2] < 250) { blank = false; break; } }
          if (blank) { cut = y; break; }
        }
      }
      const part = document.createElement('canvas');
      part.width = canvas.width; part.height = cut - top;
      part.getContext('2d').drawImage(canvas, 0, top, canvas.width, cut - top, 0, 0, canvas.width, cut - top);
      if (pageNo++) pdf.addPage([pw, ph]);
      pdf.addImage(part.toDataURL('image/png'), 'PNG', margin, margin, usableW, (cut - top) / pxPerPt, undefined, 'FAST');
      part.width = part.height = 0;
      top = cut;
      if (o.onProgress) o.onProgress(Math.min(1, top / canvas.height));
    }
    canvas.width = canvas.height = 0;
    return { blob: pdf.output('blob'), pages: pdf.getNumberOfPages() };
  } finally {
    holder.remove();
  }
}

/** Opens the document in a print window: "Save as PDF" there keeps real, selectable text. */
export async function printDocx(arrayBuffer, opts) {
  const o = opts || {};
  const win = window.open('', '_blank');
  if (!win) throw new Error('Your browser blocked the print window. Allow pop-ups for this site and try again.');
  win.document.write('<p style="font:14px sans-serif;padding:20px">Preparing your document...</p>');
  const { html, rtl } = await docxHtml(arrayBuffer);
  const size = o.page === 'letter' ? 'letter' : 'A4';
  win.document.open();
  win.document.write('<!DOCTYPE html><html><head><meta charset="utf-8"><title>' + (o.title || 'Document').replace(/[<>&]/g, '') + '</title><style>@page{size:' + size + ';margin:18mm}body{margin:0}' + DOC_CSS + '</style></head><body><div class="w2p" dir="' + (rtl ? 'rtl' : 'ltr') + '">' + html + '</div></body></html>');
  win.document.close();
  const go = () => { win.focus(); win.print(); };
  if (win.document.readyState === 'complete') setTimeout(go, 300); else win.addEventListener('load', () => setTimeout(go, 300));
}

export function mount(root) {
  let file = null, busy = false;
  const fileIn = h('input', { type: 'file', accept: '.docx,application/vnd.openxmlformats-officedocument.wordprocessingml.document', class: 'sr-only', id: 'docx-file' });
  const zone = h('label', { class: 'dropzone block cursor-pointer', for: 'docx-file' },
    h('p', { class: 'text-base font-semibold text-slate-900 dark:text-white', text: 'Drop a Word document (.docx) here or click to choose' }),
    h('p', { class: 'hint mt-1', text: 'Up to ' + MAX_MB + ' MB. Converted on your device: the file is never uploaded.' }),
    fileIn);
  const chosen = h('p', { class: 'mt-3 text-sm font-medium' });
  const page = select({ 'aria-label': 'Page size' }, [['a4', 'A4 (UAE, Europe, Asia)'], ['letter', 'US Letter']]);
  const mode = select({ 'aria-label': 'Output' }, [['file', 'Download a PDF file (works for every language)'], ['print', 'Selectable text (opens Save as PDF)']]);
  const meter = h('span', {});
  const status = h('p', { class: 'hint mt-1' });
  const progress = h('div', { class: 'mt-4 hidden' }, h('div', { class: 'meter' }, meter), status);
  const result = h('div', { class: 'mt-4' });
  const go = btn('Convert to PDF', { disabled: true, onclick: run });

  function setFile(f) {
    result.textContent = '';
    if (!f) return;
    if (/\.(doc|odt|rtf|pages)$/i.test(f.name)) {
      result.append(alertBox('error', 'This tool reads .docx files. Open the document in Word, Google Docs or LibreOffice and save it as .docx first (File > Save as).'));
      return;
    }
    if (!/\.docx$/i.test(f.name)) { result.append(alertBox('error', 'Please choose a Word .docx file.')); return; }
    if (f.size > MAX_MB * 1024 * 1024) { result.append(alertBox('error', 'That file is ' + bytes(f.size) + '. The limit is ' + MAX_MB + ' MB.')); return; }
    file = f;
    chosen.textContent = 'Selected: ' + f.name + ' (' + bytes(f.size) + ')';
    go.disabled = false;
  }

  async function run() {
    if (!file || busy) return;
    busy = true; go.disabled = true; result.textContent = '';
    progress.classList.remove('hidden'); meter.style.width = '15%'; status.textContent = 'Reading the document...';
    const t0 = performance.now();
    try {
      const name = file.name.replace(/\.docx$/i, '') || 'document';
      if (mode.value === 'print') {
        await printDocx(await file.arrayBuffer(), { page: page.value, title: name });
        meter.style.width = '100%';
        result.append(alertBox('success', 'Your document opened in a print window. Choose "Save as PDF" (or "Microsoft Print to PDF") as the printer, then Save.'));
        return;
      }
      meter.style.width = '35%'; status.textContent = 'Laying out pages...';
      const out = await docxToPdf(await file.arrayBuffer(), {
        page: page.value, title: name,
        onProgress: (f) => { meter.style.width = Math.round(35 + f * 60) + '%'; },
      });
      meter.style.width = '100%';
      const outName = name + '.pdf';
      download(outName, out.blob);
      result.append(
        alertBox('success', 'Done in ' + ((performance.now() - t0) / 1000).toFixed(1) + ' s: ' + out.pages + ' page' + (out.pages === 1 ? '' : 's') +
          '. Your download has started (' + bytes(out.blob.size) + ').'),
        h('div', { class: 'mt-3 flex flex-wrap gap-2' },
          btn('Download ' + outName + ' again', { onclick: () => download(outName, out.blob) }),
          ghost('Convert another file', { onclick: () => { file = null; fileIn.value = ''; chosen.textContent = ''; result.textContent = ''; go.disabled = true; } }))
      );
    } catch (err) {
      const msg = (err && err.message) || String(err);
      result.append(alertBox('error', /zip|central directory|end of data|corrupt/i.test(msg)
        ? 'This file could not be read as a .docx. It may be damaged, password protected or an old .doc file renamed to .docx.'
        : 'Conversion failed: ' + msg));
    } finally {
      busy = false; go.disabled = !file;
      setTimeout(() => progress.classList.add('hidden'), 600);
    }
  }

  ['dragenter', 'dragover'].forEach((ev) => zone.addEventListener(ev, (e) => { e.preventDefault(); zone.classList.add('is-dragging'); }));
  ['dragleave', 'drop'].forEach((ev) => zone.addEventListener(ev, (e) => { e.preventDefault(); zone.classList.remove('is-dragging'); }));
  zone.addEventListener('drop', (e) => setFile(e.dataTransfer && e.dataTransfer.files[0]));
  fileIn.addEventListener('change', () => setFile(fileIn.files[0]));

  root.append(zone, chosen,
    h('div', { class: 'mt-4 grid gap-4 sm:grid-cols-2' },
      h('div', {}, h('span', { class: 'label', text: 'Page size' }), page),
      h('div', {}, h('span', { class: 'label', text: 'Output' }), mode)),
    h('div', { class: 'mt-4 flex flex-wrap gap-2' }, go),
    progress, result,
    h('div', { class: 'mt-4' }, alertBox('info', 'Private by design: the document is converted inside this browser tab. No upload, no account, no watermark. Headings, lists, tables, bold, italic and pictures are kept; exact fonts, headers, footers and page numbers may differ from Word. Need searchable text? Choose Selectable text.')));
  loadLibs().catch(() => {});
  return () => {};
}
