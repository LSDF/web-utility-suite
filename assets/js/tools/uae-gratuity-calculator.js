/**
 * assets/js/tools/uae-gratuity-calculator.js
 * End-of-service gratuity estimate under UAE Federal Decree-Law No. 33 of 2021
 * (Article 51): 21 days' basic wage per year for the first 5 years, 30 days per
 * year after that, pro rata after the first full year, capped at 2 years' wage.
 * Daily wage = basic monthly salary / 30. Fully offline.
 */
import { h, field, ghost, row, copy } from '../core/dom.js';

const DAY = 86400000;
const aed = (n) => 'AED ' + (Math.round(n * 100) / 100).toLocaleString('en-AE', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
const isoToday = () => new Date().toISOString().slice(0, 10);

function parseDate(value) {
  if (!value) return null;
  const parts = value.split('-').map(Number);
  return Date.UTC(parts[0], parts[1] - 1, parts[2]);
}

export function calculate(startIso, endIso, basic, unpaidDays) {
  const start = parseDate(startIso);
  const end = parseDate(endIso);
  if (start === null || end === null || !(basic > 0)) return { error: 'Enter both dates and your basic monthly salary.' };
  if (end < start) return { error: 'Your last working day must be after your joining date.' };

  const serviceDays = Math.max(0, Math.round((end - start) / DAY) + 1 - (unpaidDays || 0));
  const years = serviceDays / 365;
  const daily = basic / 30;

  if (years < 1) {
    return { serviceDays, years, daily, gratuity: 0, first: 0, after: 0, capped: false, eligible: false };
  }

  const first = daily * 21 * Math.min(years, 5);
  const after = daily * 30 * Math.max(years - 5, 0);
  const cap = basic * 24;
  const raw = first + after;
  return { serviceDays, years, daily, first, after, gratuity: Math.min(raw, cap), capped: raw > cap, eligible: true };
}

function describeService(days) {
  const y = Math.floor(days / 365);
  const rest = days - y * 365;
  const m = Math.floor(rest / 30.4167);
  const d = Math.round(rest - m * 30.4167);
  return y + ' yr ' + m + ' mo ' + d + ' days';
}

export function mount(root) {
  const start = field({ type: 'date', max: isoToday() });
  const end = field({ type: 'date', value: isoToday() });
  const basic = field({ type: 'number', min: 0, step: '1', inputmode: 'decimal', placeholder: 'e.g. 8000' });
  const unpaid = field({ type: 'number', min: 0, step: '1', value: 0 });
  const cards = h('div', { class: 'mt-4 grid gap-3 sm:grid-cols-3' });
  const working = h('div', { class: 'card mt-3 text-sm leading-7' });
  let lastText = '';

  function stat(labelText, valueText, strong) {
    return h('div', { class: 'card' },
      h('p', { class: 'text-xs font-medium uppercase tracking-wide text-slate-500', text: labelText }),
      h('p', { class: 'mt-1 text-2xl font-bold ' + (strong ? 'text-brand-600' : 'text-slate-900 dark:text-white'), text: valueText })
    );
  }

  function update() {
    const r = calculate(start.value, end.value, parseFloat(basic.value), parseInt(unpaid.value, 10) || 0);
    cards.textContent = '';
    working.textContent = '';
    if (r.error) {
      working.append(h('p', { class: 'text-slate-500', text: r.error }));
      lastText = '';
      return;
    }
    cards.append(
      stat('Service', describeService(r.serviceDays)),
      stat('Daily basic wage', aed(r.daily)),
      stat('Estimated gratuity', aed(r.gratuity), true)
    );
    const lines = [
      'Service counted: ' + r.serviceDays + ' days = ' + r.years.toFixed(3) + ' years',
      'Daily wage: ' + aed(parseFloat(basic.value)) + ' / 30 = ' + aed(r.daily),
    ];
    if (!r.eligible) {
      lines.push('Less than 1 year of continuous service, so no gratuity is due yet.');
    } else {
      lines.push('First ' + Math.min(r.years, 5).toFixed(3) + ' years x 21 days x ' + aed(r.daily) + ' = ' + aed(r.first));
      if (r.years > 5) lines.push('Remaining ' + (r.years - 5).toFixed(3) + ' years x 30 days x ' + aed(r.daily) + ' = ' + aed(r.after));
      if (r.capped) lines.push('Capped at 2 years of basic wage (24 x ' + aed(parseFloat(basic.value)) + ').');
      lines.push('Estimated gratuity: ' + aed(r.gratuity));
    }
    lines.forEach((t) => working.append(h('p', { text: t })));
    lastText = lines.join('\n');
  }

  [start, end, basic, unpaid].forEach((el) => el.addEventListener('input', update));

  const labelled = (text, el) => h('div', {}, h('span', { class: 'label', text: text }), el);

  root.append(
    h('div', { class: 'grid gap-4 sm:grid-cols-2' },
      labelled('Joining date', start),
      labelled('Last working day', end),
      labelled('Last basic monthly salary (AED)', basic),
      labelled('Unpaid leave days (not counted as service)', unpaid)
    ),
    cards,
    h('h2', { class: 'mt-6 text-lg font-semibold text-slate-900 dark:text-white', text: 'How it was calculated' }),
    working,
    h('div', { class: 'mt-3' }, row(ghost('Copy calculation', { onclick: () => lastText && copy(lastText) }))),
    h('p', { class: 'hint mt-3', text: 'Estimate for private-sector employees under UAE Federal Decree-Law No. 33 of 2021. DIFC, ADGM and government employees follow different rules. Not legal advice.' })
  );

  update();
  return () => {};
}
