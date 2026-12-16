/** CSV to JSON and JSON to CSV, with quoted fields handled properly. */
import { textTool } from './shared/text-tool.js';
function parseCSV(text, delim) {
  const rows = []; let row = [], field = '', q = false;
  for (let i = 0; i < text.length; i++) {
    const c = text[i];
    if (q) { if (c === '"') { if (text[i + 1] === '"') { field += '"'; i++; } else q = false; } else field += c; continue; }
    if (c === '"') q = true;
    else if (c === delim) { row.push(field); field = ''; }
    else if (c === '\n' || c === '\r') { if (c === '\r' && text[i + 1] === '\n') i++; row.push(field); rows.push(row); row = []; field = ''; }
    else field += c;
  }
  if (field !== '' || row.length) { row.push(field); rows.push(row); }
  return rows.filter((r) => r.some((x) => x !== ''));
}
const cell = (v, d) => { const s = v === null || v === undefined ? '' : typeof v === 'object' ? JSON.stringify(v) : String(v); return /["\n\r]/.test(s) || s.includes(d) ? '"' + s.replace(/"/g, '""') + '"' : s; };
export const mount = textTool({
  inputLabel: 'Paste CSV or JSON', placeholder: 'name,email,city\nSara,sara@example.com,Dubai', sample: 'name,email,city\nSara Ahmed,sara@example.com,Dubai\n"Khan, Ali",ali@example.com,Sharjah',
  options: [
    { id: 'dir', label: 'Direction', choices: [['auto', 'Detect automatically'], ['c2j', 'CSV to JSON'], ['j2c', 'JSON to CSV']] },
    { id: 'delim', label: 'Delimiter', choices: [[',', 'Comma ,'], [';', 'Semicolon ;'], ['\t', 'Tab']] },
  ],
  transform(text, o) {
    const t = text.trim();
    const dir = o.dir === 'auto' ? (/^[\[{]/.test(t) ? 'j2c' : 'c2j') : o.dir;
    if (dir === 'c2j') {
      const rows = parseCSV(t, o.delim);
      if (rows.length < 1) throw new Error('No rows found.');
      const head = rows[0].map((x, i) => x.trim() || 'column' + (i + 1));
      const out = rows.slice(1).map((r) => Object.fromEntries(head.map((k, i) => [k, r[i] !== undefined ? r[i] : ''])));
      return { text: JSON.stringify(out, null, 2), stats: [['Rows', out.length], ['Columns', head.length]] };
    }
    let data;
    try { data = JSON.parse(t); } catch (e) { throw new Error('That is not valid JSON: ' + e.message); }
    if (!Array.isArray(data)) data = [data];
    const keys = [...new Set(data.flatMap((r) => (r && typeof r === 'object' ? Object.keys(r) : ['value'])))];
    const lines = [keys.map((k) => cell(k, o.delim)).join(o.delim)].concat(data.map((r) => keys.map((k) => cell(r && typeof r === 'object' ? r[k] : r, o.delim)).join(o.delim)));
    return { text: lines.join('\n'), stats: [['Rows', data.length], ['Columns', keys.length]] };
  },
  outputLabel: 'Result', downloadName: 'converted.txt',
});
