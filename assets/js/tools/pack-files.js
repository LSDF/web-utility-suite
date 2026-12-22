/** pack-files.js - file, contact and list utilities. slug -> mount(root). */
import { h, lab, select, field, numIn, cols, drop, runner, download, bytes, alertBox, parseCsv, toCsv, decode } from './shared/ui.js';
import { script, loadPdfLib, baseName } from './shared/pdf-common.js';
import { zip } from './shared/docx-writer.js';
import { formTool } from './shared/form-tool.js';
import { btn, ghost, copy } from '../core/dom.js';

const buf = async (f) => new Uint8Array(await f.arrayBuffer());
const enc = (s) => new TextEncoder().encode(s);
const safe = (s, i) => s.replace(/[^\p{L}\p{N}._-]+/gu, '-').replace(/^-+|-+$/g, '').slice(0, 60) || 'item-' + i;
const go = (b) => h('div', { class: 'mt-4 flex flex-wrap gap-2' }, b);

/** [name, ending, first bytes in hex (?? = any), offset] */
const SIG = [['PDF document', 'pdf', '255044462d'], ['JPG image', 'jpg', 'ffd8ff'], ['PNG image', 'png', '89504e470d0a1a0a'], ['GIF image', 'gif', '47494638'],
  ['WebP image', 'webp', '52494646????????57454250'], ['WAV audio', 'wav', '52494646????????57415645'], ['AVI video', 'avi', '52494646????????41564920'],
  ['HEIC photo (iPhone)', 'heic', '66747970686569', 4], ['HEIF photo', 'heif', '667479706d696631', 4], ['AVIF image', 'avif', '6674797061766966', 4], ['QuickTime video', 'mov', '667479707174', 4],
  ['M4A audio', 'm4a', '667479704d3441', 4], ['MP4 video', 'mp4', '66747970', 4], ['TIFF image', 'tif', '49492a00'], ['TIFF image', 'tif', '4d4d002a'], ['BMP image', 'bmp', '424d????????00000000'],
  ['Icon', 'ico', '00000100'], ['Photoshop file', 'psd', '38425053'], ['RAR archive', 'rar', '526172211a07'], ['7-Zip archive', '7z', '377abcaf271c'], ['GZIP archive', 'gz', '1f8b'],
  ['BZIP2 archive', 'bz2', '425a68'], ['XZ archive', 'xz', 'fd377a585a00'], ['TAR archive', 'tar', '7573746172', 257], ['MP3 audio', 'mp3', '494433'], ['MP3 audio', 'mp3', 'fffb'], ['MP3 audio', 'mp3', 'fff3'],
  ['FLAC audio', 'flac', '664c6143'], ['OGG audio', 'ogg', '4f676753'], ['MKV or WebM video', 'mkv', '1a45dfa3'], ['Windows program', 'exe', '4d5a'], ['Linux program', 'elf', '7f454c46'],
  ['SQLite database', 'sqlite', '53514c69746520666f726d6174203300'], ['Old Office file (DOC, XLS or PPT)', 'doc', 'd0cf11e0a1b11ae1'], ['RTF document', 'rtf', '7b5c727466'], ['WOFF2 font', 'woff2', '774f4632'],
  ['WOFF font', 'woff', '774f4646'], ['TrueType font', 'ttf', '0001000000'], ['OpenType font', 'otf', '4f54544f'], ['Outlook data file', 'pst', '2142444e'], ['PostScript', 'ps', '25215053']];
const ZIPS = [['word/', 'Word document', 'docx'], ['xl/', 'Excel workbook', 'xlsx'], ['ppt/', 'PowerPoint file', 'pptx'], ['mimetypeapplication/epub', 'E-book', 'epub'],
  ['mimetypeapplication/vnd.oasis.opendocument.text', 'OpenDocument text', 'odt'], ['mimetypeapplication/vnd.oasis.opendocument.spreadsheet', 'OpenDocument sheet', 'ods'], ['AndroidManifest.xml', 'Android app', 'apk'], ['META-INF/MANIFEST.MF', 'Java archive', 'jar']];
const FAMILY = [['jpg', 'jpeg', 'jfif'], ['tif', 'tiff'], ['doc', 'xls', 'ppt', 'msi', 'msg'], ['mkv', 'webm'], ['heic', 'heif'], ['mp4', 'm4v', 'm4a', 'mov', '3gp'], ['zip', 'cbz', 'xpi', 'kmz'], ['exe', 'dll', 'sys'], ['ogg', 'opus', 'oga'], ['gz', 'tgz'], ['html', 'htm'], ['ps', 'eps', 'ai'], ['sqlite', 'db'], ['pdf', 'ai']];

/** Work out what a file is from its bytes: [name, ending] or null. */
export function sniff(b) {
  const at = (hex, o = 0) => { for (let i = 0; i < hex.length; i += 2) if (hex.substr(i, 2) !== '??' && b[o + i / 2] !== parseInt(hex.substr(i, 2), 16)) return false; return true; };
  if (at('504b0304') || at('504b0506')) {
    const s = new TextDecoder('latin1').decode(b);
    const z = ZIPS.find(([k]) => s.includes(k));
    return z ? [z[1], z[2]] : ['ZIP archive', 'zip'];
  }
  const hit = SIG.find((s) => at(s[2], s[3]));
  if (hit) return [hit[0], hit[1]];
  const head = b.subarray(0, 4000);
  if (!head.length || head.includes(0)) return null;
  const t = decode(head).trim();
  if (/[\u0001-\u0008\u000e-\u001a]/.test(t)) return null;
  if (/^<svg|^<\?xml[\s\S]*<svg/i.test(t)) return ['SVG image', 'svg'];
  if (/^<\?xml/i.test(t)) return ['XML text', 'xml'];
  if (/^<!doctype html|^<html/i.test(t)) return ['Web page', 'html'];
  if (/^BEGIN:VCARD/i.test(t)) return ['Contacts', 'vcf'];
  if (/^BEGIN:VCALENDAR/i.test(t)) return ['Calendar', 'ics'];
  if (/^[[{]/.test(t)) return ['JSON or similar text', 'json'];
  return ['Plain text', 'txt'];
}

/** vCard text -> contacts. Understands folded lines and quoted-printable (old Android phones). */
export function parseVcf(text) {
  const raw = text.replace(/\r/g, '').split('\n'), lines = [];
  raw.forEach((l) => {
    const p = lines[lines.length - 1];
    if (p !== undefined && /QUOTED-PRINTABLE/i.test(p) && p.endsWith('=')) lines[lines.length - 1] = p.slice(0, -1) + l;
    else if (/^[ \t]/.test(l) && lines.length) lines[lines.length - 1] += l.slice(1);
    else lines.push(l);
  });
  const un = (s) => s.replace(/\\n/gi, '\n').replace(/\\([,;\\:])/g, '$1').trim();
  const out = [];
  let c = null;
  lines.forEach((l) => {
    if (/^BEGIN:VCARD/i.test(l)) { c = { name: '', first: '', last: '', phones: [], emails: [], org: '', title: '', note: '' }; return; }
    if (!c) return;
    if (/^END:VCARD/i.test(l)) { if (!c.name) c.name = (c.first + ' ' + c.last).trim(); out.push(c); c = null; return; }
    const i = l.indexOf(':');
    if (i < 0) return;
    const key = l.slice(0, i), k = key.split(';')[0].replace(/^.*\./, '').toUpperCase();
    let v = l.slice(i + 1);
    if (/QUOTED-PRINTABLE/i.test(key)) v = decode(Uint8Array.from((v.match(/=[0-9A-F]{2}|[\s\S]/gi) || []).flatMap((x) => (x.length === 3 ? [parseInt(x.slice(1), 16)] : [...enc(x)]))));
    if (k === 'N') { const p = v.split(/(?<!\\);/); c.last = un(p[0] || ''); c.first = un([p[1], p[2]].filter(Boolean).join(' ')); }
    else if (k === 'FN') c.name = un(v);
    else if (k === 'TEL') c.phones.push(un(v.replace(/^tel:/i, '')));
    else if (k === 'EMAIL') c.emails.push(un(v));
    else if (k === 'ORG') c.org = un(v.replace(/(?<!\\);/g, ' '));
    else if (k === 'TITLE') c.title = un(v);
    else if (k === 'NOTE') c.note = un(v);
  });
  return out;
}

/** Many codes at once: a list in, a ZIP of PNG pictures out. */
function codeList(root, cfg) {
  const t = h('textarea', { class: 'field mono', rows: 8 }), r = runner(), prev = h('div', { class: 'mt-4 flex flex-wrap gap-3' });
  t.value = cfg.sample;
  const parse = () => t.value.replace(/\r/g, '').split('\n').filter((l) => l.trim()).map((l, i) => {
    const p = parseCsv(l, l.includes('\t') ? '\t' : ',')[0] || [''];
    return { data: p[0].trim(), name: safe((p[1] || p[0]).trim(), i + 1), label: (p[1] || '').trim() };
  }).filter((x) => x.data);
  const job = (all) => r.run(async () => {
    await script(cfg.lib);
    const list = parse(), used = new Set(), files = [], bad = [];
    if (!list.length) throw new Error('Add at least one line.');
    if (list.length > 1000) throw new Error('Up to 1,000 codes at a time, please.');
    prev.textContent = '';
    for (const it of all ? list : list.slice(0, 4)) {
      let c;
      try { c = await cfg.draw(it); } catch (e) { bad.push(it.data); continue; }
      if (prev.childElementCount < 4) prev.append(h('img', { src: c.toDataURL(), alt: it.data, class: 'rounded border', style: { maxWidth: '160px' } }));
      if (!all) continue;
      let n = it.name, k = 2;
      while (used.has(n.toLowerCase())) n = it.name + '-' + k++;
      used.add(n.toLowerCase());
      files.push({ name: n + '.png', data: await buf(await new Promise((q) => c.toBlob(q))) });
    }
    if (bad.length && (!all || !files.length)) throw new Error('These cannot be made into this kind of code: ' + bad.slice(0, 5).join(', '));
    if (!all) return '';
    download(cfg.zip, await zip(files));
    return files.length + ' images saved in one ZIP.' + (bad.length ? ' Left out: ' + bad.slice(0, 10).join(', ') : '');
  });
  root.append(lab('One per line: ' + cfg.what + ', file name (optional)', t), cols(...cfg.controls),
    go([btn('Download all as ZIP', { onclick: () => job(true) }), ghost('Preview the first 4', { onclick: () => job(false) })]), r.el, prev);
  script(cfg.lib).catch(() => {});
}

export const tools = {
  'file-splitter': (root) => {
    const s = numIn(20, { min: 0.1 }), r = runner(), info = h('p', { class: 'hint mt-3' });
    let file = null;
    root.append(drop('Drop any file here or click to choose', '', false, (f) => { if (f[0]) { file = f[0]; info.textContent = file.name + ' · ' + bytes(file.size); r.clear(); } }), info,
      cols(lab('Size of each part (MB)', s, 'Gmail allows about 25 MB, many contact forms 10 MB.')),
      go(btn('Split file', { onclick: () => r.run(async () => {
        if (!file) throw new Error('Choose a file first.');
        const z = Math.round(+s.value * 1e6);
        if (!(z >= 1000)) throw new Error('Type a size such as 20.');
        const n = Math.ceil(file.size / z);
        if (n < 2) throw new Error('This file is already smaller than ' + s.value + ' MB.');
        if (n > 200) throw new Error('That would make ' + n + ' parts. Choose a bigger part size.');
        for (let i = 0; i < n; i++) {
          download(file.name + '.part' + String(i + 1).padStart(3, '0'), file.slice(i * z, (i + 1) * z));
          await new Promise((q) => setTimeout(q, 350));
        }
        return n + ' parts saved. If your browser asks, allow it to download several files.';
      }) })), r.el);
  },

  'file-joiner': (root) => {
    const r = runner(), list = h('ol', { class: 'mt-3 list-decimal pl-6 text-sm' }), name = field({});
    let files = [];
    root.append(drop('Drop all the parts here or click to choose', '', true, (f) => {
      files = f.slice().sort((a, b) => a.name.localeCompare(b.name, undefined, { numeric: true }));
      list.replaceChildren(...files.map((x) => h('li', { text: x.name + ' · ' + bytes(x.size) })));
      name.value = files[0] ? files[0].name.replace(/\.(part)?\d{2,4}$/i, '') : '';
      r.clear();
    }, 'Select every part at once. They are put in order by number.'), list, h('div', { class: 'mt-3' }, lab('Name of the finished file', name)),
    go(btn('Join parts', { onclick: () => r.run(async () => {
      if (files.length < 2) throw new Error('Choose at least two parts.');
      const nums = files.map((f) => parseInt((f.name.match(/(\d+)$/) || [])[1], 10));
      if (nums.every(isFinite)) {
        if (nums[0] > 1) throw new Error('The first part is missing.');
        const gap = nums.findIndex((x, i) => i && x !== nums[i - 1] + 1);
        if (gap > 0) throw new Error('Part ' + (nums[gap - 1] + 1) + ' is missing.');
      }
      const b = new Blob(files);
      download(name.value.trim() || 'joined-file', b);
      return files.length + ' parts joined, ' + bytes(b.size) + '.';
    }) })), r.el);
  },

  'compare-two-files': (root) => {
    const got = [null, null], r = runner(), n = [0, 1].map(() => h('p', { class: 'hint mt-2 break-all', text: 'No file yet' }));
    const check = () => r.run(async () => {
      const [a, b] = got, z = 4 << 20, small = Math.min(a.size, b.size);
      let at = -1;
      for (let o = 0; o < small && at < 0; o += z) {
        const [x, y] = await Promise.all([buf(a.slice(o, Math.min(small, o + z))), buf(b.slice(o, Math.min(small, o + z)))]);
        for (let i = 0; i < x.length; i++) if (x[i] !== y[i]) { at = o + i; break; }
      }
      if (at < 0 && a.size === b.size) return 'The files are exactly the same, byte for byte. You can safely delete one.';
      throw new Error('The files are different. ' + (at < 0 ? 'They match for the first ' + small.toLocaleString('en-US') + ' bytes, then one of them goes on.' : 'The first difference is at byte ' + (at + 1).toLocaleString('en-US') + '.'));
    });
    root.append(h('div', { class: 'grid gap-4 sm:grid-cols-2' }, [0, 1].map((i) => h('div', {}, drop(i ? 'Second file' : 'First file', '', false, (f) => {
      if (!f[0]) return;
      got[i] = f[0]; n[i].textContent = f[0].name + ' · ' + f[0].size.toLocaleString('en-US') + ' bytes';
      if (got[0] && got[1]) check();
    }, 'Any type, any size'), n[i]))), r.el);
  },

  'file-type-checker': (root) => {
    const out = h('div', { class: 'mt-4 space-y-3' });
    root.append(drop('Drop one or more files here or click to choose', '', true, async (fs) => {
      out.textContent = '';
      for (const f of fs) {
        const head = await buf(f.slice(0, 65536)), tail = f.size > 65536 ? await buf(f.slice(Math.max(65536, f.size - 65536))) : new Uint8Array(0);
        const all = new Uint8Array(head.length + tail.length); all.set(head); all.set(tail, head.length);
        const s = f.size ? sniff(all) : null, ext = ((f.name.match(/\.([^.]+)$/) || [])[1] || '').toLowerCase();
        const text = ['txt', 'json', 'xml'].includes((s || [])[1]) && !SIG.some((x) => x[1] === ext) && !ZIPS.some((x) => x[2] === ext);
        const same = s && (s[1] === ext || text || FAMILY.some((g) => g.includes(s[1]) && g.includes(ext)));
        const wrong = s && !same;
        out.append(h('div', { class: 'card' }, h('p', { class: 'font-semibold break-all', text: f.name }),
          h('p', { class: 'mt-1', text: !f.size ? 'This file is empty (0 bytes).' : s ? 'Really a: ' + s[0] : 'Unknown type.' }),
          wrong ? h('div', { class: 'mt-2' }, s[1] === 'exe' ? alertBox('error', 'Careful: this is a program, but its name does not say so. Do not open it unless you trust the sender.') : alertBox('info', 'The name does not match. It should end in .' + s[1])) : null,
          wrong && s[1] !== 'exe' ? h('div', { class: 'mt-2' }, ghost('Download with the right ending', { onclick: () => download(baseName(f.name) + '.' + s[1], f) })) : null,
          h('p', { class: 'hint mt-2 mono', text: 'First bytes: ' + [...head.subarray(0, 12)].map((x) => x.toString(16).padStart(2, '0')).join(' ') })));
      }
    }), out);
  },

  'base64-to-file': (root) => {
    const t = h('textarea', { class: 'field mono', rows: 8, placeholder: 'data:image/png;base64,iVBORw0... or plain Base64', spellcheck: 'false' }), r = runner(), view = h('div', { class: 'mt-4' }), name = field({ placeholder: 'file' });
    let blob = null, ext = 'bin', wait = 0;
    const read = () => {
      view.textContent = ''; blob = null;
      if (!t.value.trim()) { r.clear(); return; }
      r.run(async () => {
        const m = t.value.trim().match(/^data:[^,]*,([\s\S]*)$/);
        const raw = (m ? m[1] : t.value).replace(/["'\s]/g, '').replace(/-/g, '+').replace(/_/g, '/').replace(/=+$/, '');
        let s;
        try { s = atob(raw); } catch (e) { throw new Error('This is not valid Base64. Part of it may be missing.'); }
        const b = Uint8Array.from(s, (c) => c.charCodeAt(0)), k = sniff(b);
        ext = k ? k[1] : 'bin';
        const type = { jpg: 'image/jpeg', png: 'image/png', gif: 'image/gif', webp: 'image/webp', pdf: 'application/pdf', mp3: 'audio/mpeg', wav: 'audio/wav' }[ext] || 'application/octet-stream';
        blob = new Blob([b], { type });
        if (/^image/.test(type)) view.append(h('img', { src: URL.createObjectURL(blob), alt: 'Decoded image', class: 'max-w-full rounded border', style: { maxHeight: '320px' } }));
        return (k ? k[0] : 'Unknown file type') + ', ' + bytes(b.length) + '.';
      });
    };
    t.addEventListener('input', () => { clearTimeout(wait); wait = setTimeout(read, 250); });
    root.append(lab('Base64 or data URI', t), h('div', { class: 'mt-3' }, lab('File name', name)),
      go(btn('Download file', { onclick: () => blob && download((name.value.trim() || 'file').replace(/\.\w+$/, '') + '.' + ext, blob) })), r.el, view);
  },

  'csv-splitter': (root) => {
    const by = select({}, [['n', 'Rows per file'], ['p', 'Number of files'], ['c', 'Value in a column (one file per value)']]), n = numIn(1000, { min: 1 }), col = select({}, [['0', 'Choose a file first']]), r = runner();
    let rows = null, name = 'data';
    root.append(drop('Drop a CSV here or click to choose', '.csv,.tsv,.txt', false, (f) => f[0] && r.run(async () => {
      name = baseName(f[0].name); rows = parseCsv(decode(await buf(f[0])));
      if (!rows.length) throw new Error('This file is empty.');
      col.replaceChildren(...rows[0].map((c, i) => h('option', { value: i, text: c || 'Column ' + (i + 1) })));
      return (rows.length - 1).toLocaleString('en-US') + ' rows and ' + rows[0].length + ' columns found.';
    })), cols(lab('Split by', by), lab('How many', n), lab('Column', col)), go(btn('Split and download ZIP', { onclick: () => r.run(async () => {
      if (!rows || rows.length < 2) throw new Error('Choose a CSV with a header and at least one row.');
      const [head, ...body] = rows, g = new Map();
      if (by.value === 'c') body.forEach((x) => { const k = (x[+col.value] || '').trim() || 'empty'; if (!g.has(k)) g.set(k, []); g.get(k).push(x); });
      else {
        const k = Math.floor(+n.value);
        if (!(k >= 1)) throw new Error('Type a whole number.');
        const z = by.value === 'n' ? k : Math.ceil(body.length / k);
        for (let i = 0; i < body.length; i += z) g.set('part-' + (g.size + 1), body.slice(i, i + z));
      }
      if (g.size > 2000) throw new Error('That would make ' + g.size + ' files. Choose another column or a bigger number.');
      const used = new Set();
      download(name + '-split.zip', await zip([...g].map(([k, v], i) => {
        const b = safe(k, i + 1); let s = b, q = 2;
        while (used.has(s.toLowerCase())) s = b + '-' + q++;
        used.add(s.toLowerCase());
        return { name: name + '-' + s + '.csv', data: enc('\ufeff' + toCsv([head, ...v])) };
      })));
      return g.size + ' files made. Every file has the header row.';
    }) })), r.el);
  },

  'csv-merger': (root) => {
    const r = runner(), src = select({}, [['', 'No'], ['y', 'Yes, add a "source file" column']]), dup = select({}, [['', 'Keep'], ['y', 'Remove']]), list = h('p', { class: 'hint mt-3' });
    let files = [];
    root.append(drop('Drop several CSV files here or click to choose', '.csv,.tsv,.txt', true, (f) => { files = f; list.textContent = f.map((x) => x.name).join(', '); r.clear(); }, 'Columns are matched by name, so their order may differ.'), list,
      cols(lab('Remember where each row came from', src), lab('Rows that are exactly the same', dup)), go(btn('Merge CSV files', { onclick: () => r.run(async () => {
        if (files.length < 2) throw new Error('Choose at least two files.');
        const heads = [], idx = new Map(), all = [];
        for (const f of files) {
          const [hd, ...b] = parseCsv(decode(await buf(f)));
          if (!hd) continue;
          const map = hd.map((c) => { const k = c.trim().toLowerCase(); if (!idx.has(k)) { idx.set(k, heads.length); heads.push(c.trim()); } return idx.get(k); });
          b.forEach((x) => { const row = []; x.forEach((c, i) => { if (map[i] !== undefined) row[map[i]] = c; }); all.push([row, f.name]); });
        }
        const seen = new Set(), rows = [];
        all.forEach(([x, f]) => {
          const a = heads.map((_, i) => x[i] || ''), k = JSON.stringify(a);
          if (dup.value && seen.has(k)) return;
          seen.add(k); rows.push(src.value ? [...a, f] : a);
        });
        download('merged.csv', '\ufeff' + toCsv([src.value ? [...heads, 'source file'] : heads, ...rows]), 'text/csv');
        return files.length + ' files, ' + rows.length.toLocaleString('en-US') + ' rows, ' + heads.length + ' columns.' + (dup.value ? ' Removed ' + (all.length - rows.length) + ' repeated rows.' : '');
      }) })), r.el);
  },

  'vcf-to-csv': (root) => {
    const r = runner(), out = h('div', { class: 'mt-4 overflow-auto' });
    let rows = null;
    const b = btn('Download CSV', { class: 'btn btn-primary mt-4 hidden', onclick: () => download('contacts.csv', '\ufeff' + toCsv(rows), 'text/csv') });
    root.append(drop('Drop .vcf contact files here or click to choose', '.vcf,text/vcard', true, (fs) => r.run(async () => {
      b.classList.add('hidden'); out.textContent = '';
      const p = [];
      for (const f of fs) p.push(...parseVcf(decode(await buf(f))));
      if (!p.length) throw new Error('No contacts found. The file should contain BEGIN:VCARD.');
      const count = (k, max) => Math.min(max, p.reduce((m, c) => Math.max(m, c[k].length), 1)), n = count('phones', 6), e = count('emails', 4);
      const seq = (k, w) => Array.from({ length: k }, (_, i) => w + (i ? ' ' + (i + 1) : ''));
      rows = [['Name', 'First name', 'Last name', ...seq(n, 'Phone'), ...seq(e, 'Email'), 'Company', 'Job title', 'Notes'],
        ...p.map((c) => [c.name, c.first, c.last, ...seq(n, '').map((_, i) => c.phones[i] || ''), ...seq(e, '').map((_, i) => c.emails[i] || ''), c.org, c.title, c.note])];
      out.append(h('table', { class: 'w-full text-sm' }, rows.slice(0, 9).map((x, i) => h('tr', {}, x.slice(0, 3 + n + e).map((c) => h(i ? 'td' : 'th', { class: 'border px-2 py-1 text-left', text: c }))))));
      b.classList.remove('hidden');
      return p.length.toLocaleString('en-US') + ' contact' + (p.length === 1 ? '' : 's') + ' found.';
    }), 'Exported from iPhone, iCloud, Android, Google or Outlook. Nothing is uploaded.'), r.el, out, b);
  },

  'csv-to-vcf': (root) => {
    const r = runner(), box = h('div', {}), pre = field({ placeholder: 'For example: Expo 2027' }), sel = {};
    let rows = null;
    const want = { name: ['Full name', /^(full )?name$|^display/i], first: ['First name', /first|given/i], last: ['Last name', /last|family|surname/i], phone: ['Phone', /phone|mobile|tel|whatsapp|cell/i], phone2: ['Second phone', /(phone|mobile|tel).*2|(work|home|other).*(phone|tel)/i], email: ['Email', /e-?mail/i], org: ['Company', /company|organi[sz]ation/i], title: ['Job title', /job|title|position/i] };
    root.append(drop('Drop a CSV of contacts here or click to choose', '.csv,.tsv,.txt', false, (f) => f[0] && r.run(async () => {
      rows = null; box.textContent = '';
      const t = parseCsv(decode(await buf(f[0])));
      if (t.length < 2) throw new Error('The file needs a header row and at least one contact.');
      rows = t;
      const o = [['', '- none -'], ...rows[0].map((c, i) => [String(i), c || 'Column ' + (i + 1)])];
      box.append(cols(...Object.entries(want).map(([k, [label, re]]) => {
        sel[k] = select({}, o);
        const i = rows[0].findIndex((c, j) => re.test(c.trim()) && !(k === 'phone2' && sel.phone && String(j) === sel.phone.value));
        sel[k].value = i < 0 ? '' : String(i);
        return lab(label, sel[k]);
      })));
      return rows.length - 1 + ' contacts found. Check the columns below.';
    })), box, h('div', { class: 'mt-4' }, lab('Add this to every name (optional)', pre, 'Makes it easy to find or delete these contacts later.')), go(btn('Create VCF file', { onclick: () => r.run(async () => {
      if (!rows) throw new Error('Choose a CSV first.');
      const g = (x, k) => (sel[k].value === '' ? '' : (x[+sel[k].value] || '').trim()), q = (s) => s.replace(/([\\,;])/g, '\\$1').replace(/\r?\n/g, '\\n'), tag = pre.value.trim() ? ' ' + pre.value.trim() : '';
      let skip = 0;
      const out = [];
      rows.slice(1).forEach((x) => {
        const ph = [g(x, 'phone'), g(x, 'phone2')].filter(Boolean), em = g(x, 'email'), last = g(x, 'last');
        if (!ph.length && !em) { skip++; return; }
        const nm = g(x, 'name') || [g(x, 'first'), last].filter(Boolean).join(' ') || g(x, 'org') || ph[0] || em, first = g(x, 'first') || (last ? '' : nm);
        out.push(['BEGIN:VCARD', 'VERSION:3.0', 'N:' + q(last) + ';' + q((first + tag).trim()) + ';;;', 'FN:' + q(nm + tag), ...ph.map((p) => 'TEL;TYPE=CELL:' + p.replace(/[^\d+*#,;]/g, '')),
          em && 'EMAIL:' + em, g(x, 'org') && 'ORG:' + q(g(x, 'org')), g(x, 'title') && 'TITLE:' + q(g(x, 'title')), 'END:VCARD'].filter(Boolean).join('\r\n'));
      });
      if (!out.length) throw new Error('No phone number or email found. Choose the right columns above.');
      download('contacts.vcf', out.join('\r\n') + '\r\n', 'text/vcard');
      return out.length + ' contacts saved.' + (skip ? ' Skipped ' + skip + ' without a phone or email.' : '') + ' Open the file on your phone to import them.';
    }) })), r.el);
  },

  'gpx-to-csv': (root) => {
    const r = runner(), stat = h('div', { class: 'mt-4 grid gap-3 sm:grid-cols-3' });
    let rows = null, name = 'track';
    const b = btn('Download CSV', { class: 'btn btn-primary mt-4 hidden', onclick: () => download(name + '.csv', toCsv(rows), 'text/csv') });
    root.append(drop('Drop a GPX or KML file here or click to choose', '.gpx,.kml,.xml', false, (f) => f[0] && r.run(async () => {
      stat.textContent = ''; b.classList.add('hidden'); name = baseName(f[0].name);
      const d = new DOMParser().parseFromString(decode(await buf(f[0])), 'application/xml');
      if (d.querySelector('parsererror')) throw new Error('This file is damaged or is not GPX or KML. A .kmz file must be unzipped first.');
      const all = (t) => [...d.getElementsByTagNameNS('*', t)], txt = (e, t) => { const x = e.getElementsByTagNameNS('*', t)[0]; return x ? x.textContent.trim() : ''; }, pts = [];
      [['trkpt', 'track'], ['rtept', 'route'], ['wpt', 'waypoint']].forEach(([k, kind]) => all(k).forEach((e) => pts.push({ kind, g: e.parentNode, name: txt(e, 'name'), lat: +e.getAttribute('lat'), lon: +e.getAttribute('lon'), ele: txt(e, 'ele'), time: txt(e, 'time') })));
      all('Placemark').forEach((p) => [...p.getElementsByTagNameNS('*', 'coordinates')].forEach((c) => {
        const q = c.textContent.trim().split(/\s+/);
        q.forEach((s) => { const [lon, lat, ele] = s.split(',').map(Number); if (isFinite(lat)) pts.push({ kind: q.length > 1 ? 'track' : 'waypoint', g: c, name: txt(p, 'name'), lat, lon, ele: isFinite(ele) ? ele : '', time: '' }); });
      }));
      if (!pts.length) throw new Error('No points found in this file.');
      let dist = 0, up = 0, hold = null;
      const R = Math.PI / 180;
      pts.forEach((p, i) => {
        const q = pts[i - 1], joined = p.kind !== 'waypoint' && q && q.g === p.g;
        if (joined) dist += 12742017.6 * Math.asin(Math.sqrt(Math.sin((p.lat - q.lat) * R / 2) ** 2 + Math.cos(p.lat * R) * Math.cos(q.lat * R) * Math.sin((p.lon - q.lon) * R / 2) ** 2));
        p.sum = dist;
        if (p.ele === '' || p.kind === 'waypoint') return;
        const e = +p.ele;
        if (hold === null || !joined) hold = e;
        else if (Math.abs(e - hold) >= 3) { if (e > hold) up += e - hold; hold = e; } // ignore GPS noise under 3 m
      });
      rows = [['type', 'name', 'latitude', 'longitude', 'elevation_m', 'time', 'distance_km'], ...pts.map((p) => [p.kind, p.name, p.lat, p.lon, p.ele, p.time, (p.sum / 1000).toFixed(4)])];
      const tm = pts.filter((p) => p.kind === 'track').map((p) => Date.parse(p.time)).filter(isFinite), mins = tm.length > 1 ? Math.abs(tm[tm.length - 1] - tm[0]) / 6e4 : 0;
      [['Distance', (dist / 1000).toFixed(2) + ' km'], ['Points', pts.length.toLocaleString('en-US')], ['Climb', up ? Math.round(up) + ' m' : '—'], ['Time', mins ? Math.floor(mins / 60) + ' h ' + Math.round(mins % 60) + ' min' : '—'], ['Average speed', mins && dist ? (dist / 1000 / (mins / 60)).toFixed(1) + ' km/h' : '—']]
        .forEach(([l, v]) => stat.append(h('div', { class: 'stat' }, h('p', { class: 'stat-label', text: l }), h('p', { class: 'stat-value', text: v }))));
      b.classList.remove('hidden');
      return 'File read.';
    })), r.el, stat, b);
  },

  'bulk-qr-code-generator': (root) => {
    const size = numIn(600, { min: 100, max: 2000 }), ecc = select({}, [['M', 'Normal'], ['Q', 'High (small prints)'], ['H', 'Highest (logo or dirt)']]), text = select({}, [['', 'No'], ['y', 'Yes, print the name below']]);
    codeList(root, {
      lib: '/assets/vendor/qrcode.min.js', zip: 'qr-codes.zip', what: 'link or text',
      sample: 'https://example.com/table/1,Table 1\nhttps://example.com/table/2,Table 2\nhttps://example.com/table/3,Table 3',
      controls: [lab('Size (pixels)', size), lab('Damage protection', ecc), lab('Name under the code', text)],
      async draw(it) {
        const c = h('canvas');
        await window.QRCode.toCanvas(c, it.data, { width: Math.min(2000, Math.max(100, +size.value || 600)), margin: 3, errorCorrectionLevel: ecc.value });
        if (!text.value) return c;
        const o = h('canvas', { width: c.width, height: Math.round(c.height * 1.12) }), x = o.getContext('2d');
        x.fillStyle = '#fff'; x.fillRect(0, 0, o.width, o.height); x.drawImage(c, 0, 0);
        x.fillStyle = '#000'; x.textAlign = 'center'; x.font = '600 ' + Math.round(c.width * 0.07) + 'px system-ui, Arial, sans-serif';
        x.fillText(it.label || it.data, c.width / 2, c.height * 1.055, c.width * 0.94);
        return o;
      },
    });
  },

  'bulk-barcode-generator': (root) => {
    const f = select({}, [['CODE128', 'Code 128 (any text)'], ['EAN13', 'EAN-13 (shops)'], ['UPC', 'UPC-A'], ['EAN8', 'EAN-8'], ['CODE39', 'Code 39'], ['ITF14', 'ITF-14 (cartons)']]), t = select({}, [['y', 'Yes'], ['', 'No']]), hh = numIn(100, { min: 20, max: 400 });
    codeList(root, {
      lib: '/assets/vendor/jsbarcode.min.js', zip: 'barcodes.zip', what: 'number or code', sample: 'SHJ-0001,Black shirt M\nSHJ-0002,Black shirt L\nSHJ-0003,White shirt M',
      controls: [lab('Barcode type', f), lab('Print the number below', t), lab('Bar height (pixels)', hh)],
      async draw(it) {
        const c = h('canvas');
        let good = true;
        window.JsBarcode(c, it.data, { format: f.value, displayValue: !!t.value, height: +hh.value || 100, width: 3, fontSize: 28, margin: 20, valid: (v) => { good = v; } });
        if (!good) throw new Error('invalid');
        return c;
      },
    });
  },

  'graph-paper-generator': (root) => {
    const type = select({}, [['grid', 'Squares (graph paper)'], ['bold', 'Squares with every 5th line bold'], ['dot', 'Dots (bullet journal)'], ['line', 'Lines (writing)'], ['iso', 'Triangles (isometric)']]), size = select({}, [['a4', 'A4'], ['a5', 'A5'], ['a3', 'A3'], ['letter', 'US Letter']]);
    const sp = numIn(5, { min: 2, max: 50 }), m = numIn(10, { min: 0, max: 50 }), n = numIn(1, { min: 1, max: 50 }), col = h('input', { type: 'color', value: '#8fb3d9', class: 'h-10 w-20 cursor-pointer rounded border border-slate-300' }), r = runner();
    const lim = (x, a, b, d) => Math.min(b, Math.max(a, isFinite(parseFloat(x.value)) ? parseFloat(x.value) : d));
    root.append(cols(lab('Pattern', type), lab('Paper', size), lab('Spacing (mm)', sp), lab('Margin (mm)', m), lab('Colour', col), lab('Pages', n)), go(btn('Download PDF', { onclick: () => r.run(async () => {
      const lib = await loadPdfLib(), doc = await lib.PDFDocument.create(), K = 72 / 25.4;
      const [W, H] = { a4: [210, 297], a5: [148, 210], a3: [297, 420], letter: [215.9, 279.4] }[size.value].map((x) => x * K);
      const s = lim(sp, 2, 50, 5) * K, mg = lim(m, 0, 50, 10) * K, color = lib.rgb(...[1, 3, 5].map((i) => parseInt(col.value.substr(i, 2), 16) / 255)), kind = type.value;
      const p = doc.addPage([W, H]), line = (a, b, c, d, t = 0.4) => p.drawLine({ start: { x: a, y: b }, end: { x: c, y: d }, thickness: t, color });
      const sx = kind === 'iso' ? s * Math.sqrt(3) / 2 : s, nx = Math.floor((W - 2 * mg) / sx + 1e-6), ny = Math.floor((H - 2 * mg) / s + 1e-6);
      const x0 = (W - nx * sx) / 2, y0 = (H - ny * s) / 2, x1 = x0 + nx * sx, y1 = y0 + ny * s;
      if (kind === 'dot') { for (let i = 0; i <= nx; i++) for (let j = 0; j <= ny; j++) p.drawCircle({ x: x0 + i * s, y: y0 + j * s, size: 0.7, color }); }
      else if (kind === 'line') { for (let j = 0; j <= ny; j++) line(x0, y0 + j * s, x1, y0 + j * s, 0.5); }
      else if (kind === 'iso') {
        for (let i = 0; i <= nx; i++) line(x0 + i * sx, y0, x0 + i * sx, y1);
        // slanted lines climb half a step per column; clip each one to the frame
        const rise = nx * s / 2, slope = rise / (x1 - x0);
        for (let q = -Math.ceil(nx / 2); q <= ny + Math.ceil(nx / 2); q++) for (const g of [slope, -slope]) {
          const at = (x) => y0 + q * s + g * (x - x0), xs = [x0, x1, x0 + (y0 - y0 - q * s) / g, x0 + (y1 - y0 - q * s) / g].filter((x) => x >= x0 - 0.01 && x <= x1 + 0.01 && at(x) >= y0 - 0.01 && at(x) <= y1 + 0.01);
          const a = Math.min(...xs), b = Math.max(...xs);
          if (xs.length > 1 && b - a > 0.1) line(a, at(a), b, at(b));
        }
      } else {
        for (let i = 0; i <= nx; i++) line(x0 + i * s, y0, x0 + i * s, y1, kind === 'bold' && i % 5 === 0 ? 1.1 : 0.4);
        for (let j = 0; j <= ny; j++) line(x0, y0 + j * s, x1, y0 + j * s, kind === 'bold' && j % 5 === 0 ? 1.1 : 0.4);
      }
      for (let i = 1; i < Math.floor(lim(n, 1, 50, 1)); i++) doc.addPage((await doc.copyPages(doc, [0]))[0]);
      download(kind + '-paper.pdf', new Blob([await doc.save()], { type: 'application/pdf' }));
      return 'Saved. Print at "Actual size" or 100% so the spacing is exact.';
    }) })), r.el);
  },

  'calendar-event-generator': formTool({
    fields: [{ id: 't', type: 'text', label: 'Event name', value: 'Team lunch', wide: true }, { id: 'a', type: 'datetime-local', label: 'Starts', value: (() => { const d = new Date(Date.now() + 864e5); d.setHours(13, 0, 0, 0); return new Date(d - d.getTimezoneOffset() * 6e4).toISOString().slice(0, 16); })() }, { id: 'm', label: 'Length (minutes)', value: 60 },
      { id: 'l', type: 'text', label: 'Place or meeting link', value: '' }, { id: 'al', type: 'select', label: 'Reminder', value: '30', options: [['', 'None'], ['10', '10 minutes before'], ['30', '30 minutes before'], ['60', '1 hour before'], ['1440', '1 day before']] },
      { id: 'r', type: 'select', label: 'Repeat', value: '', options: [['', 'Never'], ['DAILY', 'Every day'], ['WEEKLY', 'Every week'], ['MONTHLY', 'Every month'], ['YEARLY', 'Every year']] }, { id: 'n', label: 'How many times (if it repeats)', value: 10 }, { id: 'd', type: 'textarea', label: 'Notes', value: '', rows: 3 }],
    downloadName: 'event.ics', downloadMime: 'text/calendar', textLabel: 'Calendar file (.ics)', textRows: 8, htmlPreview: true,
    compute(v) {
      const d = new Date(v.a);
      if (!v.t.trim() || isNaN(d) || !(v.m > 0)) return null;
      const z = (x) => x.toISOString().replace(/[-:]|\.\d{3}/g, ''), q = (s) => s.replace(/([\\;,])/g, '\\$1').replace(/\r?\n/g, '\\n'), e = new Date(d.getTime() + v.m * 6e4);
      const fold = (l) => { let o = '', w = 0; for (const c of l) { const b = enc(c).length; if (w + b > 73) { o += '\r\n '; w = 1; } o += c; w += b; } return o; };
      const rule = v.r ? 'RRULE:FREQ=' + v.r + (v.n > 0 ? ';COUNT=' + Math.floor(v.n) : '') : '';
      const link = 'https://calendar.google.com/calendar/render?' + new URLSearchParams(Object.entries({ action: 'TEMPLATE', text: v.t, dates: z(d) + '/' + z(e), location: v.l, details: v.d, recur: rule }).filter(([, x]) => x));
      const id = Math.abs([...v.t].reduce((a, c) => (a * 31 + c.codePointAt(0)) | 0, 7));
      return {
        rows: [['Starts', d.toLocaleString('en-GB', { weekday: 'short', day: 'numeric', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit' }), true], ['Ends', e.toLocaleString('en-GB', { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' })]],
        text: ['BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//Shehanly//Event//EN', 'BEGIN:VEVENT', 'UID:' + z(d) + '-' + id + '@shehanly.com', 'DTSTAMP:' + z(new Date()), 'DTSTART:' + z(d), 'DTEND:' + z(e), 'SUMMARY:' + q(v.t), v.l && 'LOCATION:' + q(v.l), v.d && 'DESCRIPTION:' + q(v.d), rule,
          ...(v.al ? ['BEGIN:VALARM', 'ACTION:DISPLAY', 'DESCRIPTION:' + q(v.t), 'TRIGGER:-PT' + v.al + 'M', 'END:VALARM'] : []), 'END:VEVENT', 'END:VCALENDAR'].filter(Boolean).map(fold).join('\r\n') + '\r\n',
        html: '<a class="font-semibold underline" target="_blank" rel="noopener" href="' + link.replace(/&/g, '&amp;').replace(/"/g, '&quot;') + '">Add to Google Calendar</a>',
      };
    },
    footer: 'The .ics file works with Apple Calendar, Outlook and Google Calendar. Guests see the time in their own time zone.',
  }),

  'random-team-generator': (root) => {
    const t = h('textarea', { class: 'field', rows: 8 }), by = select({}, [['t', 'Number of teams'], ['p', 'People per team'], ['w', 'Pick winners from the list']]), n = numIn(2, { min: 1 }), out = h('div', { class: 'mt-4 grid gap-3 sm:grid-cols-2' }), r = runner();
    t.value = 'Sara\nAli\nMaria\nJohn\nFatima\nRavi\nChen\nOmar';
    let res = '';
    const rnd = (k) => { const a = new Uint32Array(1), lim = Math.floor(2 ** 32 / k) * k; do crypto.getRandomValues(a); while (a[0] >= lim); return a[0] % k; };
    root.append(lab('Names, one per line', t), cols(lab('Make', by), lab('How many', n)), go([btn('Mix', { onclick: () => r.run(async () => {
      const p = t.value.split('\n').map((x) => x.trim()).filter(Boolean), k = Math.floor(+n.value);
      if (p.length < 2) throw new Error('Add at least two names.');
      if (!(k >= 1) || k > p.length) throw new Error('Choose a number from 1 to ' + p.length + '.');
      for (let i = p.length - 1; i > 0; i--) { const j = rnd(i + 1); [p[i], p[j]] = [p[j], p[i]]; }
      const win = by.value === 'w', g = win ? [p.slice(0, k)] : Array.from({ length: by.value === 't' ? k : Math.ceil(p.length / k) }, () => []);
      if (!win) p.forEach((x, i) => g[i % g.length].push(x));
      const title = (i) => (win ? 'Winners' : 'Team ' + (i + 1));
      out.replaceChildren(...g.map((x, i) => h('div', { class: 'card' }, h('p', { class: 'font-semibold', text: title(i) + ' (' + x.length + ')' }), h('ol', { class: 'mt-2 list-decimal pl-5' }, x.map((y) => h('li', { text: y }))))));
      res = g.map((x, i) => title(i) + ': ' + x.join(', ')).join('\n');
    }) }), ghost('Copy result', { onclick: () => res && copy(res) })]), r.el, out);
  },
};
