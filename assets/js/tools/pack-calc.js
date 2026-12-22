/** pack-calc.js - small calculators. Each entry is slug -> mount(root). */
import { formTool, money, num, pct } from './shared/form-tool.js';

const ok = (...n) => n.every((x) => isFinite(x));
const pos = (...n) => n.every((x) => isFinite(x) && x > 0);
const today = () => { const d = new Date(); return new Date(d - d.getTimezoneOffset() * 6e4).toISOString().slice(0, 10); };
const hm = (min) => (min < 0 ? '-' : '') + Math.floor(Math.abs(min) / 60) + ':' + String(Math.round(Math.abs(min) % 60)).padStart(2, '0');
const human = (s) => { if (s < 1) return 'under a second'; const d = Math.floor(s / 86400), h = Math.floor(s % 86400 / 3600), m = Math.floor(s % 3600 / 60); return [d && d + ' d', h && h + ' h', m && m + ' min', !d && !h && Math.round(s % 60) + ' s'].filter(Boolean).join(' '); };
const size = (mb) => (mb >= 1e6 ? num(mb / 1e6) + ' TB' : mb >= 1e3 ? num(mb / 1e3) + ' GB' : num(mb) + ' MB');

/** "1:30", "1:30:15", "2h 15m", "45m", "1.5h", "-0:20" -> seconds, or NaN */
export function duration(t) {
  let s = t.trim().toLowerCase(), sign = 1;
  if (/^[-–]/.test(s)) { sign = -1; s = s.slice(1).trim(); } else s = s.replace(/^\+\s*/, '');
  let m = s.match(/^(\d+):([0-5]?\d)(?::([0-5]?\d))?$/);
  if (m) return sign * (m[1] * 3600 + m[2] * 60 + (+m[3] || 0));
  m = s.match(/^(?:([\d.]+)\s*h(?:ours?|rs?)?)?\s*(?:([\d.]+)\s*m(?:in(?:ute)?s?)?)?\s*(?:([\d.]+)\s*s(?:ec(?:ond)?s?)?)?$/);
  return m && (m[1] || m[2] || m[3]) ? sign * ((+m[1] || 0) * 3600 + (+m[2] || 0) * 60 + (+m[3] || 0)) : NaN;
}
/** "9:00", "5.30pm", "17" -> minutes after midnight */
export function clock(t) {
  const m = t.trim().toLowerCase().match(/^(\d{1,2})(?:[:.](\d{2}))?\s*(am|pm)?$/);
  if (!m || +m[1] > 24 || +(m[2] || 0) > 59 || (m[3] && (+m[1] > 12 || +m[1] === 0))) return NaN;
  let h = +m[1]; if (m[3]) h = h % 12 + (m[3] === 'pm' ? 12 : 0);
  return h * 60 + +(m[2] || 0);
}

const ONES = 'zero one two three four five six seven eight nine ten eleven twelve thirteen fourteen fifteen sixteen seventeen eighteen nineteen'.split(' ');
const TENS = '  twenty thirty forty fifty sixty seventy eighty ninety'.split(' ');
export function words(n) { // n: BigInt
  if (n < 20n) return ONES[Number(n)];
  if (n < 100n) return TENS[Number(n / 10n)] + (n % 10n ? '-' + ONES[Number(n % 10n)] : '');
  if (n < 1000n) return ONES[Number(n / 100n)] + ' hundred' + (n % 100n ? ' and ' + words(n % 100n) : '');
  for (const [v, w] of [[10n ** 12n, 'trillion'], [10n ** 9n, 'billion'], [10n ** 6n, 'million'], [1000n, 'thousand']]) {
    if (n >= v) return words(n / v) + ' ' + w + (n % v ? (n % v < 100n ? ' and ' : ' ') + words(n % v) : '');
  }
}
const CUR = { AED: ['UAE dirhams', 'fils', 2], SAR: ['Saudi riyals', 'halalas', 2], QAR: ['Qatari riyals', 'dirhams', 2], KWD: ['Kuwaiti dinars', 'fils', 3], BHD: ['Bahraini dinars', 'fils', 3], OMR: ['Omani rials', 'baisa', 3], USD: ['US dollars', 'cents', 2], EUR: ['euros', 'cents', 2], GBP: ['pounds sterling', 'pence', 2], INR: ['Indian rupees', 'paise', 2], PKR: ['Pakistani rupees', 'paisa', 2], LKR: ['Sri Lankan rupees', 'cents', 2], PHP: ['Philippine pesos', 'centavos', 2] };

const hijri = (d) => { const p = Object.fromEntries(new Intl.DateTimeFormat('en-u-ca-islamic-umalqura-nu-latn', { timeZone: 'UTC', day: 'numeric', month: 'numeric', year: 'numeric' }).formatToParts(d).map((x) => [x.type, parseInt(x.value, 10)])); return [p.year, p.month, p.day]; };
const HM = ['Muharram', 'Safar', 'Rabi al-Awwal', 'Rabi al-Thani', 'Jumada al-Awwal', 'Jumada al-Thani', 'Rajab', 'Shaban', 'Ramadan', 'Shawwal', 'Dhu al-Qadah', 'Dhu al-Hijjah'];
const longDate = (d) => d.toLocaleDateString('en-GB', { timeZone: 'UTC', weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' });
export function fromHijri(y, m, d) {
  let t = Date.UTC(622, 6, 19) + ((y - 1) * 354.36707 + (m - 1) * 29.53 + d - 1) * 864e5;
  t = Math.floor(t / 864e5) * 864e5;
  for (let i = -6; i <= 6; i++) { const x = new Date(t + i * 864e5), k = hijri(x); if (k[0] === y && k[1] === m && k[2] === d) return x; }
  return null;
}

export const tools = {
  'time-duration-calculator': formTool({
    fields: [{ id: 'list', type: 'textarea', rows: 8, label: 'Times to add, one per line', value: '1:30\n0:45\n2h 15m\n-0:20', hint: 'Write 1:30 (hours:minutes), 1:30:15, 2h 15m or 45m. Put a minus in front to subtract.' }, { id: 'rate', label: 'Pay per hour (optional)', value: '' }],
    compute({ list, rate }) {
      const lines = list.split('\n').filter((l) => l.trim()), bad = lines.filter((l) => !isFinite(duration(l)));
      if (!lines.length) return null;
      const s = lines.map(duration).filter(isFinite).reduce((a, b) => a + b, 0), a = Math.abs(s), p = (x) => String(x).padStart(2, '0');
      const rows = [['Total (h:mm:ss)', (s < 0 ? '-' : '') + Math.floor(a / 3600) + ':' + p(Math.floor(a % 3600 / 60)) + ':' + p(Math.round(a % 60)), true], ['Decimal hours', num(s / 3600, 4)], ['Minutes', num(s / 60)], ['Average per line', hm(s / 60 / Math.max(1, lines.length - bad.length))]];
      if (isFinite(rate)) rows.push(['Pay', money(s / 3600 * rate)]);
      return { rows, note: bad.length ? 'Not understood and left out: ' + bad.join(', ') : '' };
    } }),
  'time-card-calculator': formTool({
    fields: [{ id: 'days', type: 'textarea', rows: 8, label: 'One shift per line: start - end, break minutes', value: 'Mon 9:00 - 17:30, 30\nTue 9:00 - 18:15, 30\nWed 14:00 - 23:00, 45\nThu 22:00 - 6:00, 30', hint: 'The day name and break are optional. Shifts past midnight work. You can also write 9am - 5:30pm.' }, { id: 'rate', label: 'Pay per hour (optional)', value: 25 }, { id: 'limit', label: 'Weekly hours before overtime (optional)', value: 48 }, { id: 'extra', label: 'Overtime pay (x normal)', value: 1.25 }],
    compute({ days, rate, limit, extra }) {
      let total = 0; const bad = [], out = [];
      days.split('\n').filter((l) => l.trim()).forEach((l) => {
        const m = l.match(/^\s*(\D*?)\s*(\d{1,2}(?:[:.]\d{2})?\s*(?:am|pm)?)\s*(?:-|–|to)\s*(\d{1,2}(?:[:.]\d{2})?\s*(?:am|pm)?)\s*(?:,\s*(\d+)\s*(?:m|min)?)?\s*$/i);
        const a = m ? clock(m[2]) : NaN, b = m ? clock(m[3]) : NaN;
        if (!ok(a, b)) { bad.push(l.trim()); return; }
        const w = Math.max(0, (b - a + 1440) % 1440 - (+m[4] || 0)); total += w; out.push((m[1] || 'Shift ' + (out.length + 1)) + ': ' + hm(w));
      });
      if (!out.length) return null;
      const ot = isFinite(limit) ? Math.max(0, total - limit * 60) : 0;
      const rows = [['Total hours', hm(total), true], ['Decimal hours', num(total / 60)], ['Normal hours', hm(total - ot)], ['Overtime', hm(ot)]];
      if (isFinite(rate)) rows.push(['Total pay', money((total - ot) / 60 * rate + ot / 60 * rate * (isFinite(extra) ? extra : 1)), true]);
      return { rows, text: out.join('\n'), note: bad.length ? 'Not understood and left out: ' + bad.join(' | ') : '' };
    }, textLabel: 'Hours per shift', textRows: 5 }),
  'date-difference-calculator': formTool({
    fields: [{ id: 'a', type: 'date', label: 'From', value: today() }, { id: 'b', type: 'date', label: 'To', value: (new Date().getFullYear() + 1) + '-01-01' }, { id: 'inc', type: 'select', label: 'Count the last day too?', value: '0', options: [['0', 'No (nights, age, countdown)'], ['1', 'Yes (leave, rental days)']] }, { id: 'add', label: 'Or: add this many days to "From"', value: 90 }],
    compute({ a, b, inc, add }) {
      if (!a || !b) return null;
      let x = new Date(a + 'T00:00Z'), y = new Date(b + 'T00:00Z'); if (isNaN(x) || isNaN(y)) return null;
      const start = x, back = y < x; if (back) [x, y] = [y, x];
      const days = Math.round((y - x) / 864e5) + +inc, e = new Date(y.getTime() + inc * 864e5);
      let mo = (e.getUTCFullYear() - x.getUTCFullYear()) * 12 + e.getUTCMonth() - x.getUTCMonth();
      const step = (n) => { const d = new Date(Date.UTC(x.getUTCFullYear(), x.getUTCMonth() + n, 1)); d.setUTCDate(Math.min(x.getUTCDate(), new Date(Date.UTC(d.getUTCFullYear(), d.getUTCMonth() + 1, 0)).getUTCDate())); return d; };
      if (step(mo) > e) mo--;
      const rows = [['Days', num(days, 0), true], ['Years, months, days', Math.floor(mo / 12) + ' y ' + mo % 12 + ' m ' + Math.round((e - step(mo)) / 864e5) + ' d'], ['Weeks and days', Math.floor(days / 7) + ' w ' + days % 7 + ' d'], ['Hours', num(days * 24, 0)]];
      if (isFinite(add) && Math.abs(add) < 1e6) rows.push(['"From" plus ' + add + ' days', longDate(new Date(start.getTime() + Math.round(add) * 864e5))]);
      return { rows, note: back ? 'The "To" date is before the "From" date, so this is how long ago it was.' : '' };
    } }),
  'cbm-calculator': formTool({
    fields: [{ id: 'l', label: 'Length of one box (cm)', value: 60 }, { id: 'w', label: 'Width (cm)', value: 40 }, { id: 'h', label: 'Height (cm)', value: 40 }, { id: 'q', label: 'Number of boxes', value: 50 }, { id: 'kg', label: 'Weight of one box (kg)', value: 12 }, { id: 'rate', label: 'Freight price per CBM (optional)', value: '' }],
    compute({ l, w, h, q, kg, rate }) {
      if (!pos(l, w, h, q)) return null;
      const one = l * w * h / 1e6, c = one * q, t = isFinite(kg) ? kg * q : 0, wm = Math.max(c, t / 1000);
      const rows = [['Total volume', num(c, 3) + ' CBM', true], ['One box', num(one, 4) + ' CBM'], ['Cubic feet', num(c * 35.3147, 1)], ['Total weight', num(t, 1) + ' kg'], ['Charged by sea (W/M)', num(wm, 3) + (t / 1000 > c ? ' (by weight)' : ' (by volume)')], ['Share of a 20 ft container', pct(c / 28 * 100, 0)], ['Share of a 40 ft container', pct(c / 58 * 100, 0)]];
      if (isFinite(rate)) rows.push(['Freight estimate', money(rate * wm)]);
      return { rows, note: 'Container shares use about 28 CBM (20 ft) and 58 CBM (40 ft) of real loading space, because boxes never fill a container perfectly.' };
    } }),
  'volumetric-weight-calculator': formTool({
    fields: [{ id: 'l', label: 'Length (cm)', value: 50 }, { id: 'w', label: 'Width (cm)', value: 40 }, { id: 'h', label: 'Height (cm)', value: 30 }, { id: 'kg', label: 'Weight on the scale (kg)', value: 8 }, { id: 'q', label: 'Number of parcels', value: 1 }, { id: 'd', type: 'select', label: 'Divisor', value: '5000', options: [['5000', '5000 (most express couriers)'], ['6000', '6000 (air freight)'], ['4000', '4000 (some road services)'], ['3000', '3000 (some road services)']] }],
    compute({ l, w, h, kg, q, d }) {
      if (!pos(l, w, h, q) || !ok(kg)) return null;
      const v = l * w * h / d, up = (x) => Math.ceil(x * 2 - 1e-9) / 2, c = up(Math.max(v, kg));
      return { rows: [['You pay for', num(c * q, 1) + ' kg', true], ['Volumetric weight', num(v * q) + ' kg'], ['Real weight', num(kg * q) + ' kg'], ['Charged by', v > kg ? 'size' : 'weight']], note: v > kg ? 'Size decides the price. Cutting the height to ' + num(Math.max(1, kg * d / (l * w)), 1) + ' cm would bring it down to the real weight.' : 'Weight decides the price, so a smaller box would not make it cheaper.' };
    }, footer: 'Rounded up to the next half kilo, as most couriers do. Check your courier\'s own divisor and rounding.' }),
  'paper-weight-calculator': formTool({
    fields: [{ id: 'size', type: 'select', label: 'Paper size', value: '210x297', options: [['210x297', 'A4'], ['297x420', 'A3'], ['148x210', 'A5'], ['105x148', 'A6'], ['85x55', 'Business card (85 x 55 mm)'], ['99x210', 'DL flyer (99 x 210 mm)'], ['216x279', 'US Letter'], ['0', 'Custom size below']] }, { id: 'gsm', label: 'Paper thickness (gsm)', value: 80 }, { id: 'n', label: 'Number of sheets', value: 500 }, { id: 'w', label: 'Custom width (mm)', value: 200 }, { id: 'h', label: 'Custom height (mm)', value: 200 }],
    compute({ size: s, gsm, n, w, h }) {
      if (s !== '0') [w, h] = s.split('x').map(Number);
      if (!pos(gsm, n, w, h)) return null;
      const g = w * h / 1e6 * gsm;
      return { rows: [['Total weight', g * n >= 1000 ? num(g * n / 1000, 3) + ' kg' : num(g * n, 1) + ' g', true], ['One sheet', num(g, 2) + ' g'], ['Paper area', num(w * h / 1e6 * n, 2) + ' m²'], ['Sheets in 1 kg', num(Math.floor(1000 / g), 0)]], note: 'Add the box, the envelope and heavy ink or lamination separately.' };
    } }),
  'cctv-storage-calculator': formTool({
    fields: [{ id: 'c', label: 'Number of cameras', value: 8 }, { id: 'res', type: 'select', label: 'Camera quality (typical bitrate)', value: '4', options: [['2', '2 MP / 1080p, H.265 - 2 Mbps'], ['4', '2 MP / 1080p, H.264 - 4 Mbps'], ['3', '4 MP, H.265 - 3 Mbps'], ['6', '4 MP, H.264 - 6 Mbps'], ['8', '8 MP / 4K, H.265 - 8 Mbps'], ['16', '8 MP / 4K, H.264 - 16 Mbps'], ['0', 'My own bitrate below']] }, { id: 'own', label: 'Own bitrate (Mbps)', value: 5 }, { id: 'hrs', label: 'Hours recorded per day', value: 24 }, { id: 'd', label: 'Days to keep', value: 31 }, { id: 'motion', label: 'Share of time recorded (%)', value: 100, hint: '100 for continuous. 30 to 50 is common for motion-only recording.' }],
    compute({ c, res, own, hrs, d, motion }) {
      const b = +res || own; if (!pos(c, b, hrs, d, motion) || hrs > 24) return null;
      const mb = c * b / 8 * 3600 * hrs * d * Math.min(100, motion) / 100;
      return { rows: [['Storage needed', size(mb), true], ['With 10% spare', size(mb * 1.1)], ['Per camera per day', size(mb / c / d)], ['Network load', num(c * b, 1) + ' Mbps'], ['Buy at least', [1, 2, 4, 6, 8, 10, 12, 16, 20, 24].map((t) => [t, t * 0.93e6]).filter(([, m]) => m >= mb * 1.1).map(([t]) => t + ' TB disk')[0] || Math.ceil(mb * 1.1 / (8 * 0.93e6)) + ' x 8 TB disks']], note: 'Real bitrates change with the scene and settings. Your recorder shows the exact figure for each camera.' };
    } }),
  'video-file-size-calculator': formTool({
    fields: [{ id: 'm', label: 'Length (minutes)', value: 10 }, { id: 'v', label: 'Video bitrate (Mbps)', value: 8, hint: 'Typical H.264: 1080p 8, 1440p 16, 4K 35 to 45.' }, { id: 'a', label: 'Audio bitrate (kbps)', value: 192 }, { id: 'max', label: 'Or: size limit to stay under (MB)', value: 100 }],
    compute({ m, v, a, max }) {
      if (!pos(m, v) || !ok(a)) return null;
      const t = v + a / 1000, rows = [['File size', size(t / 8 * 60 * m), true], ['Per minute', size(t / 8 * 60)], ['Per hour', size(t / 8 * 3600)]];
      if (pos(max)) { const b = max * 8 / (m * 60) - a / 1000; rows.push(['Bitrate to stay under ' + num(max) + ' MB', b > 0 ? num(b * 0.98, 2) + ' Mbps' : 'Not possible: shorten the video'], ['Minutes that fit in ' + num(max) + ' MB', num(max * 8 / t / 60, 1)]); }
      return { rows };
    } }),
  'download-time-calculator': formTool({
    fields: [{ id: 's', label: 'File size', value: 50 }, { id: 'u', type: 'select', label: 'Unit', value: '1000', options: [['1', 'MB'], ['1000', 'GB'], ['1000000', 'TB']] }, { id: 'v', label: 'Connection speed (Mbps)', value: 100 }, { id: 'e', label: 'Real speed you get (%)', value: 85, hint: 'Wi-Fi and busy servers rarely reach 100%.' }],
    compute({ s, u, v, e }) {
      if (!pos(s, v, e)) return null;
      const mb = s * u, t = (x) => human(mb * 8 / (x * e / 100));
      return { rows: [['Download time', t(v), true], ['Real speed', num(v * e / 100 / 8, 1) + ' MB per second'], ['On 25 Mbps', t(25)], ['On 250 Mbps', t(250)], ['On 500 Mbps', t(500)], ['On 1 Gbps', t(1000)]] };
    } }),
  'screen-ppi-calculator': formTool({
    fields: [{ id: 'w', label: 'Pixels across', value: 1920 }, { id: 'h', label: 'Pixels down', value: 1080 }, { id: 'd', label: 'Screen diagonal (inches)', value: 24 }],
    compute({ w, h, d }) {
      if (!pos(w, h, d)) return null;
      const p = Math.hypot(w, h) / d;
      return { rows: [['Pixel density', num(p, 1) + ' PPI', true], ['Screen width', num(w / p * 2.54, 1) + ' cm'], ['Screen height', num(h / p * 2.54, 1) + ' cm'], ['Pixel size', num(25.4 / p, 3) + ' mm'], ['Total pixels', num(w * h / 1e6, 2) + ' megapixels'], ['Pixels disappear from', num(3437.75 / p * 2.54, 0) + ' cm away']], note: '"Pixels disappear" is the distance where normal 20/20 eyesight stops seeing single pixels.' };
    } }),
  'tile-calculator': formTool({
    fields: [{ id: 'l', label: 'Floor or wall length (m)', value: 4 }, { id: 'w', label: 'Width or height (m)', value: 3 }, { id: 'tl', label: 'Tile length (cm)', value: 60 }, { id: 'tw', label: 'Tile width (cm)', value: 60 }, { id: 'waste', label: 'Extra for cuts and breakage (%)', value: 10, hint: '10% for straight laying, 15% for diagonal or herringbone.' }, { id: 'box', label: 'Tiles in one box', value: 4 }, { id: 'price', label: 'Price per box (optional)', value: '' }],
    compute({ l, w, tl, tw, waste, box, price }) {
      if (!pos(l, w, tl, tw) || !ok(waste)) return null;
      const area = l * w, tile = tl * tw / 1e4, n = Math.ceil(area * (1 + waste / 100) / tile - 1e-9), rows = [['Tiles to buy', num(n, 0), true], ['Area', num(area) + ' m²'], ['Tiles without extra', num(Math.ceil(area / tile - 1e-9), 0)]];
      if (pos(box)) { const b = Math.ceil(n / box); rows.push(['Boxes', num(b, 0), true]); if (isFinite(price)) rows.push(['Cost', money(b * price)]); }
      return { rows };
    } }),
  'paint-calculator': formTool({
    fields: [{ id: 'l', label: 'Room length (m)', value: 5 }, { id: 'w', label: 'Room width (m)', value: 4 }, { id: 'h', label: 'Wall height (m)', value: 2.8 }, { id: 'doors', label: 'Doors', value: 1 }, { id: 'win', label: 'Windows', value: 1 }, { id: 'coats', label: 'Coats', value: 2 }, { id: 'cov', label: 'Coverage on the tin (m² per litre)', value: 10 }, { id: 'ceil', type: 'select', label: 'Paint the ceiling?', value: '0', options: [['0', 'No'], ['1', 'Yes']] }],
    compute({ l, w, h, doors, win, coats, cov, ceil }) {
      if (!pos(l, w, h, coats, cov)) return null;
      const a = Math.max(0, 2 * (l + w) * h - (doors || 0) * 1.9 - (win || 0) * 1.5) + (+ceil ? l * w : 0), t = a * coats / cov;
      return { rows: [['Paint needed', num(t, 1) + ' litres', true], ['With 10% spare', num(t * 1.1, 1) + ' litres'], ['Area to paint', num(a, 1) + ' m²'], ['Area for all coats', num(a * coats, 1) + ' m²']], note: 'Counts 1.9 m² for each door and 1.5 m² for each window. Rough or new plaster can soak up a third more.' };
    } }),
  'unit-price-calculator': formTool({
    fields: [{ id: 'list', type: 'textarea', rows: 6, label: 'One product per line: name, price, amount', value: 'Small bottle, 12.50, 500 ml\nBig bottle, 21.95, 1 l\nTwin pack, 39, 2 x 1 l', hint: 'Amounts: g, kg, ml, l, m, cm, or a plain count such as 12. Packs: 2 x 1 l.' }],
    compute({ list }) {
      const U = { g: ['kg', 1e-3], kg: ['kg', 1], ml: ['l', 1e-3], cl: ['l', 1e-2], l: ['l', 1], cm: ['m', 1e-2], m: ['m', 1], '': ['piece', 1] };
      const bad = [], items = [];
      list.split('\n').filter((x) => x.trim()).forEach((line) => {
        const m = line.match(/^(.*?)[,;]\s*([\d.]+)\s*[,;]\s*(?:([\d.]+)\s*[x*×]\s*)?([\d.]+)\s*([a-z]*)\s*$/i), u = m && U[m[5].toLowerCase().replace(/^(lt|ltr|litres?|liters?)$/, 'l').replace(/^(pcs?|pieces?)$/, '')];
        if (!u || !(+m[4] > 0) || (m[3] && !(+m[3] > 0))) { bad.push(line.trim()); return; }
        items.push({ name: m[1].trim(), unit: u[0], p: +m[2] / ((+m[3] || 1) * m[4] * u[1]) });
      });
      if (!items.length) return null;
      const mixed = new Set(items.map((i) => i.unit)).size > 1; items.sort((a, b) => a.p - b.p);
      return { rows: items.map((i, k) => [(k === 0 && !mixed ? '★ Cheapest: ' : '') + i.name, money(i.p) + ' per ' + i.unit + (k && !mixed && items[0].p > 0 ? ' (+' + num((i.p / items[0].p - 1) * 100, 0) + '%)' : ''), k === 0 && !mixed]), note: [mixed ? 'These products use different units, so they cannot be ranked against each other.' : '', bad.length ? 'Not understood: ' + bad.join(' | ') : ''].filter(Boolean).join(' ') };
    } }),
  'final-grade-calculator': formTool({
    fields: [{ id: 'now', label: 'Your grade so far (%)', value: 74 }, { id: 'weight', label: 'The final exam counts for (%)', value: 40 }, { id: 'goal', label: 'Grade you want (%)', value: 80 }],
    compute({ now, weight, goal }) {
      if (!ok(now, goal) || !pos(weight) || weight > 100) return null;
      const w = weight / 100, need = (goal - now * (1 - w)) / w, at = (x) => pct(now * (1 - w) + x * w, 1);
      return { rows: [['You need on the final', pct(Math.max(0, need), 1), true], ['If you score 50%', at(50)], ['If you score 70%', at(70)], ['If you score 90%', at(90)], ['Highest possible', at(100)]], note: need > 100 ? 'That goal is out of reach with this exam alone. Ask about extra credit or a resit.' : need <= 0 ? 'You already have this grade, whatever happens in the exam.' : '' };
    } }),
  '3d-print-cost-calculator': formTool({
    fields: [{ id: 'g', label: 'Filament used (g)', value: 85 }, { id: 'kg', label: 'Filament price per kg', value: 75 }, { id: 'hrs', label: 'Print time (hours)', value: 6 }, { id: 'watt', label: 'Printer power (W)', value: 120 }, { id: 'kwh', label: 'Electricity price per kWh', value: 0.38 }, { id: 'wear', label: 'Printer wear per hour', value: 1 }, { id: 'work', label: 'Your work (hours x rate)', value: 15, hint: 'Setup, removing supports, sanding.' }, { id: 'fail', label: 'Failed prints (%)', value: 8 }, { id: 'profit', label: 'Profit on top (%)', value: 40 }],
    compute(v) {
      if (!ok(...Object.values(v)) || v.fail >= 100) return null;
      const mat = v.g / 1000 * v.kg, el = v.hrs * v.watt / 1000 * v.kwh, run = (mat + el + v.hrs * v.wear) / (1 - v.fail / 100), cost = run + v.work;
      return { rows: [['Price to charge', money(cost * (1 + v.profit / 100)), true], ['Your cost', money(cost)], ['Filament', money(mat)], ['Electricity', money(el)], ['Printer wear', money(v.hrs * v.wear)], ['Cost of failed prints', money(run - mat - el - v.hrs * v.wear)]] };
    } }),
  'hijri-date-converter': formTool({
    fields: [{ id: 'g', type: 'date', label: 'Gregorian date', value: today() }, { id: 'y', label: 'Or Hijri year', value: hijri(new Date())[0] }, { id: 'm', type: 'select', label: 'Hijri month', value: String(hijri(new Date())[1]), options: HM.map((x, i) => [String(i + 1), (i + 1) + '. ' + x]) }, { id: 'd', label: 'Hijri day', value: hijri(new Date())[2] }],
    compute({ g, y, m, d }) {
      const rows = [], x = g ? new Date(g + 'T00:00Z') : null;
      if (x && !isNaN(x)) { const k = hijri(x); rows.push([longDate(x) + ' is', k[2] + ' ' + HM[k[1] - 1] + ' ' + k[0] + ' AH', true]); }
      const r = Number.isInteger(y) && y >= 1318 && y <= 1500 ? fromHijri(y, +m, d) : null;
      rows.push([d + ' ' + HM[m - 1] + ' ' + y + ' AH is', r ? longDate(r) : 'not a date in this calendar', true]);
      return { rows, note: 'Uses the official Umm al-Qura calendar of Saudi Arabia. Ramadan, Eid and other religious dates follow moon sighting and can be a day earlier or later.' };
    } }),
  'amount-in-words': formTool({
    fields: [{ id: 'n', type: 'text', label: 'Amount', value: '12,345.50' }, { id: 'c', type: 'select', label: 'Currency', value: 'AED', options: Object.entries(CUR).map(([k, v]) => [k, k + ' - ' + v[0]]) }],
    textRows: 3, textLabel: 'Words for the cheque',
    compute({ n, c }) {
      const [main, sub, dec] = CUR[c], m = n.replace(/[,\s]/g, '').match(/^(\d{1,15})(?:\.(\d*))?$/);
      if (!m) return null;
      let f = (m[2] || '').padEnd(dec + 1, '0'); let small = BigInt(f.slice(0, dec)) + (f[dec] >= '5' ? 1n : 0n), big = BigInt(m[1]);
      if (small === 10n ** BigInt(dec)) { small = 0n; big++; }
      const s = main + ' ' + words(big) + (small ? ' and ' + words(small) + ' ' + sub : '') + ' only';
      return { rows: [['In numbers', c + ' ' + big.toLocaleString('en-US') + '.' + String(small).padStart(dec, '0')]], text: s[0].toUpperCase() + s.slice(1) + '\n' + s.toUpperCase(), note: (m[2] || '').length > dec ? 'Rounded to ' + dec + ' decimals.' : '' };
    }, emptyText: 'Type an amount such as 12,345.50.' }),
};
