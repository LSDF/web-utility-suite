/**
 * assets/js/tools/percentage-calculator.js
 * Four common percentage questions, each with its formula. Fully offline.
 */
import { h, copy } from '../core/dom.js';

const fmt = (n) => {
  if (!isFinite(n)) return '—';
  const r = Math.round(n * 10000) / 10000;
  return r.toLocaleString('en-US', { maximumFractionDigits: 4 });
};

function num(placeholder) {
  return h('input', { class: 'field', type: 'number', step: 'any', inputmode: 'decimal', placeholder });
}

function card(title, parts, compute) {
  const result = h('p', { class: 'stat-value is-accent', text: '—' });
  const formula = h('p', { class: 'hint mt-1' });
  const inputs = parts.filter((p) => typeof p !== 'string');
  const line = h('div', { class: 'flex flex-wrap items-center gap-2' },
    parts.map((p) => (typeof p === 'string' ? h('span', { class: 'text-sm font-medium text-slate-600 dark:text-slate-300', text: p }) : h('div', { class: 'w-28' }, p))));
  function update() {
    const vals = inputs.map((i) => parseFloat(i.value));
    if (vals.some((v) => isNaN(v))) { result.textContent = '—'; formula.textContent = ''; return; }
    const out = compute(...vals);
    result.textContent = out.text;
    formula.textContent = out.formula;
  }
  inputs.forEach((i) => i.addEventListener('input', update));
  const copyBtn = h('button', { type: 'button', class: 'btn btn-ghost btn-sm', text: 'Copy', onclick: () => result.textContent !== '—' && copy(result.textContent) });
  return h('section', { class: 'stat' },
    h('h2', { class: 'mb-3 text-sm font-semibold text-slate-900 dark:text-white', text: title }),
    line,
    h('div', { class: 'mt-3 flex items-end justify-between gap-3' }, h('div', {}, result, formula), copyBtn));
}

export function mount(root) {
  root.append(h('div', { class: 'grid gap-4 md:grid-cols-2' },
    card('What is X% of Y?', ['What is', num('15'), '% of', num('240'), '?'],
      (p, y) => ({ text: fmt(y * p / 100), formula: fmt(y) + ' × ' + fmt(p) + ' ÷ 100 = ' + fmt(y * p / 100) })),
    card('X is what percent of Y?', [num('45'), 'is what % of', num('60'), '?'],
      (x, y) => ({ text: fmt(x / y * 100) + '%', formula: fmt(x) + ' ÷ ' + fmt(y) + ' × 100 = ' + fmt(x / y * 100) + '%' })),
    card('Percentage increase or decrease', ['From', num('80'), 'to', num('100')],
      (a, b) => {
        const c = (b - a) / Math.abs(a) * 100;
        return { text: (c > 0 ? '+' : '') + fmt(c) + '% ' + (c >= 0 ? 'increase' : 'decrease'), formula: '(' + fmt(b) + ' − ' + fmt(a) + ') ÷ |' + fmt(a) + '| × 100' };
      }),
    card('Discount or markup', ['Price', num('200'), 'with', num('25'), '% off'],
      (price, p) => {
        const save = price * p / 100;
        return { text: fmt(price - save) + ' (save ' + fmt(save) + ')', formula: fmt(price) + ' − ' + fmt(price) + ' × ' + fmt(p) + '% = ' + fmt(price - save) + '. Use a negative % for a markup.' };
      })
  ), h('p', { class: 'hint mt-3', text: 'Results update as you type and are rounded to 4 decimal places.' }));
  return () => {};
}
