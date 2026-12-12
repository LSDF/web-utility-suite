/**
 * assets/js/tools/timestamp-converter.js
 * Unix epoch <-> date, seconds or milliseconds auto-detected. Live clock.
 */
import { h, ghost, copy, select } from '../core/dom.js';

const pad = (n) => String(n).padStart(2, '0');
const localInput = (d) => d.getFullYear() + '-' + pad(d.getMonth() + 1) + '-' + pad(d.getDate()) + 'T' + pad(d.getHours()) + ':' + pad(d.getMinutes()) + ':' + pad(d.getSeconds());

function fmtZone(d, tz) {
  return d.toLocaleString('en-GB', { timeZone: tz, weekday: 'short', year: 'numeric', month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit', second: '2-digit', hour12: false });
}

function relative(ms) {
  const diff = (ms - Date.now()) / 1000;
  const abs = Math.abs(diff);
  const units = [['year', 31536000], ['month', 2592000], ['day', 86400], ['hour', 3600], ['minute', 60], ['second', 1]];
  for (const [u, s] of units) {
    if (abs >= s || u === 'second') {
      const v = Math.round(abs / s);
      return diff < 0 ? v + ' ' + u + (v === 1 ? '' : 's') + ' ago' : 'in ' + v + ' ' + u + (v === 1 ? '' : 's');
    }
  }
  return '';
}

export function mount(root) {
  const localTz = Intl.DateTimeFormat().resolvedOptions().timeZone || 'Local';
  const nowS = h('span', { class: 'mono text-2xl font-bold text-brand-600 dark:text-brand-400' });
  const tick = () => { nowS.textContent = Math.floor(Date.now() / 1000); };
  tick();
  const timer = setInterval(tick, 1000);

  const tsIn = h('input', { class: 'field mono', type: 'text', inputmode: 'numeric', placeholder: 'e.g. 1765500000 or 1765500000000', id: 'ts-in', value: String(Math.floor(Date.now() / 1000)) });
  const tsOut = h('div', { class: 'mt-3' });

  function row(label, value) {
    return h('div', { class: 'flex items-center justify-between gap-3 border-b border-slate-200 py-2 last:border-0 dark:border-slate-800' },
      h('span', { class: 'text-sm text-slate-500 dark:text-slate-400', text: label }),
      h('span', { class: 'flex items-center gap-2' }, h('span', { class: 'mono text-sm font-medium text-right', text: value }),
        h('button', { type: 'button', class: 'text-xs font-semibold text-brand-600 hover:underline', text: 'Copy', onclick: () => copy(value) })));
  }

  function fromTs() {
    tsOut.textContent = '';
    const raw = tsIn.value.trim();
    if (!raw) return;
    if (!/^-?\d+(\.\d+)?$/.test(raw)) { tsOut.append(h('div', { class: 'alert alert-error', text: 'Enter digits only, for example 1765500000.' })); return; }
    const num = parseFloat(raw);
    const isMs = Math.abs(num) >= 1e11;
    const ms = isMs ? num : num * 1000;
    const d = new Date(ms);
    if (isNaN(d.getTime())) { tsOut.append(h('div', { class: 'alert alert-error', text: 'That timestamp is out of range.' })); return; }
    tsOut.append(
      h('p', { class: 'hint mb-1', text: 'Detected as ' + (isMs ? 'milliseconds' : 'seconds') + ' · ' + relative(ms) }),
      row('UTC', fmtZone(d, 'UTC')),
      row('Your time (' + localTz + ')', fmtZone(d, undefined)),
      row('Dubai (GST, UTC+4)', fmtZone(d, 'Asia/Dubai')),
      row('ISO 8601', d.toISOString()),
      row(isMs ? 'Seconds' : 'Milliseconds', String(isMs ? Math.floor(ms / 1000) : Math.round(ms)))
    );
  }
  tsIn.addEventListener('input', fromTs);

  const dateIn = h('input', { class: 'field', type: 'datetime-local', step: 1, id: 'ts-date', value: localInput(new Date()) });
  const zone = select({ 'aria-label': 'Time zone of the date' }, [['local', 'My time zone'], ['UTC', 'UTC'], ['Asia/Dubai', 'Dubai (UTC+4)']]);
  const dateOut = h('div', { class: 'mt-3' });

  function zoneOffsetMs(date, tz) {
    const parts = new Intl.DateTimeFormat('en-US', { timeZone: tz, hourCycle: 'h23', year: 'numeric', month: '2-digit', day: '2-digit', hour: '2-digit', minute: '2-digit', second: '2-digit' }).formatToParts(date);
    const g = (t) => Number(parts.find((p) => p.type === t).value);
    return Date.UTC(g('year'), g('month') - 1, g('day'), g('hour'), g('minute'), g('second')) - date.getTime();
  }

  function fromDate() {
    dateOut.textContent = '';
    if (!dateIn.value) return;
    const [dp, tp] = dateIn.value.split('T');
    const [y, mo, da] = dp.split('-').map(Number);
    const [hh, mi, ss] = (tp || '0:0:0').split(':').map(Number);
    let ms;
    if (zone.value === 'local') ms = new Date(y, mo - 1, da, hh, mi, ss || 0).getTime();
    else {
      const guess = Date.UTC(y, mo - 1, da, hh, mi, ss || 0);
      ms = guess - zoneOffsetMs(new Date(guess), zone.value);
    }
    dateOut.append(row('Unix timestamp (seconds)', String(Math.floor(ms / 1000))), row('Milliseconds', String(ms)), row('ISO 8601 (UTC)', new Date(ms).toISOString()));
  }
  dateIn.addEventListener('input', fromDate);
  zone.addEventListener('change', fromDate);

  root.append(
    h('div', { class: 'stat flex flex-wrap items-center justify-between gap-3' },
      h('div', {}, h('p', { class: 'stat-label', text: 'Current Unix timestamp' }), nowS),
      ghost('Copy', { onclick: () => copy(nowS.textContent) })),
    h('div', { class: 'mt-6 grid gap-8 lg:grid-cols-2' },
      h('section', {}, h('h2', { class: 'text-base font-semibold text-slate-900 dark:text-white', text: 'Timestamp to date' }),
        h('label', { class: 'label mt-3', for: 'ts-in', text: 'Unix timestamp (seconds or milliseconds)' }), tsIn, tsOut),
      h('section', {}, h('h2', { class: 'text-base font-semibold text-slate-900 dark:text-white', text: 'Date to timestamp' }),
        h('label', { class: 'label mt-3', for: 'ts-date', text: 'Date and time' }),
        h('div', { class: 'grid grid-cols-[1fr_auto] gap-2' }, dateIn, zone), dateOut))
  );
  fromTs();
  fromDate();
  return () => clearInterval(timer);
}
