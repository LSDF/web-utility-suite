/** assets/js/tools/pack-forms.js - PDF, signature and HTML tools people need for forms and office work. slug -> mount(root). */
import { h, btn, ghost, copy, debounce } from '../core/dom.js';
import { lab, select, field, numIn, cols, drop, runner, download } from './shared/ui.js';
import { openPdfjs, renderPage, toBlob, baseName, parseRanges, formatRanges } from './shared/pdf-common.js';
import { pdfEditor } from './shared/pdf-edit.js';
import { zip } from './shared/docx-writer.js';

/* ------------------------------------------------------------ PDF to Excel */

/** pdf.js text items -> rows of cells. Columns are the places where most rows line up. */
export function toTable(items) {
  const parts = items.filter((i) => i.str && i.str.trim()).map((i) => ({ t: i.str, x: i.transform[4], y: i.transform[5], w: i.width, s: Math.hypot(i.transform[2], i.transform[3]) || 10 })).sort((a, b) => b.y - a.y || a.x - b.x);
  const lines = [];
  parts.forEach((p) => { const l = lines[lines.length - 1]; if (l && Math.abs(l.y - p.y) < Math.min(l.s, p.s) * 0.5) l.p.push(p); else lines.push({ y: p.y, s: p.s, p: [p] }); });
  // join words that sit close together into one cell
  const rows = lines.map((l) => {
    const cells = [];
    l.p.sort((a, b) => a.x - b.x).forEach((p) => {
      const c = cells[cells.length - 1], gap = c ? p.x - c.r : 0;
      if (c && gap < p.s * 0.9) { c.t += (gap > p.s * 0.15 && !/\s$/.test(c.t) && !/^\s/.test(p.t) ? ' ' : '') + p.t; c.r = Math.max(c.r, p.x + p.w); } else cells.push({ t: p.t, l: p.x, r: p.x + p.w });
    });
    return cells;
  });
  // columns: overlapping cells of the rows that look like table rows
  const most = Math.max(0, ...rows.map((r) => r.length)), spans = [];
  rows.filter((r) => r.length > 1 && r.length >= most * 0.5).flat().sort((a, b) => a.l - b.l).forEach((c) => {
    const s = spans.find((x) => c.l < x.r - 1 && c.r > x.l + 1);
    if (s) { s.l = Math.min(s.l, c.l); s.r = Math.max(s.r, c.r); } else spans.push({ l: c.l, r: c.r });
  });
  spans.sort((a, b) => a.l - b.l);
  if (!spans.length) return rows.map((r) => r.map((c) => c.t.trim()));
  return rows.map((r) => {
    const out = new Array(spans.length).fill('');
    r.forEach((c) => {
      let best = 0, score = -Infinity;
      spans.forEach((s, i) => { const o = Math.min(s.r, c.r) - Math.max(s.l, c.l); if (o > score) { score = o; best = i; } });
      if (r.length === 1 || c.l < spans[best].l) { const i = spans.findIndex((s) => c.l < s.r); if (i >= 0 && r.length === 1) best = i; }
      out[best] = (out[best] ? out[best] + ' ' : '') + c.t.trim();
    });
    return out;
  });
}
/** "1,234.50" -> 1234.5, "(20.00)" -> -20. Codes such as 00123 and long numbers stay text. */
export function asNumber(s) {
  const t = s.trim(), m = t.match(/^(\()?(-)?(\d{1,3}(?:,\d{3})+|\d+)(\.\d+)?(\))?(-)?$/);
  if (!m || !!m[1] !== !!m[5] || /^0\d/.test(m[3]) || (m[3] + (m[4] || '')).replace(/\D/g, '').length > 15) return null;
  const n = parseFloat(m[3].replace(/,/g, '') + (m[4] || ''));
  return m[1] || m[2] || m[6] ? -n : n;
}
const xml = (s) => s.replace(/[\u0000-\u0008\u000b\u000c\u000e-\u001f\ufffe\uffff]/g, '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
const colName = (i) => { let s = ''; for (i++; i; i = Math.floor((i - 1) / 26)) s = String.fromCharCode(65 + (i - 1) % 26) + s; return s; };
/** sheets: [{ name, rows }] -> .xlsx Blob */
export async function xlsx(sheets) {
  const H = '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>\n', NS = 'http://schemas.openxmlformats.org/', M = NS + 'spreadsheetml/2006/main', O = NS + 'officeDocument/2006/relationships', K = 'application/vnd.openxmlformats-officedocument.spreadsheetml.';
  const sheet = (rows) => {
    const w = []; rows.forEach((r) => r.forEach((c, i) => { w[i] = Math.min(60, Math.max(w[i] || 9, c.length + 2)); }));
    return H + `<worksheet xmlns="${M}">` + (w.length ? '<cols>' + Array.from(w, (x, i) => `<col min="${i + 1}" max="${i + 1}" width="${x || 9}" customWidth="1"/>`).join('') + '</cols>' : '') + '<sheetData>' + rows.map((r, y) => `<row r="${y + 1}">` + r.map((c, x) => {
      if (c === '') return '';
      const n = asNumber(c), at = colName(x) + (y + 1);
      return n === null ? `<c r="${at}" t="inlineStr"><is><t xml:space="preserve">${xml(c)}</t></is></c>` : `<c r="${at}"${/\./.test(c) || /,/.test(c) ? ' s="1"' : ''}><v>${n}</v></c>`;
    }).join('') + '</row>').join('') + '</sheetData></worksheet>';
  };
  const files = [
    ['[Content_Types].xml', `<Types xmlns="${NS}package/2006/content-types"><Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/><Default Extension="xml" ContentType="application/xml"/><Override PartName="/xl/workbook.xml" ContentType="${K}sheet.main+xml"/><Override PartName="/xl/styles.xml" ContentType="${K}styles+xml"/>` + sheets.map((s, i) => `<Override PartName="/xl/worksheets/sheet${i + 1}.xml" ContentType="${K}worksheet+xml"/>`).join('') + '</Types>'],
    ['_rels/.rels', `<Relationships xmlns="${NS}package/2006/relationships"><Relationship Id="rId1" Type="${O}/officeDocument" Target="xl/workbook.xml"/></Relationships>`],
    ['xl/workbook.xml', `<workbook xmlns="${M}" xmlns:r="${O}"><sheets>` + sheets.map((s, i) => `<sheet name="${xml(s.name)}" sheetId="${i + 1}" r:id="rId${i + 1}"/>`).join('') + '</sheets></workbook>'],
    ['xl/_rels/workbook.xml.rels', `<Relationships xmlns="${NS}package/2006/relationships">` + sheets.map((s, i) => `<Relationship Id="rId${i + 1}" Type="${O}/worksheet" Target="worksheets/sheet${i + 1}.xml"/>`).join('') + `<Relationship Id="rId${sheets.length + 1}" Type="${O}/styles" Target="styles.xml"/></Relationships>`],
    ['xl/styles.xml', `<styleSheet xmlns="${M}"><fonts count="1"><font><sz val="11"/><name val="Calibri"/></font></fonts><fills count="2"><fill><patternFill patternType="none"/></fill><fill><patternFill patternType="gray125"/></fill></fills><borders count="1"><border><left/><right/><top/><bottom/><diagonal/></border></borders><cellStyleXfs count="1"><xf numFmtId="0" fontId="0" fillId="0" borderId="0"/></cellStyleXfs><cellXfs count="2"><xf numFmtId="0" fontId="0" fillId="0" borderId="0" xfId="0"/><xf numFmtId="4" fontId="0" fillId="0" borderId="0" xfId="0" applyNumberFormat="1"/></cellXfs><cellStyles count="1"><cellStyle name="Normal" xfId="0" builtinId="0"/></cellStyles></styleSheet>`],
  ].map(([name, d]) => ({ name, data: H + d }));
  sheets.forEach((s, i) => files.push({ name: `xl/worksheets/sheet${i + 1}.xml`, data: sheet(s.rows) }));
  return new Blob([await zip(files)], { type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet' });
}
function pdfToExcel(root) {
  const mode = select({}, [['each', 'One sheet for each page'], ['one', 'Everything on one sheet']]), r = runner(), view = h('div', { class: 'mt-4' });
  let pages = [], name = 'document';
  const save = async () => {
    const full = pages.map((rows, i) => ({ name: 'Page ' + (i + 1), rows })).filter((p) => p.rows.length);
    download(name + '.xlsx', await xlsx(mode.value === 'one' ? [{ name: 'Sheet1', rows: full.flatMap((p) => p.rows) }] : full));
  };
  root.append(drop('Drop a PDF here or click to choose', '.pdf,application/pdf', false, (f) => f[0] && r.run(async () => {
    view.textContent = ''; pages = []; name = baseName(f[0].name);
    let pdf;
    try { pdf = await openPdfjs(new Uint8Array(await f[0].arrayBuffer())); } catch (e) { throw new Error(/password/i.test(e.name + e.message) ? 'This PDF is password protected. Remove the password first.' : 'This file could not be read as a PDF.'); }
    for (let i = 1; i <= pdf.numPages; i++) pages.push(toTable((await (await pdf.getPage(i)).getTextContent()).items));
    pdf.destroy();
    const n = pages.reduce((a, p) => a + p.length, 0);
    if (!n) throw new Error('There is no text in this PDF. It is probably a scan: use the Image to Text tool first.');
    const first = pages.find((p) => p.length).slice(0, 12), c = 'border:1px solid #cbd5e1;padding:4px 8px;white-space:nowrap';
    view.append(h('div', { class: 'flex flex-wrap items-end gap-3' }, h('div', { style: 'min-width:220px' }, lab('Sheets', mode)), btn('Download Excel file', { onclick: save })),
      h('p', { class: 'hint mt-4', text: 'First rows, so you can check the columns:' }), h('div', { style: 'overflow-x:auto', class: 'mt-2 text-sm' }, h('table', { style: 'border-collapse:collapse' }, h('tbody', {}, first.map((x) => h('tr', {}, x.map((t) => h('td', { style: c, text: t }))))))));
    return 'Found ' + n + ' rows on ' + pdf.numPages + ' page' + (pdf.numPages === 1 ? '' : 's') + '.';
  })), r.el, view);
}

/* -------------------------------------------------------- delete PDF pages */

function deletePages(root) {
  const box = field({ placeholder: 'e.g. 2, 5-7', class: 'field mono' }), grid = h('div', { class: 'thumb-grid mt-3 is-picking' });
  let gone = new Set(), max = 0, turn = 0;
  const mark = () => grid.querySelectorAll('[data-page]').forEach((t) => { const x = gone.has(+t.dataset.page); t.classList.toggle('is-selected', x); t.setAttribute('aria-pressed', String(x)); t.style.opacity = x ? 0.4 : 1; });
  box.addEventListener('input', () => { try { gone = new Set(parseRanges(box.value, max)); } catch (e) { /* still typing */ } mark(); });
  pdfEditor(root, {
    id: 'delete-pages', suffix: '-edited', button: 'Delete pages and download', hint: 'Nothing is uploaded: the work happens on your device.',
    controls: [h('div', { class: 'mt-4' }, lab('Pages to delete (or click them below)', box)), grid],
    async onOpen(src) {
      gone = new Set(); max = src.pages; box.value = ''; grid.textContent = '';
      const me = ++turn;
      for (let i = 1; i <= max; i++) grid.append(h('button', { type: 'button', class: 'thumb', 'data-page': i, title: 'Page ' + i, 'aria-pressed': 'false', onclick: () => { gone.has(i) ? gone.delete(i) : gone.add(i); box.value = formatRanges([...gone]); mark(); } }, h('span', { class: 'thumb-img' }), h('span', { class: 'thumb-num', text: String(i) })));
      openPdfjs(src.data).then(async (pdf) => {
        for (let i = 1; i <= Math.min(max, 60) && me === turn; i++) grid.children[i - 1].firstChild.replaceChildren(await renderPage(pdf, i, 0.3));
        pdf.destroy();
      }).catch(() => {});
    },
    async apply(doc) {
      const list = parseRanges(box.value, max).sort((a, b) => b - a);
      if (!list.length) throw new Error('Choose at least one page to delete.');
      if (list.length >= max) throw new Error('A PDF needs at least one page, so you cannot delete all of them.');
      list.forEach((p) => doc.removePage(p - 1));
      return 'Deleted ' + list.length + ' page' + (list.length === 1 ? '' : 's') + ', ' + (max - list.length) + ' left.';
    },
  });
}

/* ------------------------------------------------------- signature resizer */

function signature(root) {
  const w = numIn(300, { min: 20, max: 3000 }), hh = numIn(100, { min: 20, max: 3000 }), kb = numIn(20, { min: 2 }), clean = select({}, [['y', 'Yes: white paper, dark ink'], ['', 'No: keep the photo as it is']]), type = select({}, [['jpg', 'JPG (most forms)'], ['png', 'PNG with see-through background']]);
  const r = runner(), out = h('div', { class: 'mt-4' });
  let file = null, img = null;
  const run = () => img && r.run(async () => {
    out.textContent = '';
    const W = Math.round(+w.value), H = Math.round(+hh.value), max = +kb.value * 1000, clear = type.value === 'png';
    if (!(W >= 20 && H >= 20 && W <= 3000 && H <= 3000)) throw new Error('Width and height must be between 20 and 3000 pixels.');
    if (!(max >= 2000)) throw new Error('Type at least 2 KB.');
    const k = Math.min(1, 1600 / Math.max(img.width, img.height)), a = document.createElement('canvas');
    a.width = Math.max(1, Math.round(img.width * k)); a.height = Math.max(1, Math.round(img.height * k));
    const x = a.getContext('2d', { willReadFrequently: true });
    x.fillStyle = '#fff'; x.fillRect(0, 0, a.width, a.height); x.drawImage(img, 0, 0, a.width, a.height);
    let box = [0, 0, a.width, a.height];
    if (clean.value || clear) {
      const d = x.getImageData(0, 0, a.width, a.height), p = d.data, L = new Float32Array(a.width * a.height), S = new Float64Array((a.width + 1) * (a.height + 1)), q = a.width + 1;
      for (let i = 0; i < L.length; i++) L[i] = p[i * 4] * 0.299 + p[i * 4 + 1] * 0.587 + p[i * 4 + 2] * 0.114;
      for (let y = 0; y < a.height; y++) { let s = 0; for (let i = 0; i < a.width; i++) { s += L[y * a.width + i]; S[(y + 1) * q + i + 1] = S[y * q + i + 1] + s; } }
      // compare every point with the paper around it, so shadows on the photo disappear
      const R = Math.max(12, Math.round(Math.max(a.width, a.height) / 16)); let l = a.width, t = a.height, rr = -1, b = -1;
      for (let y = 0; y < a.height; y++) for (let i = 0; i < a.width; i++) {
        const x0 = Math.max(0, i - R), x1 = Math.min(a.width, i + R + 1), y0 = Math.max(0, y - R), y1 = Math.min(a.height, y + R + 1), mean = (S[y1 * q + x1] - S[y0 * q + x1] - S[y1 * q + x0] + S[y0 * q + x0]) / ((x1 - x0) * (y1 - y0)), o = (y * a.width + i) * 4;
        const ink = Math.min(1, Math.max(0, (mean * 0.9 - L[y * a.width + i]) / (mean * 0.18 + 1)));
        if (ink > 0.5) { if (i < l) l = i; if (i > rr) rr = i; if (y < t) t = y; if (y > b) b = y; }
        if (clear) p[o + 3] = Math.round(255 * ink); else for (let c = 0; c < 3; c++) p[o + c] = Math.round(255 + (p[o + c] * 0.7 - 255) * ink);
      }
      if (rr < 0) throw new Error('No signature was found. Use a dark pen on plain paper, or set "Clean the paper" to No.');
      x.putImageData(d, 0, 0);
      const m = Math.round(Math.max(rr - l, b - t) * 0.04) + 2;
      l = Math.max(0, l - m); t = Math.max(0, t - m); box = [l, t, Math.min(a.width, rr + m) - l, Math.min(a.height, b + m) - t];
    }
    const c = document.createElement('canvas'); c.width = W; c.height = H;
    const g = c.getContext('2d'), z = Math.min(W / box[2], H / box[3]);
    if (!clear) { g.fillStyle = '#fff'; g.fillRect(0, 0, W, H); }
    g.imageSmoothingQuality = 'high'; g.drawImage(a, ...box, (W - box[2] * z) / 2, (H - box[3] * z) / 2, box[2] * z, box[3] * z);
    let blob = null;
    if (clear) blob = await toBlob(c, 'image/png'); else for (let v = 0.95; v > 0.1 && (!blob || blob.size > max); v -= 0.07) blob = await toBlob(c, 'image/jpeg', v);
    if (blob.size > max) throw new Error('This size does not fit in ' + kb.value + ' KB (it is ' + (blob.size / 1000).toFixed(1) + ' KB). Allow more KB or use fewer pixels' + (clear ? ', or choose JPG.' : '.'));
    const url = URL.createObjectURL(blob), n = baseName(file.name) + '-signature.' + type.value;
    out.append(h('div', { class: 'card' }, h('div', { style: 'background:repeating-conic-gradient(#e2e8f0 0 25%,#fff 0 50%) 0 0/16px 16px;padding:12px;overflow:auto' }, h('img', { src: url, alt: 'Your signature', width: W, height: H, style: 'max-width:100%;height:auto;border:1px solid #94a3b8' })), h('p', { class: 'hint mt-2', text: W + ' x ' + H + ' px, ' + (blob.size / 1000).toFixed(1) + ' KB' }), h('div', { class: 'mt-3' }, btn('Download', { onclick: () => download(n, blob) }))));
  });
  [w, hh, kb, clean, type].forEach((e) => e.addEventListener('change', run));
  root.append(drop('Drop a photo or scan of your signature, or click to choose', 'image/*', false, async (f) => {
    if (!f[0]) return;
    try { img = await createImageBitmap(f[0]); file = f[0]; run(); } catch (e) { r.run(async () => { throw new Error('This picture could not be opened. Try a JPG or PNG.'); }); }
  }), cols(lab('Width (px)', w), lab('Height (px)', hh), lab('Biggest file size (KB)', kb), lab('Clean the paper', clean), lab('Save as', type)),
  h('div', { class: 'mt-3 flex flex-wrap gap-2' }, [[140, 60, 20], [300, 80, 20], [300, 100, 50], [600, 200, 100]].map(([a, b, k]) => h('button', { type: 'button', class: 'chip', text: a + ' x ' + b + ', ' + k + ' KB', onclick: () => { w.value = a; hh.value = b; kb.value = k; run(); } }))), r.el, out);
}

/* ------------------------------------------------------------- HTML viewer */

function htmlViewer(root) {
  const sample = '<!doctype html>\n<style>\n  body { font-family: sans-serif; padding: 24px }\n  button { padding: 10px 16px }\n</style>\n<h1>Hello!</h1>\n<p>Edit this code and the page changes.</p>\n<button onclick="this.textContent = \'Clicked\'">Click me</button>';
  const code = h('textarea', { class: 'field mono', rows: 16, spellcheck: 'false', 'aria-label': 'HTML code', value: sample }), size = select({ 'aria-label': 'Screen size' }, [['100%', 'Full width'], ['768px', 'Tablet (768 px)'], ['375px', 'Phone (375 px)']]);
  // sandbox without allow-same-origin: the code runs, but cannot read this site's cookies or storage
  const frame = h('iframe', { sandbox: 'allow-scripts allow-forms allow-modals', title: 'Preview', referrerpolicy: 'no-referrer', style: 'width:100%;height:440px;border:1px solid #cbd5e1;border-radius:10px;background:#fff' });
  const show = () => { frame.srcdoc = code.value; };
  code.addEventListener('input', debounce(show, 400));
  size.addEventListener('change', () => { frame.style.width = size.value; });
  root.append(drop('Drop an .html file here or click to choose, or paste code below', '.html,.htm,text/html', false, async (f) => { if (f[0]) { code.value = await f[0].text(); show(); } }),
    h('div', { class: 'mt-4' }, code), h('div', { class: 'mt-3 flex flex-wrap items-center gap-2' }, btn('Run', { onclick: show }), ghost('Clear', { onclick: () => { code.value = ''; show(); code.focus(); } }), ghost('Copy', { onclick: () => copy(code.value) }), ghost('Download .html', { onclick: () => download('page.html', code.value, 'text/html') }), h('div', { style: 'min-width:170px' }, size)),
    h('div', { class: 'mt-4', style: 'overflow-x:auto' }, frame), h('p', { class: 'hint mt-2', text: 'The preview is closed off from this site. Pictures and styles only load if the code uses full https:// addresses.' }));
  show();
}

export const tools = {
  'pdf-to-excel': pdfToExcel,
  'delete-pdf-pages': deletePages,
  'signature-resizer': signature,
  'html-viewer': htmlViewer,
};
