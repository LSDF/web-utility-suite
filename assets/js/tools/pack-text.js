/** pack-text.js - text, list, subtitle and data converters. slug -> mount(root). */
import { textTool } from './shared/text-tool.js';
import { formTool } from './shared/form-tool.js';
import { h, lab, numIn, field, select, withFile, parseCsv, toCsv, alertBox } from './shared/ui.js';
import { copy } from '../core/dom.js';

const lines = (t) => t.replace(/\r/g, '').split('\n');
const area = (id, label, value, rows = 6, hint) => ({ id, type: 'textarea', label, value, rows, hint });

const HIDDEN = { 0x00A0: 'Non-breaking space', 0x00AD: 'Soft hyphen', 0x034F: 'Grapheme joiner', 0x061C: 'Arabic letter mark', 0x115F: 'Hangul filler', 0x1160: 'Hangul filler', 0x180E: 'Mongolian separator', 0x2000: 'En quad', 0x2001: 'Em quad', 0x2002: 'En space', 0x2003: 'Em space', 0x2004: 'Thin space (1/3)', 0x2005: 'Thin space (1/4)', 0x2006: 'Thin space (1/6)', 0x2007: 'Figure space', 0x2008: 'Punctuation space', 0x2009: 'Thin space', 0x200A: 'Hair space', 0x200B: 'Zero-width space', 0x200C: 'Zero-width non-joiner', 0x200D: 'Zero-width joiner', 0x200E: 'Left-to-right mark', 0x200F: 'Right-to-left mark', 0x2028: 'Line separator', 0x2029: 'Paragraph separator', 0x202A: 'Direction control', 0x202B: 'Direction control', 0x202C: 'Direction control', 0x202D: 'Direction control', 0x202E: 'Direction override', 0x202F: 'Narrow no-break space', 0x205F: 'Maths space', 0x2060: 'Word joiner', 0x2066: 'Direction control', 0x2067: 'Direction control', 0x2068: 'Direction control', 0x2069: 'Direction control', 0x3000: 'Wide space', 0x3164: 'Hangul filler', 0xFEFF: 'Byte order mark' };
const SPACES = /[\u00A0\u2000-\u200A\u202F\u205F\u3000]/;
const needed = (cs, i) => cs[i] === '\u200D' && i > 0 && /\p{Extended_Pictographic}|\p{EMod}|\uFE0F/u.test(cs[i - 1]) && /\p{Extended_Pictographic}/u.test(cs[i + 1] || '') || cs[i] === '\u200C' && /\p{Script=Arabic}|[\u0900-\u0DFF]/u.test(cs[i - 1] || '') || cs[i] === '\u200D' && /[\u0900-\u0DFF]/.test(cs[i - 1] || '');

export function tsType(v, name, out) {
  const cap = (s) => { const x = s.replace(/[^A-Za-z0-9]+(.)?/g, (_, c) => (c ? c.toUpperCase() : '')); return /^[A-Za-z]/.test(x) ? x[0].toUpperCase() + x.slice(1) : 'T' + x; };
  if (v === null) return 'null';
  if (Array.isArray(v)) {
    if (!v.length) return 'unknown[]';
    const objs = v.filter((x) => x && typeof x === 'object' && !Array.isArray(x)), rest = v.filter((x) => !objs.includes(x));
    const t = [...new Set([...(objs.length ? [shape(objs, cap(name.replace(/s$/, '') || name + 'Item'), out)] : []), ...rest.map((x) => tsType(x, name + 'Item', out))])];
    return t.length > 1 ? '(' + t.join(' | ') + ')[]' : t[0] + '[]';
  }
  return typeof v === 'object' ? shape([v], cap(name), out) : typeof v;
}
function shape(objs, name, out) {
  const keys = [...new Set(objs.flatMap(Object.keys))];
  const body = keys.map((k) => {
    const vals = objs.filter((o) => k in o).map((o) => o[k]);
    const plain = vals.filter((x) => x && typeof x === 'object' && !Array.isArray(x)), arr = vals.filter(Array.isArray), rest = vals.filter((x) => !x || typeof x !== 'object');
    const t = [...new Set([...(plain.length ? [shape(plain, name + k.replace(/(^|[^A-Za-z0-9]+)(.)/g, (_, a, c) => c.toUpperCase()).replace(/[^A-Za-z0-9]/g, ''), out)] : []), ...(arr.length ? [tsType(arr.flat(), k, out)] : []), ...rest.map((x) => tsType(x, k, out))])];
    return '  ' + (/^[A-Za-z_$][\w$]*$/.test(k) ? k : JSON.stringify(k)) + (vals.length < objs.length ? '?' : '') + ': ' + t.join(' | ') + ';';
  }).join('\n');
  let n = name, i = 2; while (out.has(n) && out.get(n) !== body) n = name + i++;
  out.set(n, body); return n;
}

export function diffJson(a, b, path = '', out = []) {
  const obj = (x) => x && typeof x === 'object', s = (x) => { const t = JSON.stringify(x); return t.length > 120 ? t.slice(0, 117) + '...' : t; };
  if (obj(a) && obj(b) && Array.isArray(a) === Array.isArray(b)) {
    [...new Set([...Object.keys(a), ...Object.keys(b)])].forEach((k) => {
      const p = Array.isArray(a) ? path + '[' + k + ']' : path + (path ? '.' : '') + k;
      if (!(k in b)) out.push('- removed  ' + p + ': ' + s(a[k])); else if (!(k in a)) out.push('+ added    ' + p + ': ' + s(b[k])); else diffJson(a[k], b[k], p, out);
    });
  } else if (a !== b) out.push('~ changed  ' + (path || '(whole file)') + ': ' + s(a) + '  ->  ' + s(b));
  return out;
}

export function xmlFormat(text, indent) {
  const doc = new DOMParser().parseFromString(text.trim(), 'application/xml'), err = doc.querySelector('parsererror');
  if (err) throw new Error('This XML has a mistake: ' + err.textContent.replace(/\s+/g, ' ').replace(/^.*?(error on line)/i, '$1').replace(/Below is a rendering.*$/, '').trim());
  const t = text.trim().replace(/>\s+</g, '><');
  if (!indent) return t;
  let d = 0; const pad = indent === 't' ? '\t' : ' '.repeat(+indent);
  const parts = t.match(/<!\[CDATA\[[\s\S]*?\]\]>|<!--[\s\S]*?-->|<\?[\s\S]*?\?>|<(?:"[^"]*"|'[^']*'|[^'">])*>|[^<]+/g) || [];
  let out = '', inline = false;
  parts.forEach((p, i) => {
    const close = /^<\//.test(p), open = /^<[^!?/]/.test(p) && !/\/>$/.test(p), txt = !/^<[^!]|^<!--/.test(p) || /^<!\[CDATA/.test(p);
    if (txt) { out += p; inline = true; return; }
    if (close) { d--; out += inline || /^<[^!?/]/.test(parts[i - 1] || '') && !/\/>$/.test(parts[i - 1]) ? p : '\n' + pad.repeat(d) + p; inline = false; return; }
    out += (out ? '\n' : '') + pad.repeat(d) + p; inline = false; if (open) d++;
  });
  return out;
}

const TS = /(\d{1,3}):(\d{2}):(\d{2})[,.](\d{1,3})/g;
const toMs = (m) => ((+m[1] * 60 + +m[2]) * 60 + +m[3]) * 1000 + +m[4].padEnd(3, '0');
const stamp = (ms, dot) => { ms = Math.max(0, Math.round(ms)); const p = (x, n = 2) => String(x).padStart(n, '0'); return p(Math.floor(ms / 36e5)) + ':' + p(Math.floor(ms / 6e4) % 60) + ':' + p(Math.floor(ms / 1000) % 60) + dot + p(ms % 1000, 3); };
const SRT = '1\n00:00:01,000 --> 00:00:03,500\nWelcome back to the channel.\n\n2\n00:00:04,000 --> 00:00:06,200\nToday we are cooking biryani.';
const PEOPLE = 'name,city,amount\nSara,Dubai,250\n"Khan, Ali",Sharjah,99.5';

export const tools = {
  'invisible-character-detector': withFile(textTool({
    inputLabel: 'Text to check', outputLabel: 'Clean text', sample: 'Hello\u200B world,\u00A0this text\u200E hides\u2060 characters.',
    options: [{ id: 'sp', label: 'Unusual spaces', choices: [['fix', 'Change to normal spaces'], ['keep', 'Leave them']] }, { id: 'show', label: 'Output', choices: [['clean', 'Clean text'], ['mark', 'Show where they are']] }],
    transform(text, o) {
      const found = {}, cs = [...text];
      const out = cs.map((c, i) => {
        const cp = c.codePointAt(0), name = HIDDEN[cp] || (cp < 32 && !/[\n\r\t]/.test(c) ? 'Control character' : cp >= 0xE0000 && cp <= 0xE007F ? 'Hidden tag character' : '');
        if (!name || needed(cs, i) || cp >= 0xE0000 && /\p{Extended_Pictographic}/u.test(cs.slice(Math.max(0, i - 7), i).join(''))) return c;
        const id = name + ' (U+' + cp.toString(16).toUpperCase().padStart(4, '0') + ')'; found[id] = (found[id] || 0) + 1;
        return o.show === 'mark' ? '[U+' + cp.toString(16).toUpperCase().padStart(4, '0') + ']' : SPACES.test(c) ? (o.sp === 'fix' ? ' ' : c) : '';
      }).join('');
      const n = Object.values(found).reduce((a, b) => a + b, 0);
      return { text: out, stats: [['Hidden characters', n], ...Object.entries(found)] };
    } }), '.txt,.csv,.html,.json,.md,text/*'),
  'extract-emails': withFile(textTool({
    inputLabel: 'Any text', outputLabel: 'Email addresses', downloadName: 'emails.txt', sample: 'Contact sara@example.com or Ali <ali.k@shop.example.ae>; again SARA@example.com.',
    options: [{ id: 'sep', label: 'Separate with', choices: [['\n', 'New line'], [', ', 'Comma'], ['; ', 'Semicolon (Outlook)']] }, { id: 'sort', label: 'Order', choices: [['', 'As found'], ['a', 'A to Z'], ['d', 'By domain']] }],
    transform(t, o) {
      const all = (t.match(/[a-z0-9._%+'-]+@(?:[a-z0-9-]+\.)+[a-z]{2,24}/gi) || []).map((x) => x.replace(/^[.'-]+/, '').toLowerCase()), u = [...new Set(all)];
      if (o.sort === 'a') u.sort(); if (o.sort === 'd') u.sort((a, b) => a.split('@')[1].localeCompare(b.split('@')[1]) || a.localeCompare(b));
      return { text: u.join(o.sep), stats: [['Different addresses', u.length], ['Found in total', all.length], ['Domains', new Set(u.map((x) => x.split('@')[1])).size]] };
    }, footer: 'Only email people who agreed to hear from you. Sending marketing to collected addresses is illegal in many countries.' }), '.txt,.csv,.html,.eml,.vcf,text/*'),
  'extract-phone-numbers': withFile(textTool({
    inputLabel: 'Any text', outputLabel: 'Phone numbers', downloadName: 'phones.txt', sample: 'Call 050 123 4567 or +971 4 123 4567. Office: 00971-50-765-4321, order 2024-11-30.',
    options: [{ id: 'cc', label: 'Country for local numbers (0...)', choices: [['971', 'UAE +971'], ['966', 'Saudi Arabia +966'], ['91', 'India +91'], ['92', 'Pakistan +92'], ['94', 'Sri Lanka +94'], ['44', 'UK +44'], ['', 'Leave local numbers as they are']] }, { id: 'f', label: 'Format', choices: [['+', '+971501234567'], ['w', '971501234567 (WhatsApp)'], ['r', 'As written']] }],
    transform(t, o) {
      const seen = new Map(); let n = 0;
      (t.match(/(?:\+|\b00|\b0|\(0)[\d][\d\s().-]{6,18}\d/g) || []).forEach((raw) => {
        raw = raw.trim(); let d = raw.replace(/\(0\)/, '').replace(/[^\d+]/g, '');
        d = d.startsWith('+') ? d : d.startsWith('00') ? '+' + d.slice(2) : o.cc ? '+' + o.cc + d.slice(1) : d;
        if (d.replace(/\D/g, '').length < 8 || d.replace(/\D/g, '').length > 15) return;
        n++; if (!seen.has(d)) seen.set(d, raw);
      });
      return { text: [...seen].map(([d, raw]) => (o.f === 'r' ? raw : o.f === 'w' ? d.replace('+', '') : d)).join('\n'), stats: [['Different numbers', seen.size], ['Found in total', n]] };
    } }), '.txt,.csv,.html,.vcf,text/*'),
  'word-frequency-counter': withFile(textTool({
    inputLabel: 'Your text', outputLabel: 'Words, most used first (CSV)', downloadName: 'word-frequency.csv', downloadMime: 'text/csv', sample: 'The best shawarma in Dubai is the shawarma you eat at 2 am. Best sauce, best bread.',
    options: [{ id: 'n', label: 'Count', choices: [['1', 'Single words'], ['2', '2-word phrases'], ['3', '3-word phrases']] }, { id: 'stop', label: 'Common words (the, and, is)', choices: [['y', 'Leave out'], ['', 'Include']] }],
    transform(t, o) {
      const S = new Set('a an the and or but if of to in on for with at by from as is are was were be been it its this that these those i you he she we they my your his her our their me him them not no do does did so than then there have has had will would can could'.split(' '));
      const n = +o.n, c = new Map(); let total = 0;
      t.toLowerCase().split(/[.!?;:\n]+/).forEach((s) => { const w = s.match(/[\p{L}\p{M}\p{N}]+(?:['’-][\p{L}\p{M}\p{N}]+)*/gu) || []; total += w.length; for (let i = 0; i + n <= w.length; i++) { const g = w.slice(i, i + n); if (o.stop && (S.has(g[0]) || S.has(g[n - 1]))) continue; c.set(g.join(' '), (c.get(g.join(' ')) || 0) + 1); } });
      const r = [...c].sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0])).slice(0, 1000);
      return { text: toCsv([['word', 'times', 'percent'], ...r.map(([w, k]) => [w, k, (k / total * 100).toFixed(2)])]).replace(/\r/g, ''), stats: [['Words in text', total], ['Different', c.size]] };
    } }), '.txt,.md,.html,text/*'),
  'remove-arabic-tashkeel': withFile(textTool({
    inputLabel: 'Arabic text', outputLabel: 'Result', sample: 'السَّلَامُ عَلَيْكُمْ وَرَحْمَةُ اللهِ وَبَرَكَاتُهُ',
    options: [{ id: 'm', label: 'Tashkeel (vowel marks)', choices: [['all', 'Remove all'], ['shadda', 'Remove, but keep shadda'], ['', 'Keep']] }, { id: 't', label: 'Tatweel (ـــ)', choices: [['y', 'Remove'], ['', 'Keep']] }, { id: 'n', label: 'Letters for searching', choices: [['', 'Leave as they are'], ['y', 'Make أ إ آ into ا, ى into ي, ة into ه']] }],
    transform(t, o) {
      const before = (t.match(/[\u064B-\u0652\u0670\u06D6-\u06ED]/g) || []).length;
      if (o.m) t = t.replace(o.m === 'all' ? /[\u0610-\u061A\u064B-\u065F\u0670\u06D6-\u06DC\u06DF-\u06E8\u06EA-\u06ED]/g : /[\u0610-\u061A\u064B-\u0650\u0652-\u065F\u0670\u06D6-\u06DC\u06DF-\u06E8\u06EA-\u06ED]/g, '');
      if (o.t) t = t.replace(/\u0640/g, '');
      if (o.n) t = t.replace(/[أإآٱ]/g, 'ا').replace(/ى/g, 'ي').replace(/ة/g, 'ه');
      return { text: t, stats: [['Marks in the original', before]] };
    } }), '.txt,text/*'),
  'arabic-numerals-converter': textTool({
    inputLabel: 'Text with numbers', outputLabel: 'Converted', sample: 'السعر ١٬٢٥٠٫٥٠ درهم - Tel 050 123 4567',
    options: [{ id: 'to', label: 'Change numbers to', choices: [['en', '0123456789 (English)'], ['ar', '٠١٢٣٤٥٦٧٨٩ (Arabic)'], ['fa', '۰۱۲۳۴۵۶۷۸۹ (Persian, Urdu)']] }, { id: 'p', label: 'Decimal and thousands signs', choices: [['y', 'Convert too'], ['', 'Leave']] }],
    transform(t, o) {
      const base = { en: 48, ar: 0x660, fa: 0x6F0 }[o.to]; let n = 0;
      let s = t.replace(/[0-9\u0660-\u0669\u06F0-\u06F9]/g, (c) => { const k = c.charCodeAt(0), v = k >= 0x6F0 ? k - 0x6F0 : k >= 0x660 ? k - 0x660 : k - 48; n++; return String.fromCharCode(base + v); });
      if (o.p) { const D = o.to === 'ar' ? '[٠-٩]' : '[۰-۹]'; s = o.to === 'en' ? s.replace(/(\d)٫(?=\d)/g, '$1.').replace(/(\d)٬(?=\d)/g, '$1,') : s.replace(new RegExp('(' + D + ')\\.(?=' + D + ')', 'g'), '$1٫').replace(new RegExp('(' + D + '),(?=' + D + ')', 'g'), '$1٬'); }
      return { text: s, stats: [['Digits', n]] };
    } }),
  'list-to-comma-separated': withFile(textTool({
    inputLabel: 'Your list', outputLabel: 'Result', sample: 'A1001\nA1002\nA1003',
    options: [{ id: 'dir', label: 'Direction', choices: [['j', 'Lines into one line'], ['s', 'One line into lines']] }, { id: 'sep', label: 'Separator', choices: [[', ', 'Comma and space'], [',', 'Comma'], [';', 'Semicolon'], ['|', 'Pipe |'], [' ', 'Space'], ['\t', 'Tab']] }, { id: 'q', label: 'Quotes', choices: [['', 'None'], ["'", "'single' (SQL)"], ['"', '"double" (JSON)']] }, { id: 'w', label: 'Around the list', choices: [['', 'Nothing'], ['()', '( ) for SQL IN'], ['[]', '[ ] array']] }],
    transform(t, o) {
      const items = (o.dir === 's' ? t.replace(/^\s*[([]|[)\]]\s*$/g, '').split(o.sep.trim() || o.sep) : lines(t)).map((x) => x.trim()).map((x) => (o.dir === 's' ? x.replace(/^(['"])(.*)\1$/, '$2') : x)).filter(Boolean);
      const q = (x) => (o.q === "'" ? "'" + x.replace(/'/g, "''") + "'" : o.q ? JSON.stringify(x) : x);
      return { text: o.dir === 's' ? items.map(q).join('\n') : (o.w[0] || '') + items.map(q).join(o.sep) + (o.w[1] || ''), stats: [['Items', items.length]] };
    } }), '.txt,.csv,text/*'),
  'add-text-to-lines': withFile(formTool({
    fields: [area('t', 'Lines', 'apple\nbanana\ncherry'), { id: 'a', type: 'text', label: 'Add before each line', value: '{n}. ', hint: '{n} becomes 1, 2, 3...' }, { id: 'b', type: 'text', label: 'Add after each line', value: '' }, { id: 's', label: 'Start counting at', value: 1 }, { id: 'pad', type: 'select', label: 'Number style', value: '1', options: [['1', '1, 2, 3'], ['2', '01, 02, 03'], ['3', '001, 002, 003'], ['4', '0001, 0002']] }, { id: 'e', type: 'select', label: 'Empty lines', value: 's', options: [['s', 'Skip'], ['k', 'Number them too']] }],
    downloadName: 'lines.txt',
    compute({ t, a, b, s, pad, e }) { if (!t) return null; let n = isFinite(s) ? s : 1; return { text: lines(t).map((l) => { if (e === 's' && !l.trim()) return l; const k = String(n++).padStart(+pad, '0'); return a.replaceAll('{n}', k) + l + b.replaceAll('{n}', k); }).join('\n') }; },
  }), '.txt,.csv,text/*'),
  'bulk-find-and-replace': withFile(formTool({
    fields: [area('t', 'Text', 'Our Dubai shop opens at 9. Call the Dubai shop today.', 8), area('r', 'Replacements, one per line: old => new', 'Dubai => Sharjah\nshop => showroom', 5, 'Leave the right side empty to delete the word.'), { id: 'c', type: 'select', label: 'Capital letters', value: '', options: [['', 'Must match'], ['i', 'Ignore']] }, { id: 'w', type: 'select', label: 'Whole words only', value: '', options: [['', 'No'], ['y', 'Yes']] }],
    downloadName: 'replaced.txt', textRows: 8,
    compute({ t, r, c, w }) {
      const map = new Map(), k = (x) => (c ? x.toLowerCase() : x);
      lines(r).forEach((l) => { const i = l.indexOf('=>'); if (i > 0 && l.slice(0, i).trim()) map.set(k(l.slice(0, i).trim()), l.slice(i + 2).trim()); });
      if (!t || !map.size) return t ? { text: t, rows: [['Replaced', 0]] } : null;
      const alt = [...map.keys()].sort((a, b) => b.length - a.length).map((x) => x.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')).join('|'); let n = 0;
      return { text: t.replace(new RegExp(w ? '(?<![\\p{L}\\p{N}_])(?:' + alt + ')(?![\\p{L}\\p{N}_])' : alt, 'gu' + c), (m) => { n++; return map.get(k(m)); }), rows: [['Replaced', n, true], ['Rules', map.size]], note: 'All rules run in one pass, so swapping two words (A => B, B => A) works.' };
    } }), '.txt,.csv,.html,.md,text/*'),
  'mail-merge-text': withFile(formTool({
    fields: [area('d', 'Table with a header row (paste from Excel or CSV)', PEOPLE, 6), area('m', 'Message with {column} names', 'Hello {name},\nyour order to {city} is ready. Please pay AED {amount}.', 6), { id: 's', type: 'select', label: 'Between messages', value: 'l', options: [['l', 'A line ------'], ['b', 'Empty line'], ['n', 'New line only']] }],
    downloadName: 'messages.txt', textLabel: 'Messages', textRows: 12,
    compute({ d, m, s }) {
      const rows = parseCsv(d); if (rows.length < 2 || !m) return null;
      const head = rows[0].map((x) => x.trim().toLowerCase()), miss = new Set();
      const out = rows.slice(1).map((r) => m.replace(/\{([^{}\n]+)\}/g, (all, k) => { const i = head.indexOf(k.trim().toLowerCase()); if (i < 0) { miss.add(all); return all; } return (r[i] || '').trim(); }));
      return { rows: [['Messages', out.length, true], ['Columns', head.join(', ')]], text: out.join({ l: '\n\n------\n\n', b: '\n\n', n: '\n' }[s]), note: miss.size ? 'No column for: ' + [...miss].join(', ') : '' };
    } }), '.csv,.txt,.tsv,text/*', 'Drop a CSV here, or paste the table below'),
  'srt-time-shifter': withFile(formTool({
    fields: [area('t', 'Subtitles (SRT or VTT)', SRT, 8), { id: 's', label: 'Move by seconds', value: 2.5, hint: 'Plus = later, minus = earlier. Subtitles too early? Use a plus number.' }, { id: 'from', type: 'text', label: 'Only from this time on (optional)', value: '', placeholder: '00:45:00' }, { id: 'f', type: 'select', label: 'Fix slow drift (frame rate)', value: '1', options: [['1', 'No drift'], [String(25 / 23.976), 'Subtitles for 25 fps, video is 23.976'], [String(23.976 / 25), 'Subtitles for 23.976 fps, video is 25']] }],
    downloadName: 'subtitles-fixed.srt', textLabel: 'Fixed subtitles', textRows: 10,
    compute({ t, s, from, f }) {
      if (!t || !isFinite(s)) return null;
      const m = from.trim().match(/^(?:(\d+):)?(\d+):(\d+)$/), min = m ? ((+(m[1] || 0) * 60 + +m[2]) * 60 + +m[3]) * 1000 : 0; let n = 0, cut = 0;
      const text = lines(t).map((l) => (l.includes('-->') ? l.replace(TS, (...a) => { const ms = toMs(a); if (ms < min) return a[0]; n++; const x = ms * +f + s * 1000; if (x < 0) cut++; return stamp(x, a[0].includes(',') ? ',' : '.'); }) : l)).join('\n');
      return { text, rows: [['Subtitles moved', Math.round(n / 2), true]], note: n ? (cut ? cut + ' times would start before zero, so they were set to 0.' : '') : 'No subtitle times found. They look like 00:00:01,000 --> 00:00:03,500.' };
    } }), '.srt,.vtt,.txt', 'Drop an .srt or .vtt file here, or paste it below'),
  'srt-to-vtt': withFile(textTool({
    inputLabel: 'SRT or VTT subtitles', outputLabel: 'Converted', downloadName: 'subtitles.txt', sample: SRT,
    options: [{ id: 'to', label: 'Convert to', choices: [['vtt', 'VTT (websites, HTML video)'], ['srt', 'SRT (YouTube, VLC, editors)']] }],
    transform(t, o) {
      const cues = t.replace(/\r/g, '').split(/\n{2,}/).map((b) => b.split('\n')).map((b) => [b.findIndex((l) => l.includes('-->')), b]).filter(([i]) => i >= 0);
      if (!cues.length) throw new Error('No subtitles found. Each one needs a time line such as 00:00:01,000 --> 00:00:03,500.');
      const dot = o.to === 'vtt' ? '.' : ',';
      const out = cues.map(([i, b], n) => (n + 1) + '\n' + b[i].replace(/(?<![\d:])(\d{2}:\d{2}[.,]\d{3})/g, '00:$1').match(TS).slice(0, 2).map((x) => stamp(toMs(new RegExp(TS.source).exec(x)), dot)).join(' --> ') + '\n' + b.slice(i + 1).join('\n').replace(o.to === 'srt' ? /<\/?(?!\/?[ibu]>)[^>]*>/g : /<\/?font[^>]*>/gi, '')).join('\n\n');
      return { text: (o.to === 'vtt' ? 'WEBVTT\n\n' : '') + out + '\n', stats: [['Subtitles', cues.length]] };
    }, footer: 'After downloading, change the ending of the file name to .vtt or .srt.' }), '.srt,.vtt,.txt', 'Drop an .srt or .vtt file here, or paste it below'),
  'srt-to-text': withFile(textTool({
    inputLabel: 'SRT or VTT subtitles', outputLabel: 'Plain text', downloadName: 'transcript.txt', sample: SRT,
    options: [{ id: 'l', label: 'Layout', choices: [['p', 'Flowing paragraphs'], ['l', 'One line per subtitle'], ['t', 'With start times']] }, { id: 'n', label: 'Sound notes like [music]', choices: [['y', 'Remove'], ['', 'Keep']] }],
    transform(t, o) {
      const out = []; let prev = '';
      t.replace(/\r/g, '').split(/\n{2,}/).forEach((b) => {
        const L = b.split('\n'), i = L.findIndex((l) => l.includes('-->')); if (i < 0) return;
        let s = L.slice(i + 1).join(' ').replace(/<[^>]*>|\{\\[^}]*\}/g, ''); if (o.n) s = s.replace(/\[[^\]]*\]|\([A-Z\s]+\)|♪/g, ''); s = s.replace(/\s+/g, ' ').trim();
        if (!s || s === prev) return; prev = s; out.push((o.l === 't' ? '[' + L[i].trim().split(/[,.]/)[0] + '] ' : '') + s);
      });
      if (!out.length) throw new Error('No subtitles found in this text.');
      return { text: o.l === 'p' ? out.join(' ').replace(/((?:[^.!?؟]+[.!?؟]+\s*){5})/g, '$1\n\n').replace(/ +\n/g, '\n').trim() : out.join('\n'), stats: [['Subtitles', out.length], ['Words', out.join(' ').split(/\s+/).length]] };
    } }), '.srt,.vtt,.txt', 'Drop an .srt or .vtt file here, or paste it below'),
  'html-table-to-csv': withFile(textTool({
    inputLabel: 'HTML with a table', outputLabel: 'CSV', downloadName: 'table.csv', downloadMime: 'text/csv', sample: '<table><tr><th>City</th><th>Shops</th></tr><tr><td>Dubai</td><td>12</td></tr><tr><td>Abu Dhabi</td><td>7</td></tr></table>',
    options: [{ id: 'w', label: 'If there are several tables', choices: [['big', 'Use the biggest'], ['all', 'Use all of them']] }],
    transform(t, o) {
      const tabs = [...new DOMParser().parseFromString(t, 'text/html').querySelectorAll('table')];
      if (!tabs.length) throw new Error('No <table> found. On the web page, right-click the table, choose Inspect, then copy the <table> element.');
      const pick = o.w === 'all' ? tabs : [tabs.slice().sort((a, b) => b.rows.length * (b.rows[0] || { cells: [] }).cells.length - a.rows.length * (a.rows[0] || { cells: [] }).cells.length)[0]];
      const grids = pick.map((tb) => { const g = []; [...tb.rows].forEach((r, y) => { g[y] = g[y] || []; let x = 0; [...r.cells].forEach((c) => { while (g[y][x] !== undefined) x++; const v = c.textContent.replace(/\s+/g, ' ').trim(), rs = Math.min(c.rowSpan || 1, tb.rows.length - y), cs = Math.min(c.colSpan || 1, 200); for (let i = 0; i < rs; i++) for (let j = 0; j < cs; j++) { g[y + i] = g[y + i] || []; g[y + i][x + j] = i || j ? '' : v; } x += cs; }); }); return g.map((r) => Array.from(r, (c) => c || '')); });
      return { text: grids.map(toCsv).join('\r\n\r\n').replace(/\r/g, ''), stats: [['Tables found', tabs.length], ['Rows', grids.flat().length]] };
    } }), '.html,.htm,.txt,text/html'),
  'csv-to-sql': withFile(formTool({
    fields: [area('d', 'CSV with a header row', PEOPLE, 7), { id: 't', type: 'text', label: 'Table name', value: 'customers' }, { id: 'db', type: 'select', label: 'Database', value: 'my', options: [['my', 'MySQL / MariaDB'], ['pg', 'PostgreSQL / SQLite'], ['ms', 'SQL Server']] }, { id: 'c', type: 'select', label: 'Create the table too', value: 'y', options: [['y', 'Yes'], ['', 'No, only the rows']] }, { id: 'n', type: 'select', label: 'Empty cells', value: 'NULL', options: [['NULL', 'NULL'], ['', 'Empty text']] }],
    downloadName: 'import.sql', textLabel: 'SQL', textRows: 12,
    compute({ d, t, db, c, n }) {
      const rows = parseCsv(d); if (rows.length < 2) return null;
      const q = (x) => (db === 'my' ? '`' + x.replace(/`/g, '``') + '`' : db === 'ms' ? '[' + x.replace(/]/g, ']]') + ']' : '"' + x.replace(/"/g, '""') + '"');
      const head = rows[0].map((x, i) => x.trim().replace(/\s+/g, '_') || 'col' + (i + 1)), body = rows.slice(1);
      const types = head.map((_, i) => { const v = body.map((r) => (r[i] || '').trim()).filter(Boolean); return v.length && v.every((x) => /^-?(0|[1-9]\d{0,8})$/.test(x)) ? 'INT' : v.length && v.every((x) => /^-?(0|[1-9]\d{0,11})(\.\d{1,6})?$/.test(x)) ? 'DECIMAL(18,6)' : v.length && v.every((x) => /^\d{4}-\d{2}-\d{2}$/.test(x)) ? 'DATE' : v.some((x) => x.length > 255) ? (db === 'ms' ? 'NVARCHAR(MAX)' : 'TEXT') : (db === 'ms' ? 'N' : '') + 'VARCHAR(255)'; });
      const val = (x, i) => { x = (x || '').trim(); return x === '' ? (n || (/^(INT|DEC|DATE)/.test(types[i]) ? 'NULL' : "''")) : /^(INT|DEC)/.test(types[i]) ? x : (db === 'ms' ? 'N' : '') + "'" + (db === 'my' ? x.replace(/\\/g, '\\\\') : x).replace(/'/g, "''") + "'"; };
      const out = []; if (c) out.push('CREATE TABLE ' + q(t || 'my_table') + ' (\n' + head.map((x, i) => '  ' + q(x) + ' ' + types[i]).join(',\n') + '\n);');
      for (let i = 0; i < body.length; i += 500) out.push('INSERT INTO ' + q(t || 'my_table') + ' (' + head.map(q).join(', ') + ') VALUES\n' + body.slice(i, i + 500).map((r) => '  (' + head.map((_, k) => val(r[k], k)).join(', ') + ')').join(',\n') + ';');
      return { rows: [['Rows', body.length, true], ['Columns', head.length]], text: out.join('\n\n') };
    } }), '.csv,.tsv,.txt'),
  'csv-to-markdown-table': withFile(textTool({
    inputLabel: 'CSV or cells copied from Excel', outputLabel: 'Markdown', downloadName: 'table.md', sample: PEOPLE,
    options: [{ id: 'a', label: 'Align', choices: [['auto', 'Numbers right, text left'], ['l', 'Left'], ['c', 'Centre']] }],
    transform(t, o) {
      const r = parseCsv(t), w = Math.max(...r.map((x) => x.length)), g = r.map((x) => Array.from({ length: w }, (_, i) => (x[i] || '').trim().replace(/\|/g, '\\|').replace(/\n/g, '<br>')));
      const len = Array.from({ length: w }, (_, i) => Math.max(3, ...g.map((x) => x[i].length)));
      const right = len.map((_, i) => o.a === 'auto' && g.length > 1 && g.slice(1).every((x) => /^[-+]?[\d,.]*\d%?$/.test(x[i]) || x[i] === '') && g.slice(1).some((x) => x[i]));
      const line = (x) => '| ' + x.map((c, i) => (right[i] ? c.padStart(len[i]) : c.padEnd(len[i]))).join(' | ') + ' |';
      return { text: [line(g[0]), '| ' + len.map((n, i) => (o.a === 'c' ? ':' + '-'.repeat(n - 2) + ':' : right[i] ? '-'.repeat(n - 1) + ':' : '-'.repeat(n))).join(' | ') + ' |', ...g.slice(1).map(line)].join('\n'), stats: [['Rows', g.length - 1], ['Columns', w]] };
    } }), '.csv,.tsv,.txt'),
  'json-compare': (root) => {
    const a = h('textarea', { class: 'field mono', rows: 10, spellcheck: 'false' }), b = h('textarea', { class: 'field mono', rows: 10, spellcheck: 'false' }), out = h('textarea', { class: 'field mono', rows: 8, readonly: true, id: 'jc-out', 'aria-label': 'Differences' }), msg = h('div', { class: 'mt-3' });
    a.value = '{"name":"Phone","price":999,"tags":["new"]}'; b.value = '{"price":899,"name":"Phone","tags":["new","sale"]}';
    const run = () => {
      msg.textContent = ''; out.value = ''; const got = [];
      for (const [t, n] of [[a, 'first'], [b, 'second']]) { try { got.push(JSON.parse(t.value)); } catch (e) { msg.append(alertBox('error', 'The ' + n + ' box is not valid JSON: ' + e.message)); return; } }
      const d = diffJson(...got); out.value = d.join('\n'); msg.append(alertBox(d.length ? 'info' : 'success', d.length ? d.length + ' difference' + (d.length > 1 ? 's' : '') + '. The order of keys is ignored.' : 'Both are the same (the order of keys is ignored).'));
    };
    [a, b].forEach((t) => t.addEventListener('input', run));
    root.append(h('div', { class: 'grid gap-4 lg:grid-cols-2' }, lab('First JSON (old)', a), lab('Second JSON (new)', b)), msg, h('div', { class: 'mt-3' }, out), h('button', { type: 'button', class: 'btn btn-ghost mt-3', text: 'Copy differences', onclick: () => copy(out.value) }));
    run();
  },
  'json-to-typescript': withFile(textTool({
    inputLabel: 'JSON', outputLabel: 'TypeScript', downloadName: 'types.ts', sample: '{"id":1,"name":"Sara","address":{"city":"Dubai"},"orders":[{"id":9,"total":25.5},{"id":10,"note":"gift"}]}',
    options: [{ id: 'k', label: 'Style', choices: [['i', 'interface'], ['t', 'type']] }, { id: 'e', label: 'Export', choices: [['export ', 'Yes'], ['', 'No']] }],
    transform(t, o) {
      let v; try { v = JSON.parse(t); } catch (e) { throw new Error('This is not valid JSON: ' + e.message); }
      const out = new Map(), top = tsType(v, 'Root', out);
      const s = [...out].reverse().map(([n, b]) => o.e + (o.k === 'i' ? 'interface ' + n + ' {\n' + b + '\n}' : 'type ' + n + ' = {\n' + b + '\n};'));
      if (!out.has(top)) s.unshift(o.e + 'type RootData = ' + top + ';');
      return { text: s.join('\n\n'), stats: [['Types', out.size]] };
    } }), '.json,.txt'),
  'xml-formatter': withFile(textTool({
    inputLabel: 'XML', outputLabel: 'Result', downloadName: 'formatted.xml', downloadMime: 'application/xml', sample: '<?xml version="1.0"?><order id="7"><item qty="2">Falafel</item><note/></order>',
    options: [{ id: 'i', label: 'Format', choices: [['2', 'Indent 2 spaces'], ['4', 'Indent 4 spaces'], ['t', 'Indent with tabs'], ['', 'Minify to one line']] }],
    transform: (t, o) => { const s = xmlFormat(t, o.i); return { text: s, stats: [['Valid XML', 'yes'], ['Characters', s.length]] }; } }), '.xml,.svg,.rss,.gpx,.kml,.txt'),
  'jsonl-converter': withFile(textTool({
    inputLabel: 'JSON Lines or JSON array', outputLabel: 'Result', downloadName: 'converted.txt', sample: '{"id":1,"text":"hello"}\n{"id":2,"text":"world"}',
    options: [{ id: 'to', label: 'Convert to', choices: [['auto', 'The other format'], ['csv', 'CSV table']] }],
    transform(t, o) {
      let data, isArr = false;
      try { data = JSON.parse(t); isArr = Array.isArray(data); if (!isArr) data = [data]; } catch (e) { data = lines(t).map((l, i) => { if (!l.trim()) return undefined; try { return JSON.parse(l); } catch (x) { throw new Error('Line ' + (i + 1) + ' is not valid JSON: ' + x.message); } }).filter((x) => x !== undefined); }
      const keys = [...new Set(data.flatMap((r) => (r && typeof r === 'object' ? Object.keys(r) : [])))];
      return { text: o.to === 'csv' ? toCsv([keys, ...data.map((r) => keys.map((k) => { const v = (r || {})[k]; return v && typeof v === 'object' ? JSON.stringify(v) : v; }))]).replace(/\r/g, '') : isArr ? data.map((r) => JSON.stringify(r)).join('\n') : JSON.stringify(data, null, 2), stats: [['Records', data.length], ['Fields', keys.length]] };
    } }), '.jsonl,.ndjson,.json,.txt'),
  'htaccess-redirect-generator': withFile(formTool({
    fields: [area('l', 'Redirects, one per line: old address, new address', '/old-page, /new-page\nhttps://example.com/shop?id=12, /shop/red-shoes', 7), { id: 'c', type: 'select', label: 'Type', value: '301', options: [['301', '301 - moved for good (best for SEO)'], ['302', '302 - temporary']] }, { id: 's', type: 'select', label: 'Server', value: 'a', options: [['a', 'Apache / LiteSpeed (.htaccess)'], ['n', 'Nginx']] }],
    downloadName: 'redirects.txt', textLabel: 'Rules', textRows: 12,
    compute({ l, c, s }) {
      const bad = [], esc = (x) => x.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), out = []; let n = 0;
      lines(l).filter((x) => x.trim()).forEach((x) => {
        const p = x.trim().split(/\s*(?:,|\t|=>|\s)\s*/).filter(Boolean); let u; try { u = new URL(p[0], 'https://x.example'); } catch (e) {}
        if (p.length !== 2 || !u || !/^(https?:\/\/|\/)[^\s"]*$/.test(p[1])) { bad.push(x.trim()); return; }
        n++; const path = decodeURI(u.pathname).replace(/\/$/, ''), q = u.search.slice(1);
        if (s === 'a') { if (q) out.push('RewriteCond %{QUERY_STRING} ^' + esc(q) + '$'); out.push('RewriteRule ^' + esc(path.slice(1)).replace(/ /g, '\\ ') + '/?$ ' + p[1].replace(/%/g, '\\%') + (q && !p[1].includes('?') ? '?' : '') + ' [R=' + c + ',L' + (/%/.test(p[1]) ? ',NE' : '') + ']'); }
        else out.push(q ? '# with ?' + q + ': put inside location = ' + (path || '/') + ' { if ($args = "' + q + '") { return ' + c + ' ' + p[1] + '; } }' : 'location = ' + (path || '/') + ' { return ' + c + ' ' + p[1] + '; }');
      });
      if (!n) return null;
      return { rows: [['Redirects', n, true]], text: (s === 'a' ? 'RewriteEngine On\n' : '') + out.join('\n'), note: (bad.length ? 'Not understood: ' + bad.join(' | ') + '. ' : '') + (s === 'a' ? 'Paste near the top of .htaccess, above any WordPress block. Keep a copy of the old file first.' : 'Paste inside your server { } block, then test with nginx -t.') };
    } }), '.csv,.txt'),
  'px-to-rem-converter': formTool({
    fields: [{ id: 'px', label: 'Pixels', value: 24 }, { id: 'rem', label: 'Or rem', value: 1.5 }, { id: 'base', label: 'Root font size (px)', value: 16 }, area('css', 'Or paste CSS to convert every px value', '.card { padding: 24px 16px; font-size: 18px; border: 1px solid; }', 5)],
    textLabel: 'CSS in rem', textRows: 6,
    compute({ px, rem, base, css }) {
      if (!(base > 0)) return null; const r = (x) => String(+(x / base).toFixed(4));
      return { rows: [[(isFinite(px) ? px : '?') + ' px', isFinite(px) ? r(px) + ' rem' : '—', true], [(isFinite(rem) ? rem : '?') + ' rem', isFinite(rem) ? +(rem * base).toFixed(3) + ' px' : '—', true]], text: (css || '').replace(/(?<![\w#-])(-?\d*\.?\d+)px\b/g, (m, n) => (Math.abs(n) <= 1 ? m : r(+n) + 'rem')), note: 'Values of 1px and below stay in px, because thin borders should not scale.' };
    } }),
  'chmod-calculator': (root) => {
    const names = ['Owner', 'Group', 'Everyone else'], box = names.map(() => [4, 2, 1].map((v) => { const c = h('input', { type: 'checkbox' }); c.dataset.v = v; return c; }));
    const oct = field({ value: '755', maxlength: 4, class: 'field mono' }), sym = field({ readonly: true, class: 'field mono' }), cmd = field({ readonly: true, class: 'field mono' }), file = field({ value: 'file-or-folder' }), note = h('p', { class: 'hint mt-3' });
    const show = () => {
      const d = box.map((r) => r.reduce((s, c) => s + (c.checked ? +c.dataset.v : 0), 0)); sym.value = box.map((r) => r.map((c, i) => (c.checked ? 'rwx'[i] : '-')).join('')).join('');
      cmd.value = 'chmod ' + d.join('') + " '" + file.value.replace(/'/g, "'\\''") + "'"; note.textContent = d[2] & 2 ? 'Warning: everyone on the server can change this file. That is almost never needed on a website.' : { 755: 'Common for folders and scripts.', 644: 'Common for normal website files.', 600: 'Private: only the owner can read it. Good for keys and passwords.', 700: 'Private folder: only the owner can enter.' }[d.join('')] || '';
      return d.join('');
    };
    const read = () => { let v = oct.value.trim(); const m = v.match(/^[-d]?([r-][w-][x-]){3}$/); if (m) v = v.slice(-9).match(/.{3}/g).map((p) => (p[0] === 'r' ? 4 : 0) + (p[1] === 'w' ? 2 : 0) + (p[2] === 'x' ? 1 : 0)).join(''); if (!/^0?[0-7]{3}$/.test(v)) { note.textContent = 'Type three digits from 0 to 7, such as 644.'; return; } v.slice(-3).split('').forEach((d, i) => box[i].forEach((c) => { c.checked = !!(d & c.dataset.v); })); show(); };
    box.flat().forEach((c) => c.addEventListener('change', () => { oct.value = show(); })); oct.addEventListener('input', read); file.addEventListener('input', show); oct.removeAttribute('maxlength');
    root.append(h('div', { class: 'grid gap-3 sm:grid-cols-3' }, names.map((n, i) => h('fieldset', { class: 'card' }, h('legend', { class: 'font-semibold', text: n }), ['Read', 'Write', 'Execute / open'].map((t, j) => h('label', { class: 'mt-2 flex items-center gap-2 text-sm' }, box[i][j], t))))),
      h('div', { class: 'mt-4 grid gap-4 sm:grid-cols-2' }, lab('Number (or paste rwxr-xr-x)', oct), lab('Letters', sym), lab('File or folder', file), lab('Command', cmd)), h('button', { type: 'button', class: 'btn btn-primary mt-4', text: 'Copy command', onclick: () => copy(cmd.value) }), note);
    read();
  },
  'subnet-calculator': formTool({
    fields: [{ id: 'ip', type: 'text', label: 'IPv4 address with prefix or mask', value: '192.168.1.130/26', hint: 'For example 10.0.0.0/16 or 10.0.0.5 255.255.255.0' }, { id: 'split', type: 'select', label: 'Split into smaller networks', value: '0', options: [['0', 'No'], ['1', '2 networks'], ['2', '4 networks'], ['3', '8 networks'], ['4', '16 networks']] }],
    textLabel: 'Smaller networks', textRows: 6,
    compute({ ip, split }) {
      const toN = (s) => { const p = s.split('.').map(Number); return p.length === 4 && p.every((x) => Number.isInteger(x) && x >= 0 && x < 256) ? p.reduce((a, b) => a * 256 + b, 0) : NaN; }, toS = (n) => [24, 16, 8, 0].map((s) => Math.floor(n / 2 ** s) % 256).join('.');
      const m = ip.trim().match(/^([\d.]+)\s*(?:\/\s*|\s+)([\d.]+)$/); if (!m) return null;
      const a = toN(m[1]); let p = +m[2]; if (m[2].includes('.')) { const b = toN(m[2]).toString(2).padStart(32, '0'); if (!/^1*0*$/.test(b)) return null; p = b.split('1').length - 1; }
      if (!isFinite(a) || !Number.isInteger(p) || p < 0 || p > 32) return null;
      const n = 2 ** (32 - p), net = Math.floor(a / n) * n, last = net + n - 1, r = { rows: [['Network', toS(net) + '/' + p, true], ['Subnet mask', toS(2 ** 32 - n)], ['First usable', toS(p >= 31 ? net : net + 1)], ['Last usable', toS(p >= 31 ? last : last - 1)], ['Broadcast', p >= 31 ? 'none' : toS(last)], ['Usable addresses', (p >= 31 ? n : n - 2).toLocaleString('en-US')], ['Wildcard mask', toS(n - 1)], ['Address type', /^(10\.|192\.168\.|172\.(1[6-9]|2\d|3[01])\.)/.test(m[1]) ? 'Private' : /^127\./.test(m[1]) ? 'Loopback' : /^169\.254\./.test(m[1]) ? 'Link-local' : /^100\.(6[4-9]|[7-9]\d|1[01]\d|12[0-7])\./.test(m[1]) ? 'Carrier NAT' : 'Public or reserved']] };
      if (+split) { const q = p + +split; if (q > 32) r.note = 'This network is too small to split like that.'; else r.text = Array.from({ length: 2 ** +split }, (_, i) => { const s = net + i * 2 ** (32 - q), e = s + 2 ** (32 - q) - 1; return toS(s) + '/' + q + '   ' + toS(q >= 31 ? s : s + 1) + ' - ' + toS(q >= 31 ? e : e - 1); }).join('\n'); }
      return r;
    }, emptyText: 'Type an address such as 192.168.1.0/24.' }),
};
