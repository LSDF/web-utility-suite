/** Convert a time between cities, daylight saving included, and find shared working hours. */
import { h, field, select, ghost, copy } from '../core/dom.js';

const CITIES = [['Asia/Dubai', 'Dubai, Abu Dhabi'], ['Asia/Riyadh', 'Riyadh'], ['Asia/Colombo', 'Colombo'], ['Asia/Kolkata', 'India (Delhi, Mumbai)'], ['Asia/Karachi', 'Karachi'], ['Asia/Dhaka', 'Dhaka'], ['Asia/Manila', 'Manila'], ['Africa/Cairo', 'Cairo'],
  ['Europe/London', 'London'], ['Europe/Paris', 'Paris, Berlin, Madrid'], ['Europe/Istanbul', 'Istanbul'], ['America/New_York', 'New York, Toronto'], ['America/Chicago', 'Chicago'], ['America/Los_Angeles', 'Los Angeles'], ['Asia/Singapore', 'Singapore'], ['Asia/Shanghai', 'China (Beijing, Shanghai)'], ['Asia/Tokyo', 'Tokyo'], ['Australia/Sydney', 'Sydney'], ['UTC', 'UTC / GMT']];
const KEY = 'wus-zones';

/** Minutes that `zone` is ahead of UTC at a moment. */
export function offset(zone, date) {
  const p = Object.fromEntries(new Intl.DateTimeFormat('en-US', { timeZone: zone, hourCycle: 'h23', year: 'numeric', month: 'numeric', day: 'numeric', hour: 'numeric', minute: 'numeric', second: 'numeric' }).formatToParts(date).map((x) => [x.type, +x.value]));
  return Math.round((Date.UTC(p.year, p.month - 1, p.day, p.hour, p.minute, p.second) - Math.floor(date.getTime() / 1000) * 1000) / 60000);
}
/** "2026-03-29T10:00" read on a clock in `zone` -> Date. */
export function fromLocal(value, zone) {
  const wall = Date.parse(value + ':00Z');
  let t = wall - offset(zone, new Date(wall)) * 60000;
  t = wall - offset(zone, new Date(t)) * 60000;
  return new Date(t);
}
const localValue = (date, zone) => new Date(date.getTime() + offset(zone, date) * 60000).toISOString().slice(0, 16);

export function mount(root) {
  const known = new Map(CITIES);
  let every = [];
  try { every = Intl.supportedValuesOf('timeZone'); } catch (e) {}
  const label = (z) => known.get(z) || z.split('/').pop().replace(/_/g, ' ') + ' (' + z.split('/')[0] + ')';
  const options = [...CITIES, ...every.filter((z) => !known.has(z)).map((z) => [z, label(z)])];
  const mine = Intl.DateTimeFormat().resolvedOptions().timeZone || 'UTC';
  if (!options.some(([z]) => z === mine)) options.unshift([mine, label(mine)]);
  let list = [];
  try { list = JSON.parse(localStorage.getItem(KEY) || '[]').filter((z) => options.some(([o]) => o === z)); } catch (e) {}
  if (!list.length) list = ['Asia/Dubai', 'Europe/London', 'America/New_York', 'Asia/Kolkata'];
  const zone = select({ id: 'tz-from' }, options); zone.value = mine;
  const when = field({ type: 'datetime-local', id: 'tz-when', value: localValue(new Date(), mine) });
  const add = select({ id: 'tz-add' }, [['', 'Add a city...'], ...options]);
  const out = h('div', { class: 'mt-4 space-y-2' });
  const shared = h('p', { class: 'hint mt-3' });
  let lines = [];
  function render() {
    out.textContent = ''; shared.textContent = '';
    if (!when.value) return;
    const t = fromLocal(when.value, zone.value), base = offset(zone.value, t);
    const zones = [zone.value, ...list.filter((z) => z !== zone.value)];
    lines = zones.map((z) => {
      const o = offset(z, t), diff = (o - base) / 60;
      const time = new Intl.DateTimeFormat('en-GB', { timeZone: z, hour: 'numeric', minute: '2-digit', hour12: true }).format(t);
      const day = new Intl.DateTimeFormat('en-GB', { timeZone: z, weekday: 'short', day: 'numeric', month: 'short' }).format(t);
      const hour = ((Math.floor(t.getTime() / 60000) + o) % 1440 + 1440) % 1440 / 60;
      const tag = hour >= 9 && hour < 18 ? 'Working hours' : hour >= 7 && hour < 22 ? 'Awake' : 'Night';
      const gmt = 'UTC' + (o < 0 ? '-' : '+') + Math.floor(Math.abs(o) / 60) + (o % 60 ? ':' + String(Math.abs(o) % 60).padStart(2, '0') : '');
      out.append(h('div', { class: 'stat flex flex-wrap items-center justify-between gap-2' },
        h('div', {}, h('p', { class: 'font-semibold', text: label(z) }), h('p', { class: 'hint', text: day + ' · ' + gmt + (z === zone.value ? '' : ' · ' + (diff === 0 ? 'same time' : Math.abs(diff) + ' h ' + (diff > 0 ? 'ahead' : 'behind'))) })),
        h('div', { class: 'flex items-center gap-2' }, h('span', { class: 'badge', text: tag }), h('span', { class: 'stat-value', text: time }),
          z === zone.value ? null : h('button', { type: 'button', class: 'icon-btn', 'aria-label': 'Remove ' + label(z), text: '×', onclick: () => { list = list.filter((x) => x !== z); store(); } }))));
      return time + ' ' + day + ' - ' + label(z);
    });
    const good = [];
    const start = fromLocal(when.value.slice(0, 11) + '00:00', zone.value).getTime();
    for (let q = 0; q < 48; q++) { const x = new Date(start + q * 1800000); if (zones.every((z) => { const m = ((Math.floor(x.getTime() / 60000) + offset(z, x)) % 1440 + 1440) % 1440; return m >= 540 && m < 1080; })) good.push(x); }
    const f = (d) => new Intl.DateTimeFormat('en-GB', { timeZone: zone.value, hour: 'numeric', minute: '2-digit', hour12: true }).format(d);
    shared.textContent = zones.length < 2 ? '' : good.length ? 'Everyone is in 9 am to 6 pm working hours from ' + f(good[0]) + ' to ' + f(new Date(good[good.length - 1].getTime() + 1800000)) + ' (' + label(zone.value) + ' time).' : 'There is no time that day when all of these cities are between 9 am and 6 pm.';
  }
  function store() { try { localStorage.setItem(KEY, JSON.stringify(list)); } catch (e) {} render(); }
  add.addEventListener('change', () => { if (add.value && !list.includes(add.value)) list.push(add.value); add.value = ''; store(); });
  [zone, when].forEach((n) => n.addEventListener('input', render));
  const lab = (t, n) => h('div', {}, h('label', { class: 'label', for: n.id, text: t }), n);
  root.append(h('div', { class: 'grid gap-4 sm:grid-cols-3' }, lab('Date and time', when), lab('In this city', zone), lab('Compare with', add)), out, shared,
    h('div', { class: 'mt-4 flex flex-wrap gap-2' }, ghost('Use the time now', { onclick: () => { when.value = localValue(new Date(), zone.value); render(); } }), ghost('Copy the list', { onclick: () => copy(lines.join('\n')) })));
  render();
}
