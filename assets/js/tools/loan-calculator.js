/**
 * assets/js/tools/loan-calculator.js
 * Loan EMI (reducing balance or flat rate), totals and a yearly schedule.
 * AED by default, any currency. Fully offline.
 */
import { h, select, copy } from '../core/dom.js';

export function schedule(P, annualRate, months, flat) {
  if (!(P > 0) || !(months > 0) || annualRate < 0) return null;
  const rows = [];
  let emi, totalInterest;
  if (flat) {
    totalInterest = P * annualRate / 100 * months / 12;
    emi = (P + totalInterest) / months;
    const intPerMonth = totalInterest / months, prinPerMonth = P / months;
    let bal = P;
    for (let m = 1; m <= months; m++) { bal -= prinPerMonth; push(m, prinPerMonth, intPerMonth, bal); }
  } else {
    const r = annualRate / 1200;
    emi = r === 0 ? P / months : P * r * Math.pow(1 + r, months) / (Math.pow(1 + r, months) - 1);
    let bal = P;
    totalInterest = 0;
    for (let m = 1; m <= months; m++) {
      const interest = bal * r;
      const principal = emi - interest;
      bal -= principal;
      totalInterest += interest;
      push(m, principal, interest, bal);
    }
  }
  function push(m, principal, interest, bal) {
    const y = Math.ceil(m / 12) - 1;
    rows[y] = rows[y] || { year: y + 1, principal: 0, interest: 0, balance: 0 };
    rows[y].principal += principal;
    rows[y].interest += interest;
    rows[y].balance = Math.max(0, bal);
  }
  return { emi, totalInterest, total: P + totalInterest, rows };
}

/** Reducing-balance rate with the same EMI as a flat rate (for comparison). */
function effectiveRate(P, emi, months) {
  let lo = 0, hi = 100;
  for (let i = 0; i < 80; i++) {
    const mid = (lo + hi) / 2;
    const s = schedule(P, mid, months, false);
    if (s.emi < emi) lo = mid; else hi = mid;
  }
  return (lo + hi) / 2;
}

export function mount(root) {
  const amount = h('input', { class: 'field', type: 'number', min: 0, step: 1000, value: 100000, inputmode: 'decimal', id: 'loan-amount' });
  const currency = select({ 'aria-label': 'Currency' }, ['AED', 'USD', 'EUR', 'GBP', 'INR', 'SAR', 'LKR', 'PKR', 'PHP']);
  const rate = h('input', { class: 'field', type: 'number', min: 0, max: 100, step: 0.01, value: 7.5, inputmode: 'decimal', id: 'loan-rate' });
  const rateType = select({ 'aria-label': 'Rate type' }, [['reducing', 'Reducing balance'], ['flat', 'Flat rate']]);
  const term = h('input', { class: 'field', type: 'number', min: 1, max: 480, step: 1, value: 5, inputmode: 'numeric', id: 'loan-term' });
  const termUnit = select({ 'aria-label': 'Term unit' }, [['y', 'Years'], ['m', 'Months']]);
  const out = h('div', { class: 'mt-6' });
  let last = null;

  function money(n) {
    return currency.value + ' ' + n.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
  }
  function stat(label, value, accent) {
    return h('div', { class: 'stat' }, h('p', { class: 'stat-label', text: label }), h('p', { class: 'stat-value' + (accent ? ' is-accent' : ''), text: value }));
  }

  function update() {
    out.textContent = '';
    const P = parseFloat(amount.value), R = parseFloat(rate.value) || 0;
    const n = Math.round((parseFloat(term.value) || 0) * (termUnit.value === 'y' ? 12 : 1));
    const flat = rateType.value === 'flat';
    const s = schedule(P, R, n, flat);
    if (!s) { out.append(h('p', { class: 'hint', text: 'Enter a loan amount and a term to see the monthly payment.' })); last = null; return; }
    last = { s, n, flat, P, R };
    const interestShare = Math.round(s.totalInterest / s.total * 100);
    out.append(
      h('div', { class: 'grid gap-3 sm:grid-cols-3' },
        stat('Monthly payment (EMI)', money(s.emi), true),
        stat('Total interest', money(s.totalInterest)),
        stat('Total amount paid', money(s.total))),
      h('div', { class: 'mt-4' },
        h('div', { class: 'meter', 'aria-hidden': 'true' }, h('span', { style: { width: (100 - interestShare) + '%', background: 'var(--brand-600)' } })),
        h('p', { class: 'hint mt-1', text: 'Principal ' + (100 - interestShare) + '% · Interest ' + interestShare + '% of everything you pay over ' + n + ' months.' })),
      flat && R > 0 ? h('div', { class: 'alert alert-info mt-4', text: 'A ' + R + '% flat rate over this term costs the same as about ' + effectiveRate(P, s.emi, n).toFixed(2) + '% on a reducing balance. Compare offers on the same basis.' }) : '',
      h('h3', { class: 'mt-6 text-sm font-semibold text-slate-900 dark:text-white', text: 'Repayment schedule by year' }),
      h('div', { class: 'mt-2 overflow-x-auto' },
        h('table', { class: 'table' },
          h('thead', {}, h('tr', {}, ['Year', 'Principal paid', 'Interest paid', 'Balance at year end'].map((t) => h('th', { text: t })))),
          h('tbody', {}, s.rows.map((r) => h('tr', {},
            h('td', { text: String(r.year) }), h('td', { text: money(r.principal) }), h('td', { text: money(r.interest) }), h('td', { text: money(r.balance) })))))),
      h('div', { class: 'mt-3 flex flex-wrap gap-2' },
        h('button', { type: 'button', class: 'btn btn-ghost btn-sm', text: 'Copy summary', onclick: () => copy(summaryText()) })),
      h('p', { class: 'hint mt-3', text: 'Estimate only. Bank fees, insurance and early settlement charges are not included; your offer letter is the final figure.' })
    );
  }

  function summaryText() {
    if (!last) return '';
    return 'Loan ' + money(last.P) + ' at ' + last.R + '% ' + (last.flat ? 'flat' : 'reducing') + ' for ' + last.n + ' months\n' +
      'Monthly payment: ' + money(last.s.emi) + '\nTotal interest: ' + money(last.s.totalInterest) + '\nTotal paid: ' + money(last.s.total);
  }

  [amount, rate, term].forEach((i) => i.addEventListener('input', update));
  [currency, rateType, termUnit].forEach((i) => i.addEventListener('change', update));

  root.append(h('div', { class: 'grid gap-4 sm:grid-cols-2' },
    h('div', {}, h('label', { class: 'label', for: 'loan-amount', text: 'Loan amount' }), h('div', { class: 'grid grid-cols-[1fr_6rem] gap-2' }, amount, currency)),
    h('div', {}, h('label', { class: 'label', for: 'loan-term', text: 'Loan term' }), h('div', { class: 'grid grid-cols-[1fr_7rem] gap-2' }, term, termUnit)),
    h('div', {}, h('label', { class: 'label', for: 'loan-rate', text: 'Interest rate (% per year)' }), rate),
    h('div', {}, h('span', { class: 'label', text: 'Rate type' }), rateType)
  ), out);
  update();
  return () => {};
}
