/**
 * assets/js/tools/bulk-file-renamer.js
 * Rename many files at once with a pattern, find & replace, numbering,
 * case change and prefix/suffix, then download them as one ZIP.
 * Like PowerRename on Windows, in the browser. Files never leave the device.
 */
import { h, btn, ghost, field, download, alertBox, toast, bytes } from '../core/dom.js';
import { zip } from './shared/docx-writer.js';

const splitExt = (n) => { const i = n.lastIndexOf('.'); return i > 0 ? [n.slice(0, i), n.slice(i)] : [n, '']; };
const clean = (s) => s.replace(/[\\/:*?"<>|\u0000-\u001f]+/g, '-').replace(/^\.+/, '').trim();

export function rename(files, o) {
  const used = new Map();
  return files.map((f, i) => {
    let [base, ext] = splitExt(f.name);
    if (o.find) {
      try {
        const re = o.regex ? new RegExp(o.find, o.matchCase ? 'g' : 'gi') : new RegExp(o.find.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), o.matchCase ? 'g' : 'gi');
        base = base.replace(re, o.replace || '');
      } catch (e) { /* bad regex: leave unchanged, error shown in the UI */ }
    }
    const num = String(o.start + i * o.step).padStart(o.pad, '0');
    const d = new Date(f.lastModified || Date.now());
    const date = d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0');
    if (o.pattern) base = o.pattern.replace(/\{name\}/gi, base).replace(/\{n\}/gi, num).replace(/\{date\}/gi, date).replace(/\{ext\}/gi, ext.slice(1));
    base = (o.prefix || '') + base + (o.suffix || '');
    if (o.spaces === 'dash') base = base.replace(/\s+/g, '-');
    if (o.spaces === 'under') base = base.replace(/\s+/g, '_');
    if (o.case === 'lower') base = base.toLowerCase();
    if (o.case === 'upper') base = base.toUpperCase();
    if (o.case === 'title') base = base.toLowerCase().replace(/(^|[\s_-])(\p{L})/gu, (m, a, b) => a + b.toUpperCase());
    if (o.extCase === 'lower') ext = ext.toLowerCase();
    if (o.extCase === 'upper') ext = ext.toUpperCase();
    let name = (clean(base) || 'file') + ext;
    const key = name.toLowerCase();
    if (used.has(key)) { const c = used.get(key) + 1; used.set(key, c); name = (clean(base) || 'file') + ' (' + c + ')' + ext; } else used.set(key, 1);
    return name;
  });
}

export function mount(root) {
  let files = [];
  const o = { pattern: '', find: '', replace: '', regex: false, matchCase: false, prefix: '', suffix: '', start: 1, step: 1, pad: 2, case: 'keep', extCase: 'keep', spaces: 'keep' };
  const table = h('div', { class: 'mt-4' });
  const result = h('div', { class: 'mt-3' });
  const err = h('p', { class: 'hint text-red-600' });
  const controls = h('div', { class: 'hidden mt-4 grid gap-3 sm:grid-cols-2' });

  const inp = (key, attrs) => { const el = field(Object.assign({ value: o[key] }, attrs)); el.addEventListener('input', () => { o[key] = attrs.type === 'number' ? (parseInt(el.value, 10) || 0) : el.value; draw(); }); return el; };
  const sel = (key, opts, label) => { const el = h('select', { class: 'field', 'aria-label': label }, opts.map(([v, t]) => h('option', { value: v, text: t }))); el.value = o[key]; el.addEventListener('change', () => { o[key] = el.value; draw(); }); return el; };
  const chk = (key, label) => { const c = h('input', { type: 'checkbox', class: 'rounded border-slate-300 text-brand-600' }); c.addEventListener('change', () => { o[key] = c.checked; draw(); }); return h('label', { class: 'flex items-center gap-2 text-sm' }, c, label); };
  const lab = (t, el, hint) => h('div', {}, h('span', { class: 'label', text: t }), el, hint ? h('p', { class: 'hint mt-1', text: hint }) : null);

  controls.append(
    lab('New name pattern (optional)', inp('pattern', { placeholder: 'e.g. Holiday-{n} or {date}-{name}' }), 'Use {name} for the old name, {n} for a number, {date} for the file date.'),
    h('div', { class: 'grid grid-cols-2 gap-2' }, lab('Find', inp('find', { placeholder: 'Text to find' })), lab('Replace with', inp('replace', { placeholder: 'Leave empty to remove' }))),
    h('div', { class: 'flex flex-wrap gap-4' }, chk('regex', 'Use regular expression'), chk('matchCase', 'Match case')),
    h('div', { class: 'grid grid-cols-2 gap-2' }, lab('Add before', inp('prefix', { placeholder: 'Prefix' })), lab('Add after', inp('suffix', { placeholder: 'Suffix' }))),
    h('div', { class: 'grid grid-cols-3 gap-2' }, lab('Start at', inp('start', { type: 'number', min: 0 })), lab('Step', inp('step', { type: 'number', min: 1 })), lab('Digits', inp('pad', { type: 'number', min: 1, max: 8 }))),
    h('div', { class: 'grid grid-cols-3 gap-2' },
      lab('Name case', sel('case', [['keep', 'Keep'], ['lower', 'lowercase'], ['upper', 'UPPERCASE'], ['title', 'Title Case']], 'Name case')),
      lab('Spaces', sel('spaces', [['keep', 'Keep'], ['dash', 'Use -'], ['under', 'Use _']], 'Spaces')),
      lab('Extension', sel('extCase', [['keep', 'Keep'], ['lower', '.jpg'], ['upper', '.JPG']], 'Extension case'))),
    err);

  const sortSel = h('select', { class: 'field', 'aria-label': 'Order', style: { width: 'auto' } },
    h('option', { value: 'added', text: 'Order: as added' }), h('option', { value: 'name', text: 'Order: by name' }), h('option', { value: 'date', text: 'Order: by date' }), h('option', { value: 'size', text: 'Order: by size' }));
  sortSel.addEventListener('change', () => {
    const v = sortSel.value;
    if (v === 'name') files.sort((a, b) => a.name.localeCompare(b.name, undefined, { numeric: true }));
    if (v === 'date') files.sort((a, b) => a.lastModified - b.lastModified);
    if (v === 'size') files.sort((a, b) => a.size - b.size);
    draw();
  });
  const actions = h('div', { class: 'hidden mt-4 flex flex-wrap items-center gap-2' },
    btn('Download renamed files (ZIP)', { onclick: build }), sortSel,
    ghost('Add more files', { onclick: () => input.click() }), ghost('Clear', { onclick: () => { files = []; draw(); } }));

  function draw() {
    err.textContent = '';
    if (o.find && o.regex) { try { new RegExp(o.find); } catch (e) { err.textContent = 'That regular expression is not valid: ' + e.message; } }
    [controls, actions].forEach((el) => el.classList.toggle('hidden', !files.length));
    table.textContent = '';
    if (!files.length) return;
    const names = rename(files, o);
    const changed = names.filter((n, i) => n !== files[i].name).length;
    table.append(h('p', { class: 'text-sm font-semibold mb-2', text: files.length + ' files · ' + changed + ' will be renamed' }),
      h('div', { class: 'rename-table' }, h('div', { class: 'rename-head' }, h('span', { text: 'Current name' }), h('span', { text: 'New name' })),
        files.slice(0, 300).map((f, i) => h('div', { class: 'rename-row' + (names[i] !== f.name ? ' is-changed' : '') }, h('span', { class: 'truncate', title: f.name, text: f.name }), h('span', { class: 'truncate', title: names[i], text: names[i] })))),
      files.length > 300 ? h('p', { class: 'hint mt-2', text: 'Showing the first 300. All ' + files.length + ' files will be renamed.' }) : null);
  }

  async function build() {
    const total = files.reduce((s, f) => s + f.size, 0);
    if (total > 1.5 * 1024 ** 3) { toast('That is more than 1.5 GB: please rename in smaller batches', 'error'); return; }
    result.textContent = ''; result.append(alertBox('info', 'Building the ZIP…'));
    try {
      const names = rename(files, o);
      const blob = await zip(await Promise.all(files.map(async (f, i) => ({ name: names[i], data: new Uint8Array(await f.arrayBuffer()), store: /\.(jpe?g|png|gif|webp|heic|mp[34]|mov|m4a|zip|rar|7z|gz|pdf|docx|xlsx|pptx)$/i.test(f.name), date: new Date(f.lastModified) }))));
      download('renamed-files.zip', blob);
      result.textContent = ''; result.append(alertBox('success', files.length + ' files renamed and saved as renamed-files.zip (' + bytes(blob.size) + '). Unzip it to get your files with the new names.'));
    } catch (e) { result.textContent = ''; result.append(alertBox('error', 'Could not build the ZIP: ' + e.message)); }
  }

  const input = h('input', { type: 'file', id: 'rename-files', class: 'sr-only', multiple: true });
  const add = (list) => { const a = Array.from(list || []); if (!a.length) return; if (files.length + a.length > 5000) { toast('Up to 5,000 files at a time', 'error'); return; } files.push(...a); draw(); };
  input.addEventListener('change', () => { add(input.files); input.value = ''; });
  const zone = h('label', { class: 'dropzone block cursor-pointer', for: 'rename-files' },
    h('p', { class: 'text-base font-semibold text-slate-900 dark:text-white', text: 'Drop the files to rename here, or click to choose' }),
    h('p', { class: 'hint mt-1', text: 'Photos, documents, anything. Preview every new name before you download. Nothing is uploaded.' }), input);
  ['dragenter', 'dragover'].forEach((ev) => zone.addEventListener(ev, (e) => { e.preventDefault(); zone.classList.add('is-dragging'); }));
  ['dragleave', 'drop'].forEach((ev) => zone.addEventListener(ev, (e) => { e.preventDefault(); zone.classList.remove('is-dragging'); }));
  zone.addEventListener('drop', (e) => add(e.dataTransfer && e.dataTransfer.files));

  root.append(zone, controls, actions, table, result,
    h('p', { class: 'hint mt-3', text: 'Browsers cannot rename files on your disk directly, so you get a ZIP with the renamed copies. Your originals stay untouched.' }));
  return () => {};
}
