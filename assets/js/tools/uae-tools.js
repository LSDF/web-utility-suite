/**
 * assets/js/tools/uae-tools.js - UAE work, rent, bills and money tools. slug -> mount(root).
 * Rules used (checked 24 Dec 2026):
 *  - Federal Decree-Law 33 of 2021: overtime art. 19, annual leave art. 29, maternity art. 30, gratuity art. 51
 *  - Dubai Decree 43 of 2013: rent increase caps
 *  - DEWA residential slab tariff; Dubai sewerage fee 2 fils/gallon in 2026, 2.8 in 2027
 *  - Central Bank of the UAE: debt burden ratio 50% (30% for retired people), personal loan up to 20 salaries and 48 months
 */
import { h, field, select, btn, alertBox } from '../core/dom.js';
import { calc, cash, fmt, per, mountDef } from './shared/kit.js';

const DAY = 864e5;
const aed = (n) => 'AED ' + cash(n);
const T = (s) => { const t = Date.parse(s + 'T00:00:00Z'); return isNaN(t) ? null : t; };
const iso = (t) => new Date(t).toISOString().slice(0, 10);
const nice = (t) => new Date(t).toLocaleDateString('en-GB', { weekday: 'short', day: 'numeric', month: 'short', year: 'numeric', timeZone: 'UTC' });
/** Today in the UAE, whatever the device clock's zone is. */
const today = iso(Date.now() + 4 * 36e5);
const back = (days) => iso(T(today) - days * DAY);
const round = (n, d = 2) => Math.round((n + Number.EPSILON) * 10 ** d) / 10 ** d;

/** Whole months between two dates. */
export function months(a, b) {
  const x = new Date(a), y = new Date(b);
  let m = (y.getUTCFullYear() - x.getUTCFullYear()) * 12 + y.getUTCMonth() - x.getUTCMonth();
  if (y.getUTCDate() < x.getUTCDate()) m--;
  return Math.max(0, m);
}
/** Leave earned: none before 6 months, 2 days a month up to a year, then 30 days a year pro rata. */
export function leaveEarned(a, b) {
  const end = b + DAY, m = months(a, end); // the last day counts as worked
  if (m < 6) return 0;
  return m < 12 ? m * 2 : (end - a) / DAY / 365.25 * 30;
}
export function gratuity(basic, days) {
  const y = days / 365;
  if (y < 1) return 0;
  return Math.min(basic / 30 * (21 * Math.min(y, 5) + 30 * Math.max(0, y - 5)), basic * 24);
}
export function rentCap(now, avg) {
  const below = (avg - now) / avg * 100;
  return { below, pct: below <= 10 ? 0 : below <= 20 ? 5 : below <= 30 ? 10 : below <= 40 ? 15 : 20 };
}
export function slab(units, steps) {
  let left = units, from = 0, sum = 0;
  for (const [to, rate] of steps) { const u = Math.max(0, Math.min(left, to - from)); sum += u * rate; left -= u; from = to; }
  return sum;
}
const POWER = [[2000, 0.23], [4000, 0.28], [6000, 0.32], [Infinity, 0.38]];
const WATER = [[27, 7.70], [54, 8.80], [Infinity, 10.12]];
const GALLONS = 219.969; // imperial gallons in a cubic metre

export const defs = [
  calc('uae-final-settlement-calculator', 'UAE Final Settlement Calculator', '',
    `s!date:Joining date=${back(1200)};e!date:Last working day=${today};b:Basic salary per month (AED)=5000;g:Total salary per month (AED)=8000;w:Days worked but not yet paid=15;l:Unused annual leave days=12;n:Notice period not worked=none[none|Not applicable,paid|Employer ends it early and pays me,owed|I leave early and pay the employer];d:Notice days not worked=0;o:Other money owed to you (AED)=0;x:Loans and other deductions (AED)=0`,
    (v) => {
      const a = T(v.s), b = T(v.e);
      if (a === null || b === null || b < a || v.g < v.b) return { Result: v.g < v.b ? 'The total salary cannot be smaller than the basic salary.' : 'The last working day must be after the joining date.' };
      const days = (b - a) / DAY + 1, gr = gratuity(v.b, days), pay = v.g / 30 * v.w, lv = v.b / 30 * v.l, nt = v.n === 'none' ? 0 : v.g / 30 * v.d * (v.n === 'paid' ? 1 : -1);
      return { 'Estimated final settlement': aed(gr + pay + lv + nt + v.o - v.x), 'Service': fmt(round(days / 365, 2)) + ' years', 'End-of-service gratuity': aed(gr), 'Salary for days worked': aed(pay), 'Unused leave': aed(lv), 'Notice pay': aed(nt),
        _text: [`Gratuity: ${days < 365 ? 'none, because service is under one year' : `21 days of basic salary a year for the first 5 years, 30 days a year after that`} = ${aed(gr)}`, `Salary: ${aed(v.g)} / 30 x ${v.w} days = ${aed(pay)}`, `Leave: ${aed(v.b)} / 30 x ${v.l} days = ${aed(lv)}`, `Notice: ${aed(nt)}`, `Other: ${aed(v.o)}`, `Deductions: -${aed(v.x)}`, `Total: ${aed(gr + pay + lv + nt + v.o - v.x)}`].join('\n') };
    }, 'For private-sector staff on the UAE Labour Law. DIFC and ADGM companies and domestic workers have different rules. Employers in a workplace savings scheme do not pay normal gratuity for the time in the scheme.'),

  calc('uae-leave-salary-calculator', 'UAE Leave Salary Calculator', '',
    `s!date:Joining date=${back(500)};e!date:Work out leave up to=${today};t:Leave days already taken=10;b:Basic salary per month (AED)=5000;g:Total salary per month (AED)=8000`,
    (v) => {
      const a = T(v.s), b = T(v.e);
      if (a === null || b === null || b < a) return { Result: 'The second date must be after the joining date.' };
      const got = round(leaveEarned(a, b), 1), left = round(got - v.t, 1), days = Math.max(0, left);
      return { 'Leave days left': fmt(left), 'Leave earned so far': fmt(got) + ' days', 'Pay if you take the leave': aed(v.g / 30 * days), 'Pay if you leave the job': aed(v.b / 30 * days),
        _note: months(a, b + DAY) < 6 ? 'Paid annual leave starts after six months of service.' : left < 0 ? 'You have taken more days than you have earned so far.' : 'Leave you take is paid at your normal salary. Leave you did not use before the job ended is paid on basic salary.' };
    }, 'The law gives a minimum of 30 calendar days a year. If your contract gives more, use the contract.'),

  calc('uae-overtime-calculator', 'UAE Overtime Calculator', '',
    'b:Basic salary per month (AED)=3000;h:Normal hours per day=8[8,7,6,9,10];m:Daily wage is=30[30|Basic salary / 30 days,365|Basic salary x 12 / 365 days];d:Overtime hours in the day=10;n:Overtime hours between 10 pm and 4 am=2;r:Hours worked on a rest day (no day off in return)=0',
    (v) => {
      const hr = (v.m === 30 ? v.b / 30 : v.b * 12 / 365) / v.h, a = hr * 1.25 * v.d, b = hr * 1.5 * v.n, c = hr * 1.5 * v.r;
      return { 'Overtime pay': aed(a + b + c), 'Normal hourly wage': aed(hr), 'Day overtime (+25%)': aed(a), 'Night overtime (+50%)': aed(b), 'Rest day (+50%)': aed(c), 'Salary with overtime': aed(v.b + a + b + c) };
    }, 'Overtime is normally limited to 2 hours a day, and total hours to 144 in three weeks. The night rate does not apply to staff who work in shifts. Senior managers and some other jobs are not covered.'),

  calc('uae-maternity-leave-calculator', 'UAE Maternity Leave Calculator', '',
    `s!date:First day of leave=${today};g:Total salary per month (AED)=8000;x:Extra unpaid days (only for illness, with a medical report)=0`,
    (v) => {
      const a = T(v.s); if (a === null || v.x < 0 || v.x > 45) return { Result: 'Check the date. Extra unpaid leave for illness can be up to 45 days.' };
      const d = v.g / 30, end = a + (60 + v.x) * DAY;
      return { 'First day back at work': nice(end), 'Total leave pay': aed(d * 45 + d / 2 * 15), 'Full pay until': nice(a + 44 * DAY), 'Pay for the first 45 days': aed(d * 45), 'Half pay until': nice(a + 59 * DAY), 'Pay for the next 15 days': aed(d / 2 * 15) };
    }, 'This is the private-sector minimum: 60 days, 45 on full pay and 15 on half pay. Leave may start up to 30 days before the due date. Government, DIFC and ADGM staff have their own rules, and many companies give more.'),

  calc('dubai-rent-increase-calculator', 'Dubai Rent Increase Calculator', '',
    `r:Your rent now, per year (AED)=70000;m:Average rent for similar homes (AED)=90000;p:New rent your landlord asks for (AED)=80000;e!date:Contract end date=${iso(T(today) + 120 * DAY)}`,
    (v) => {
      if (!(v.r > 0 && v.m > 0)) return null;
      const { below, pct } = rentCap(v.r, v.m), max = v.r * (1 + pct / 100), e = T(v.e);
      return { 'Highest legal rent': aed(max), 'Largest increase allowed': pct + '%', 'Your rent compared with the average': below > 0 ? fmt(round(below, 1)) + '% below' : fmt(round(-below, 1)) + '% above',
        'Your landlord\'s offer': v.p <= max + 0.5 ? 'Within the limit' : aed(v.p - max) + ' above the limit', ...(e === null ? {} : { 'Written notice needed by': nice(e - 90 * DAY) }) };
    }, 'Take the average rent from the official Smart Rental Index of the Dubai Land Department. The result is only as good as that number. This applies to renewals in Dubai, not to a new tenant or to other emirates.'),

  calc('dewa-bill-calculator', 'DEWA Bill Calculator', '',
    `k:Electricity used (kWh)=1500;w:Water used=15;u:Water is measured in=m3[m3|Cubic metres (m³),ig|Imperial gallons];r:Yearly rent for the housing fee (AED, 0 if you do not pay it)=70000;f:Electricity fuel surcharge (fils per kWh)=6;q:Water fuel surcharge (AED per m³)=1.1;s:Sewerage fee (fils per gallon)=${+today.slice(0, 4) >= 2027 ? '2.8' : '2'};c:Meter charges (AED, copy from your bill)=10`,
    (v) => {
      if (v.k < 0 || v.w < 0) return null;
      const m3 = v.u === 'ig' ? v.w / GALLONS : v.w, e = slab(v.k, POWER), ef = v.k * v.f / 100, w = slab(m3, WATER), wf = m3 * v.q, sew = m3 * GALLONS * v.s / 100, house = v.r * 0.05 / 12, vat = (e + ef + w + wf + v.c) * 0.05, sum = e + ef + w + wf + v.c + vat + sew + house;
      return { 'Estimated monthly bill': aed(sum), 'Electricity': aed(e + ef), 'Water': aed(w + wf), 'Housing fee': aed(house), 'Sewerage fee': aed(sew), 'Meter charges and 5% VAT': aed(v.c + vat),
        _text: [`Electricity slabs: ${aed(e)}`, `Electricity fuel surcharge: ${aed(ef)}`, `Water slabs: ${aed(w)}`, `Water fuel surcharge: ${aed(wf)}`, `Meter charges: ${aed(v.c)}`, `VAT 5% on the lines above: ${aed(vat)}`, `Sewerage fee: ${aed(sew)}`, `Housing fee (5% of rent / 12): ${aed(house)}`, `Total: ${aed(sum)}`].join('\n') };
    }, 'For homes on the normal residential tariff in Dubai. Emirati homes, shops and offices pay other rates. DEWA changes the fuel surcharges, so copy the latest ones from your bill.'),

  calc('uae-debt-burden-ratio-calculator', 'UAE Debt Burden Ratio (DBR) Calculator', '',
    'g:Monthly income (AED)=12000;l:Loan payments per month now (AED)=2000;c:Total of all credit card limits (AED)=20000;t:You are=50[50|Working,30|Retired];r:Rate for a new personal loan (% per year)=7;y:Length of the new loan (months)=48',
    (v) => {
      if (!(v.g > 0) || !(v.y > 0)) return null;
      const debt = v.l + v.c * 0.05, room = Math.max(0, v.g * v.t / 100 - debt), i = v.r / 1200, n = Math.min(48, v.y), loan = i ? room * (1 - (1 + i) ** -n) / i : room * n;
      return { 'Your debt burden ratio': per(debt / v.g * 100), 'Limit': v.t + '%', 'Counted as debt per month': aed(debt), 'Room for a new payment': aed(room), 'Largest new personal loan': aed(Math.min(loan, v.g * 20)), 'Result': debt / v.g * 100 > v.t ? 'Over the limit' : 'Within the limit' };
    }, 'Banks commonly count 5% of each card limit as a monthly payment, even if you never use the card. A bank can still refuse a loan inside the limit, for example because of your credit score. Personal loans are limited to 20 times the monthly income and 48 months.'),
];

/* ------------------------------------------------------------ prayer times */

const PLACES = { dubai: ['Dubai', 25.2048, 55.2708], 'abu-dhabi': ['Abu Dhabi', 24.4539, 54.3773], sharjah: ['Sharjah', 25.3463, 55.4209], ajman: ['Ajman', 25.4052, 55.5136], uaq: ['Umm Al Quwain', 25.5647, 55.5552], rak: ['Ras Al Khaimah', 25.8007, 55.9762], fujairah: ['Fujairah', 25.1288, 56.3265], 'al-ain': ['Al Ain', 24.2075, 55.7447] };
const rad = Math.PI / 180, sin = (d) => Math.sin(d * rad), cos = (d) => Math.cos(d * rad), acos = (x) => Math.acos(x) / rad, mod = (a, b) => ((a % b) + b) % b;

/** Dubai method: sun 18.2 degrees below the horizon for Fajr and Isha, with 3 minutes added to Dhuhr and Maghrib. Minutes after midnight, UTC+4. */
export function prayers(date, lat, lon, hanafi) {
  const noonJd = T(date) / DAY + 2440587.5 + 0.5 - lon / 360;
  const sun = (jd) => { const d = jd - 2451545, g = mod(357.529 + 0.98560028 * d, 360), q = mod(280.459 + 0.98564736 * d, 360), L = q + 1.915 * sin(g) + 0.02 * sin(2 * g), e = 23.439 - 0.00000036 * d, ra = mod(Math.atan2(cos(e) * sin(L), cos(L)) / rad / 15, 24); return { dec: Math.asin(sin(e) * sin(L)) / rad, eq: mod(q / 15 - ra + 12, 24) - 12 }; };
  const at = (guess, alt, dir) => { let t = guess; for (let k = 0; k < 4; k++) { const s = sun(noonJd + (t - 12) / 24), a = typeof alt === 'function' ? alt(s.dec) : alt, mid = 12 + 4 - lon / 15 - s.eq; t = dir ? mid + dir * acos((sin(a) - sin(lat) * sin(s.dec)) / (cos(lat) * cos(s.dec))) / 15 : mid; } return t * 60; };
  const asr = (dec) => Math.atan(1 / ((hanafi ? 2 : 1) + Math.tan(Math.abs(lat - dec) * rad))) / rad;
  return { Fajr: at(5, -18.2, -1), Sunrise: at(6, -0.833, -1), Dhuhr: at(12, 0, 0) + 3, Asr: at(15, asr, 1), Maghrib: at(18, -0.833, 1) + 3, Isha: at(19, -18.2, 1) };
}
const clock = (m) => { const x = Math.round(m), H = Math.floor(x / 60), M = String(x % 60).padStart(2, '0'); return ((H + 11) % 12 + 1) + ':' + M + (H < 12 ? ' am' : ' pm'); };
defs.push(calc('uae-prayer-times', 'UAE Prayer Times', '',
  `p:City=dubai[${Object.entries(PLACES).map(([k, v]) => k + '|' + v[0]).join(',')}];d!date:Date=${today};a:Asr method=s[s|Standard (used in the UAE),h|Hanafi]`,
  (v) => {
    if (T(v.d) === null) return null;
    const [name, lat, lon] = PLACES[v.p], t = prayers(v.d, lat, lon, v.a === 'h'), keys = Object.keys(t), [y, m] = v.d.split('-').map(Number), n = new Date(Date.UTC(y, m, 0)).getUTCDate();
    const list = [[name + ' ' + v.d.slice(0, 7), ...keys].join('\t')];
    for (let i = 1; i <= n; i++) { const p = prayers(v.d.slice(0, 8) + String(i).padStart(2, '0'), lat, lon, v.a === 'h'); list.push([i, ...keys.map((k) => clock(p[k]))].join('\t')); }
    return { ...Object.fromEntries(keys.map((k) => [k, clock(t[k])])), _text: list.join('\n'), _note: 'The box above holds the whole month. Copy it into Excel or Google Sheets to print it.' };
  }, 'These times are calculated from the position of the sun and can differ from your mosque by a minute or two. For fasting and prayer, follow the official UAE timetable or your local mosque.'));

/* ------------------------------------------------------ currency converter */

const COINS = { AED: 'UAE dirham', USD: 'US dollar', INR: 'Indian rupee', PKR: 'Pakistani rupee', LKR: 'Sri Lankan rupee', BDT: 'Bangladeshi taka', PHP: 'Philippine peso', NPR: 'Nepalese rupee', EGP: 'Egyptian pound', EUR: 'Euro', GBP: 'British pound', SAR: 'Saudi riyal', QAR: 'Qatari riyal', OMR: 'Omani rial', KWD: 'Kuwaiti dinar', BHD: 'Bahraini dinar', JOD: 'Jordanian dinar', LBP: 'Lebanese pound', MAD: 'Moroccan dirham', TRY: 'Turkish lira', CNY: 'Chinese yuan', JPY: 'Japanese yen', KRW: 'South Korean won', SGD: 'Singapore dollar', MYR: 'Malaysian ringgit', THB: 'Thai baht', IDR: 'Indonesian rupiah', VND: 'Vietnamese dong', HKD: 'Hong Kong dollar', AUD: 'Australian dollar', NZD: 'New Zealand dollar', CAD: 'Canadian dollar', CHF: 'Swiss franc', SEK: 'Swedish krona', NOK: 'Norwegian krone', DKK: 'Danish krone', PLN: 'Polish zloty', RUB: 'Russian ruble', ZAR: 'South African rand', KES: 'Kenyan shilling', NGN: 'Nigerian naira', GHS: 'Ghanaian cedi', UGX: 'Ugandan shilling', ETB: 'Ethiopian birr', BRL: 'Brazilian real', MXN: 'Mexican peso' };
const KEY = 'shehanly-rates';
async function rates() {
  let old = null;
  try { old = JSON.parse(localStorage.getItem(KEY)); } catch (e) { /* no storage */ }
  if (old && old.next > Date.now()) return old;
  try {
    const r = await (await fetch('https://open.er-api.com/v6/latest/AED', { referrerPolicy: 'no-referrer' })).json();
    if (r.result !== 'success') throw new Error('no rates');
    const fresh = { rates: r.rates, at: r.time_last_update_unix * 1000, next: Math.max(r.time_next_update_unix * 1000, Date.now() + 36e5) };
    try { localStorage.setItem(KEY, JSON.stringify(fresh)); } catch (e) { /* no storage */ }
    return fresh;
  } catch (e) { if (old && old.rates) return old; throw e; }
}
function currency(root) {
  const amount = field({ type: 'number', value: 1000, min: 0, step: 'any', inputmode: 'decimal', id: 'cc-n' });
  const list = Object.entries(COINS).map(([k, v]) => [k, k + ' - ' + v]), from = select({ id: 'cc-a' }, list), to = select({ id: 'cc-b' }, list);
  from.value = 'AED'; to.value = 'INR';
  const box = (t, el) => h('div', {}, h('label', { class: 'label', for: el.id, text: t }), el), out = h('div', { class: 'mt-4', 'aria-live': 'polite' });
  let data = null;
  const f = (n) => n.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: n && Math.abs(n) < 1 ? 6 : 2 });
  function draw() {
    if (!data) return;
    const n = parseFloat(amount.value), a = from.value, b = to.value, k = data.rates[b] / data.rates[a];
    out.textContent = '';
    if (!isFinite(n) || !isFinite(k)) { out.append(h('p', { class: 'hint', text: isFinite(k) ? 'Type an amount.' : 'There is no rate for this currency today.' })); return; }
    out.append(h('div', { class: 'stat' }, h('p', { class: 'stat-label', text: a + ' ' + f(n) + ' =' }), h('p', { class: 'stat-value is-accent', text: b + ' ' + f(n * k) }), h('p', { class: 'hint mt-1', text: `1 ${a} = ${fmt(k)} ${b}  ·  1 ${b} = ${fmt(1 / k)} ${a}` })),
      h('div', { class: 'grid gap-3 mt-3 sm:grid-cols-3' }, [1, 100, 500, 1000, 5000, 10000].map((x) => h('div', { class: 'card' }, h('p', { class: 'hint', text: a + ' ' + x.toLocaleString('en-US') }), h('p', { class: 'font-semibold', text: b + ' ' + f(x * k) })))),
      h('p', { class: 'hint mt-3' }, 'Rates from ' + new Date(data.at).toLocaleString('en-GB', { dateStyle: 'medium', timeStyle: 'short' }) + ', updated once a day. ', h('a', { href: 'https://www.exchangerate-api.com', rel: 'noopener nofollow', target: '_blank', class: 'text-brand-600 hover:underline', text: 'Rates By Exchange Rate API' }), '. These are middle-market rates. Banks and exchange houses add a margin and sometimes a fee.'));
  }
  async function load() {
    out.replaceChildren(h('p', { class: 'hint', text: 'Getting today\'s rates...' }));
    try { data = await rates(); draw(); } catch (e) { out.replaceChildren(alertBox('error', 'The rates could not be loaded. Check your connection.'), h('div', { class: 'mt-3' }, btn('Try again', { onclick: load }))); }
  }
  [amount, from, to].forEach((el) => el.addEventListener('input', draw));
  root.append(h('section', { class: 'card' }, h('div', { class: 'grid gap-4 sm:grid-cols-3' }, box('Amount', amount), box('From', from), box('To', to)),
    h('div', { class: 'mt-3' }, h('button', { type: 'button', class: 'btn btn-ghost btn-sm', text: 'Swap', onclick: () => { const x = from.value; from.value = to.value; to.value = x; draw(); } }))), out);
  load();
}

const D = Object.fromEntries(defs.map((d) => [d.slug, mountDef(d)]));
export const tools = {
  'uae-final-settlement-calculator': D['uae-final-settlement-calculator'],
  'uae-leave-salary-calculator': D['uae-leave-salary-calculator'],
  'uae-overtime-calculator': D['uae-overtime-calculator'],
  'uae-maternity-leave-calculator': D['uae-maternity-leave-calculator'],
  'dubai-rent-increase-calculator': D['dubai-rent-increase-calculator'],
  'dewa-bill-calculator': D['dewa-bill-calculator'],
  'uae-debt-burden-ratio-calculator': D['uae-debt-burden-ratio-calculator'],
  'uae-prayer-times': D['uae-prayer-times'],
  'currency-converter': currency,
};
