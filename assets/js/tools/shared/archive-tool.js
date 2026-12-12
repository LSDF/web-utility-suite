/**
 * assets/js/tools/shared/archive-tool.js
 * One engine for the archive tools, all in the browser (nothing uploaded):
 *   reading:  libarchive.js (WebAssembly) - ZIP, RAR 4/5, 7Z, TAR, GZ, BZ2, XZ, ISO, CAB...
 *   writing:  the ZIP writer in shared/docx-writer.js (deflate via CompressionStream)
 *
 *   mountArchiveTool(root, { mode: 'convert' | 'extract' | 'create' | 'clean', from, accept })
 *   'clean' removes macOS junk (__MACOSX, .DS_Store, ._ files) and writes a tidy ZIP.
 */
import { h, btn, ghost, bytes, download, alertBox, toast } from '../../core/dom.js';
import { zip } from './docx-writer.js';

const VENDOR = '/assets/vendor/libarchive/';
let libPromise = null;
function loadLib() {
  if (!libPromise) {
    libPromise = import(VENDOR + 'libarchive.js').then((m) => {
      m.Archive.init({ workerUrl: VENDOR + 'worker-bundle.js' });
      return m;
    });
  }
  return libPromise;
}

const ALREADY_COMPRESSED = /\.(zip|rar|7z|gz|tgz|bz2|xz|zst|jpe?g|png|gif|webp|avif|heic|mp3|m4a|aac|ogg|opus|mp4|m4v|mov|mkv|webm|avi|docx|xlsx|pptx|odt|apk|jar|woff2?)$/i;
const MULTIPART = /\.(part0*[2-9]\d*\.rar|r\d\d|z\d\d|7z\.0*[2-9]\d*)$/i;
const MAX_MB = 1024;

/** Files macOS adds to ZIPs that only clutter them on Windows and Linux. */
const MAC_JUNK = /(^|\/)(__MACOSX\/|\.DS_Store$|\._[^/]*$|Icon\r$|\.Spotlight-V100\/|\.Trashes\/|\.fseventsd\/|\.TemporaryItems\/|\.AppleDouble\/|\.localized$)/;
export function isMacJunk(path) { return MAC_JUNK.test(path); }

function stripRoot(name) { return name.replace(/^\.\//, '').replace(/^\/+/, ''); }

/** Open any archive and return [{ path, file }] with every file extracted. */
export async function readArchive(file, password, onEncrypted) {
  const { Archive } = await loadLib();
  const archive = await Archive.open(file);
  let encrypted = null;
  try { encrypted = await archive.hasEncryptedData(); } catch (e) { encrypted = null; }
  if (encrypted && !password) { onEncrypted(); throw Object.assign(new Error('needs-password'), { needsPassword: true }); }
  if (password) await archive.usePassword(password);
  await archive.extractFiles();
  const list = await archive.getFilesArray();
  return list
    .filter((x) => x.file && typeof x.file.arrayBuffer === 'function')
    .map((x) => ({ path: stripRoot((x.path || '') + (x.file.name || 'file')), file: x.file }));
}

async function toZip(entries, onProgress) {
  const files = [];
  for (let i = 0; i < entries.length; i++) {
    const e = entries[i];
    files.push({ name: e.path, data: new Uint8Array(await e.file.arrayBuffer()), store: ALREADY_COMPRESSED.test(e.path), date: e.file.lastModified ? new Date(e.file.lastModified) : null });
    if (onProgress) onProgress((i + 1) / entries.length);
  }
  return zip(files);
}

function friendlyError(err) {
  const m = String((err && err.message) || err || '');
  if (/passphrase|password|encrypt|decrypt/i.test(m)) return 'This archive is password protected, or the password is wrong. Type the password and try again.';
  if (/Unrecognized archive format|not.*archive|Truncated|Damaged|Invalid|corrupt/i.test(m)) return 'This file could not be read as an archive. It may be damaged, incomplete (still downloading?) or not really an archive.';
  if (/memory|allocation|RangeError/i.test(m)) return 'Your device ran out of memory for a file this large. Try a smaller archive or a computer with more memory.';
  return 'Something went wrong: ' + m;
}

function dropzone(id, title, hint, accept, multiple, onFiles) {
  const input = h('input', { type: 'file', id, class: 'sr-only', accept: accept || null, multiple: !!multiple });
  const zone = h('label', { class: 'dropzone block cursor-pointer', for: id },
    h('p', { class: 'text-base font-semibold text-slate-900 dark:text-white', text: title }),
    h('p', { class: 'hint mt-1', text: hint }), input);
  ['dragenter', 'dragover'].forEach((ev) => zone.addEventListener(ev, (e) => { e.preventDefault(); zone.classList.add('is-dragging'); }));
  ['dragleave', 'drop'].forEach((ev) => zone.addEventListener(ev, (e) => { e.preventDefault(); zone.classList.remove('is-dragging'); }));
  zone.addEventListener('drop', (e) => onFiles(Array.from((e.dataTransfer && e.dataTransfer.files) || []), e.dataTransfer));
  input.addEventListener('change', () => { onFiles(Array.from(input.files || [])); input.value = ''; });
  return zone;
}

function fileTable(entries, opts) {
  const o = opts || {};
  const shown = entries.slice(0, 500);
  const table = h('table', { class: 'table' },
    h('thead', {}, h('tr', {}, h('th', { text: 'File' }), h('th', { text: 'Size', class: 'text-right' }), o.download ? h('th', { text: '' }) : null)),
    h('tbody', {}, shown.map((e) => h('tr', {},
      h('td', { class: 'mono break-all text-xs', text: e.path }),
      h('td', { class: 'whitespace-nowrap text-right text-xs', text: bytes(e.file.size) }),
      o.download ? h('td', { class: 'text-right' }, h('button', { type: 'button', class: 'text-xs font-semibold text-brand-600 hover:underline', text: 'Download', onclick: () => download(e.path.split('/').pop(), e.file) })) : null,
      o.remove ? h('td', { class: 'text-right' }, h('button', { type: 'button', class: 'text-xs font-semibold text-red-600 hover:underline', text: 'Remove', onclick: () => o.remove(e) })) : null))));
  return h('div', {},
    h('div', { class: 'max-h-96 overflow-auto rounded-lg border border-slate-200 dark:border-slate-800' }, table),
    entries.length > shown.length ? h('p', { class: 'hint mt-1', text: 'Showing the first 500 of ' + entries.length.toLocaleString() + ' files.' }) : null);
}

export function mountArchiveTool(root, cfg) {
  const mode = cfg.mode;
  const progressBar = h('span', {});
  const status = h('p', { class: 'hint mt-1' });
  const progress = h('div', { class: 'mt-4 hidden' }, h('div', { class: 'meter' }, progressBar), status);
  const result = h('div', { class: 'mt-4' });
  const setProgress = (f, text) => { progress.classList.remove('hidden'); progressBar.style.width = Math.round(f * 100) + '%'; if (text) status.textContent = text; };
  const doneProgress = () => setTimeout(() => progress.classList.add('hidden'), 500);

  /* ------------------------------------------------------------- create */
  if (mode === 'create') {
    let entries = [];
    const nameIn = h('input', { class: 'field', type: 'text', value: 'archive', 'aria-label': 'ZIP file name' });
    const list = h('div', { class: 'mt-4' });
    const summary = h('p', { class: 'text-sm text-slate-600 dark:text-slate-400' });
    const makeBtn = btn('Create ZIP', { disabled: true, onclick: make });
    const folderIn = h('input', { type: 'file', class: 'sr-only', id: 'zip-folder', webkitdirectory: true, multiple: true });
    folderIn.addEventListener('change', () => { add(Array.from(folderIn.files || []).map((f) => ({ path: f.webkitRelativePath || f.name, file: f }))); folderIn.value = ''; });

    function add(items) {
      const have = new Set(entries.map((e) => e.path));
      items.forEach((it) => {
        let p = it.path, n = 2;
        while (have.has(p)) p = it.path.replace(/(\.[^./]+)?$/, ' (' + (n++) + ')$1');
        have.add(p);
        entries.push({ path: p, file: it.file });
      });
      refresh();
    }
    function refresh() {
      list.textContent = '';
      result.textContent = '';
      makeBtn.disabled = entries.length === 0;
      const total = entries.reduce((s, e) => s + e.file.size, 0);
      summary.textContent = entries.length ? entries.length.toLocaleString() + ' file' + (entries.length === 1 ? '' : 's') + ', ' + bytes(total) : '';
      if (entries.length) list.append(fileTable(entries, { remove: (e) => { entries = entries.filter((x) => x !== e); refresh(); } }));
    }
    async function make() {
      if (!entries.length) return;
      makeBtn.disabled = true;
      result.textContent = '';
      try {
        const t0 = performance.now();
        const total = entries.reduce((s, e) => s + e.file.size, 0);
        const blob = await toZip(entries, (f) => setProgress(f * 0.95, 'Compressing...'));
        setProgress(1, 'Done');
        const name = (nameIn.value.trim() || 'archive').replace(/[\\/:*?"<>|]+/g, '-').replace(/\.zip$/i, '') + '.zip';
        download(name, blob);
        const saved = total ? Math.max(0, Math.round((1 - blob.size / total) * 100)) : 0;
        result.append(alertBox('success', name + ' is ready (' + bytes(blob.size) + (saved ? ', ' + saved + '% smaller than the files' : '') + ') in ' + ((performance.now() - t0) / 1000).toFixed(1) + ' s. Your download has started.'),
          h('div', { class: 'mt-3' }, btn('Download ' + name + ' again', { onclick: () => download(name, blob) })));
      } catch (err) {
        result.append(alertBox('error', friendlyError(err)));
      } finally {
        makeBtn.disabled = entries.length === 0;
        doneProgress();
      }
    }

    root.append(
      dropzone('zip-files', 'Drop files here or click to choose', 'Add as many files as you like, in several goes. Nothing is uploaded.', null, true, (files) => add(files.map((f) => ({ path: f.name, file: f })))),
      h('div', { class: 'mt-3 flex flex-wrap items-center gap-2' },
        h('label', { class: 'btn btn-ghost btn-sm cursor-pointer', for: 'zip-folder', text: 'Add a whole folder' }), folderIn,
        ghost('Clear all', { class: 'btn btn-ghost btn-sm', onclick: () => { entries = []; refresh(); } }), summary),
      list,
      h('div', { class: 'mt-4 grid gap-3 sm:grid-cols-[1fr_auto] sm:items-end sm:max-w-lg' },
        h('div', {}, h('span', { class: 'label', text: 'ZIP file name' }), nameIn), makeBtn),
      progress, result,
      h('div', { class: 'mt-4' }, alertBox('info', 'Private by design: files are zipped inside this browser tab and never uploaded. Photos, videos and files that are already compressed are stored as they are, so they zip quickly.')));
    return () => {};
  }

  /* ------------------------------------------------- convert and extract */
  let current = null; // { file, entries }
  const pw = h('input', { class: 'field', type: 'password', placeholder: 'Archive password', autocomplete: 'off' });
  const pwBox = h('div', { class: 'mt-3 hidden sm:max-w-sm' }, h('span', { class: 'label', text: 'This archive is password protected' }), h('div', { class: 'flex gap-2' }, pw, btn('Open', { onclick: () => current && open(current.file) })));
  pw.addEventListener('keydown', (e) => { if (e.key === 'Enter' && current) open(current.file); });

  async function open(file) {
    result.textContent = '';
    if (file.size > MAX_MB * 1024 * 1024) { result.append(alertBox('error', 'That file is ' + bytes(file.size) + '. The limit here is 1 GB.')); return; }
    if (MULTIPART.test(file.name)) {
      result.append(alertBox('error', 'This looks like a later part of a split archive (' + file.name + '). Split archives cannot be opened in the browser: open the first part in WinRAR or 7-Zip on a computer.'));
      return;
    }
    current = { file, entries: null };
    const t0 = performance.now();
    try {
      setProgress(0.2, 'Opening ' + file.name + '...');
      const entries = await readArchive(file, pw.value, () => { pwBox.classList.remove('hidden'); pw.focus(); });
      pwBox.classList.add('hidden');
      current.entries = entries;
      if (!entries.length) { result.append(alertBox('error', 'No files could be read from ' + file.name + '. It may be empty, damaged, still downloading, or not really an archive.')); return; }
      const total = entries.reduce((s, e) => s + e.file.size, 0);
      const base = file.name.replace(/\.(tar\.(gz|bz2|xz)|tgz|tbz2?|txz|zip|rar|7z|gz|bz2|xz|tar|iso|cab)$/i, '') || 'archive';

      if (mode === 'clean') {
        const junk = entries.filter((e) => isMacJunk(e.path));
        const keep = entries.filter((e) => !isMacJunk(e.path));
        if (!keep.length) { result.append(alertBox('error', 'Every file in this archive is macOS system clutter, so there is nothing left to keep.')); return; }
        setProgress(0.5, 'Writing the clean ZIP...');
        const blob = await toZip(keep, (f) => setProgress(0.5 + f * 0.48, 'Writing the clean ZIP...'));
        setProgress(1, 'Done');
        const name = base + (junk.length ? '-clean' : '') + '.zip';
        download(name, blob);
        result.append(
          alertBox(junk.length ? 'success' : 'info', junk.length
            ? 'Removed ' + junk.length.toLocaleString() + ' macOS file' + (junk.length === 1 ? '' : 's') + ' (' + bytes(junk.reduce((s2, e) => s2 + e.file.size, 0)) + ') and kept ' + keep.length.toLocaleString() + '. ' + name + ' is downloading.'
            : 'This archive had no macOS clutter, so nothing was removed. A fresh copy (' + name + ') is downloading anyway.'),
          h('div', { class: 'mt-3 flex flex-wrap gap-2' }, btn('Download ' + name + ' again', { onclick: () => download(name, blob) }), ghost('Clean another file', { onclick: reset })),
          junk.length ? h('details', { class: 'mt-4' }, h('summary', { class: 'cursor-pointer text-sm font-semibold', text: 'See what was removed' }), h('div', { class: 'mt-2' }, fileTable(junk))) : null);
      } else if (mode === 'convert') {
        setProgress(0.5, 'Writing the ZIP...');
        const blob = await toZip(entries, (f) => setProgress(0.5 + f * 0.48, 'Writing the ZIP...'));
        setProgress(1, 'Done');
        const name = base + '.zip';
        download(name, blob);
        result.append(
          alertBox('success', file.name + ' → ' + name + ': ' + entries.length.toLocaleString() + ' file' + (entries.length === 1 ? '' : 's') + ', ' + bytes(total) + ' unpacked, ZIP is ' + bytes(blob.size) + '. Done in ' + ((performance.now() - t0) / 1000).toFixed(1) + ' s; your download has started.'),
          h('div', { class: 'mt-3 flex flex-wrap gap-2' }, btn('Download ' + name + ' again', { onclick: () => download(name, blob) }), ghost('Convert another file', { onclick: reset })),
          h('details', { class: 'mt-4' }, h('summary', { class: 'cursor-pointer text-sm font-semibold', text: 'See the files inside' }), h('div', { class: 'mt-2' }, fileTable(entries, { download: true }))));
      } else {
        setProgress(1, 'Done');
        let zipped = null;
        result.append(
          alertBox('success', file.name + ': ' + entries.length.toLocaleString() + ' file' + (entries.length === 1 ? '' : 's') + ', ' + bytes(total) + ' in total. Download any file below, or all of them as one ZIP.'),
          h('div', { class: 'mt-3 flex flex-wrap gap-2' },
            btn('Download all as ZIP', { onclick: async (ev) => {
              const b = ev.currentTarget; b.disabled = true;
              try {
                zipped = zipped || await toZip(entries, (f) => setProgress(f, 'Zipping...'));
                download(base + '.zip', zipped);
              } catch (e) { toast(friendlyError(e), 'error'); } finally { b.disabled = false; doneProgress(); }
            } }),
            ghost('Open another file', { onclick: reset })),
          h('div', { class: 'mt-4' }, fileTable(entries, { download: true })));
      }
    } catch (err) {
      if (err && err.needsPassword) {
        result.append(alertBox('info', 'Type the password above to open this archive. It is used only in your browser.'));
      } else {
        if (/passphrase|password|encrypt/i.test(String(err && err.message))) { pwBox.classList.remove('hidden'); pw.focus(); }
        result.append(alertBox('error', friendlyError(err)));
      }
    } finally {
      doneProgress();
    }
  }

  function reset() { current = null; result.textContent = ''; pw.value = ''; pwBox.classList.add('hidden'); }

  root.append(
    dropzone('arc-file', cfg.dropTitle, cfg.dropHint || 'Up to 1 GB. Opened on your device: the file is never uploaded.', cfg.accept, false, (files) => { if (files[0]) { pw.value = ''; pwBox.classList.add('hidden'); open(files[0]); } }),
    pwBox, progress, result,
    h('div', { class: 'mt-4' }, alertBox('info', cfg.note || 'Private by design: the archive is opened inside this browser tab and never uploaded.')));
  loadLib().catch(() => {});
  return () => {};
}
