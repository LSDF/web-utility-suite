/** assets/js/tools/shared/ui.js - small helpers used by the tool packs (pack-*.js). */
import { h, field, select, alertBox, bytes, download } from '../../core/dom.js';
import { dropzone } from './pdf-common.js';

let n = 0;
/** Label + control. */
export function lab(text, node, hint) {
  if (!node.id) node.id = 'u-' + (++n);
  return h('div', {}, h('label', { class: 'label', for: node.id, text }), node, hint ? h('p', { class: 'hint mt-1', text: hint }) : null);
}
export const numIn = (value, attrs) => field(Object.assign({ type: 'number', step: 'any', value }, attrs));
export const range = (value, min, max, step) => h('input', { type: 'range', min, max, step: step || 1, value, class: 'field' });
export const cols = (...c) => h('div', { class: 'mt-4 grid gap-4 sm:grid-cols-2 lg:grid-cols-3' }, c);
export const drop = (title, accept, multiple, onFiles, hint) => dropzone('u-file-' + (++n), title, hint || 'Nothing is uploaded: the work happens on your device.', accept, multiple, onFiles);
export { h, field, select, alertBox, bytes, download };

/** A message area that runs a job and shows its error or success text. */
export function runner() {
  const el = h('div', { class: 'mt-4', role: 'status' });
  return {
    el,
    clear() { el.textContent = ''; },
    async run(job) {
      el.replaceChildren(h('p', { class: 'flex items-center gap-2 text-sm' }, h('span', { class: 'spinner' }), 'Working...'));
      await new Promise((r) => setTimeout(r, 20));
      try { const t = await job(); el.replaceChildren(...(t ? [alertBox('success', t)] : [])); } catch (e) { el.replaceChildren(alertBox('error', e.message || 'Something went wrong with this file.')); }
    },
  };
}

/** Put an "open a file" box above a paste-text tool; the file fills its first text box. */
export const withFile = (mount, accept, title) => (root) => {
  const inner = h('div', { class: 'mt-4' });
  root.append(drop(title || 'Drop a file here or click to choose, or paste the text below', accept, false, async (f) => {
    if (!f[0]) return;
    const box = inner.querySelector('textarea:not([readonly])');
    box.value = decode(new Uint8Array(await f[0].arrayBuffer()));
    box.dispatchEvent(new Event('input', { bubbles: true }));
  }), inner);
  return mount(inner);
};

/** Bytes -> text: UTF-8 or UTF-16 with a mark, else Windows-1252 for old files. */
export function decode(b) {
  if (b[0] === 0xFF && b[1] === 0xFE) return new TextDecoder('utf-16le').decode(b);
  if (b[0] === 0xFE && b[1] === 0xFF) return new TextDecoder('utf-16be').decode(b);
  try { return new TextDecoder('utf-8', { fatal: true }).decode(b); } catch (e) { return new TextDecoder('windows-1252').decode(b); }
}

/** CSV text -> rows. Understands quotes; finds the separator by itself. */
export function parseCsv(text, sep) {
  text = text.replace(/^\ufeff/, '');
  const first = text.split('\n')[0];
  const s = sep || [',', ';', '\t', '|'].map((c) => [c, first.split(c).length]).sort((a, b) => b[1] - a[1])[0][0];
  const rows = []; let row = [], cell = '', q = false;
  for (let i = 0; i < text.length; i++) {
    const c = text[i];
    if (q) { if (c === '"') { if (text[i + 1] === '"') { cell += '"'; i++; } else q = false; } else cell += c; }
    else if (c === '"' && cell === '') q = true;
    else if (c === s) { row.push(cell); cell = ''; }
    else if (c === '\n') { row.push(cell.replace(/\r$/, '')); rows.push(row); row = []; cell = ''; }
    else cell += c;
  }
  if (q) throw new Error('A quote (") is opened but never closed, so the table cannot be read.');
  if (cell !== '' || row.length) { row.push(cell.replace(/\r$/, '')); rows.push(row); }
  return rows.filter((r) => r.some((c) => c.trim() !== ''));
}
export const toCsv = (rows) => rows.map((r) => r.map((c) => { const s = String(c === undefined || c === null ? '' : c); return /[",\n\r]/.test(s) ? '"' + s.replace(/"/g, '""') + '"' : s; }).join(',')).join('\r\n');
