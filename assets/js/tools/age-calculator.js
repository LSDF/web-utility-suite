/**
 * assets/js/tools/age-calculator.js
 * Exact age in years, months and days plus totals and next birthday. Offline.
 */
import { h } from '../core/dom.js';

const DAY = 86400000;
const iso = (d) => d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0');
const parse = (v) => { const [y, m, d] = v.split('-').map(Number); return new Date(y, m - 1, d); };
const utc = (d) => Date.UTC(d.getFullYear(), d.getMonth(), d.getDate());
const daysInMonth = (y, m) => new Date(y, m + 1, 0).getDate();

/** Birthday in a given year; 29 Feb falls on 1 Mar in common years. */
function birthdayIn(year, dob) {
  if (dob.getMonth() === 1 && dob.getDate() === 29 && daysInMonth(year, 1) === 28) return new Date(year, 2, 1);
  return new Date(year, dob.getMonth(), dob.getDate());
}

export function diff(dob, to) {
  let years = to.getFullYear() - dob.getFullYear();
  if (birthdayIn(to.getFullYear(), dob) > to) years -= 1;
  let anchor = birthdayIn(dob.getFullYear() + years, dob);
  let months = 0;
  for (;;) {
    const y = anchor.getFullYear(), m = anchor.getMonth() + 1;
    const next = new Date(y, m, Math.min(dob.getDate(), daysInMonth(y + Math.floor(m / 12), m % 12)));
    if (next > to || months === 11) break;
    anchor = next; months += 1;
  }
  const days = Math.round((utc(to) - utc(anchor)) / DAY);
  return { years, months, days };
}

export function mount(root) {
  const today = new Date();
  const dobIn = h('input', { class: 'field', type: 'date', max: iso(today), value: '1995-06-15', id: 'age-dob' });
  const toIn = h('input', { class: 'field', type: 'date', value: iso(today), id: 'age-to' });
  const out = h('div', { class: 'mt-5' });

  function stat(label, value, accent) {
    return h('div', { class: 'stat' }, h('p', { class: 'stat-label', text: label }), h('p', { class: 'stat-value' + (accent ? ' is-accent' : ''), text: value }));
  }

  function update() {
    out.textContent = '';
    if (!dobIn.value || !toIn.value) return;
    const dob = parse(dobIn.value), to = parse(toIn.value);
    if (dob > to) { out.append(h('div', { class: 'alert alert-error', text: 'The date of birth is after the "Age on" date.' })); return; }
    const a = diff(dob, to);
    const totalDays = Math.round((utc(to) - utc(dob)) / DAY);
    const totalMonths = a.years * 12 + a.months;
    let next = birthdayIn(to.getFullYear(), dob);
    if (next <= to) next = birthdayIn(to.getFullYear() + 1, dob);
    const untilNext = Math.round((utc(next) - utc(to)) / DAY);
    const weekday = dob.toLocaleDateString('en-US', { weekday: 'long' });
    const n = (x) => x.toLocaleString('en-US');
    out.append(
      h('div', { class: 'stat' },
        h('p', { class: 'stat-label', text: 'Age' }),
        h('p', { class: 'stat-value is-accent', text: a.years + ' years, ' + a.months + ' months, ' + a.days + ' days' })),
      h('div', { class: 'mt-3 grid gap-3 sm:grid-cols-4' },
        stat('Total months', n(totalMonths)),
        stat('Total weeks', n(Math.floor(totalDays / 7)) + (totalDays % 7 ? ' w ' + (totalDays % 7) + ' d' : '')),
        stat('Total days', n(totalDays)),
        stat('Next birthday', untilNext === 0 ? 'Today!' : 'in ' + n(untilNext) + ' days')),
      h('p', { class: 'hint mt-3', text: 'Born on a ' + weekday + '. Turns ' + (to.getFullYear() - dob.getFullYear() + (next.getFullYear() > to.getFullYear() ? 1 : 0)) + ' on ' + next.toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric' }) + '.' })
    );
  }

  dobIn.addEventListener('input', update);
  toIn.addEventListener('input', update);
  root.append(
    h('div', { class: 'grid gap-4 sm:grid-cols-2' },
      h('div', {}, h('label', { class: 'label', for: 'age-dob', text: 'Date of birth' }), dobIn),
      h('div', {}, h('label', { class: 'label', for: 'age-to', text: 'Age on' }), toIn)),
    out
  );
  update();
  return () => {};
}
