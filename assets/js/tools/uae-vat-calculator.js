/**
 * assets/js/tools/uae-vat-calculator.js
 * Add or remove 5% UAE VAT for one or more line items. Fully offline.
 */
import { h, field, select, ghost, row, copy } from '../core/dom.js';

const RATE = 0.05;
const aed = (n) => 'AED ' + (Math.round(n * 100) / 100).toLocaleString('en-AE', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
const round2 = (n) => Math.round((n + Number.EPSILON) * 100) / 100;

function split(amount, mode) {
  if (!(amount > 0)) return { net: 0, vat: 0, gross: 0 };
  if (mode === 'remove') {
    const gross = round2(amount);
    const net = round2(gross / (1 + RATE));
    return { net, vat: round2(gross - net), gross };
  }
  const net = round2(amount);
  const vat = round2(net * RATE);
  return { net, vat, gross: round2(net + vat) };
}

export function mount(root) {
  const mode = select({}, [['add', 'Add 5% VAT (amount is before VAT)'], ['remove', 'Remove VAT (amount already includes VAT)']]);
  const list = h('div', { class: 'space-y-2' });
  const cards = h('div', { class: 'mt-4 grid gap-3 sm:grid-cols-3' });
  const lines = [];

  function stat(labelText, valueText, strong) {
    return h('div', { class: 'card' },
      h('p', { class: 'text-xs font-medium uppercase tracking-wide text-slate-500', text: labelText }),
      h('p', { class: 'mt-1 text-2xl font-bold ' + (strong ? 'text-brand-600' : 'text-slate-900 dark:text-white'), text: valueText })
    );
  }

  function totals() {
    return lines.reduce((t, line) => {
      const s = split(parseFloat(line.amount.value), mode.value);
      return { net: t.net + s.net, vat: t.vat + s.vat, gross: t.gross + s.gross };
    }, { net: 0, vat: 0, gross: 0 });
  }

  function update() {
    const t = totals();
    cards.textContent = '';
    cards.append(
      stat('Amount before VAT', aed(t.net)),
      stat('VAT (5%)', aed(t.vat)),
      stat('Total incl. VAT', aed(t.gross), true)
    );
  }

  function addLine(value) {
    const name = field({ placeholder: 'Item (optional)' });
    const amount = field({ type: 'number', min: 0, step: '0.01', inputmode: 'decimal', placeholder: 'Amount in AED', value: value || '' });
    const line = { name, amount, node: null };
    const remove = ghost('Remove', {
      onclick: () => {
        if (lines.length === 1) { amount.value = ''; name.value = ''; update(); return; }
        lines.splice(lines.indexOf(line), 1);
        line.node.remove();
        update();
      },
    });
    line.node = h('div', { class: 'grid grid-cols-[1fr_1fr_auto] gap-2' }, name, amount, remove);
    amount.addEventListener('input', update);
    lines.push(line);
    list.appendChild(line.node);
    return amount;
  }

  function summary() {
    const out = [];
    lines.forEach((line, i) => {
      const s = split(parseFloat(line.amount.value), mode.value);
      if (!s.gross) return;
      out.push((line.name.value || 'Item ' + (i + 1)) + ': net ' + aed(s.net) + ', VAT ' + aed(s.vat) + ', total ' + aed(s.gross));
    });
    const t = totals();
    out.push('TOTAL: net ' + aed(t.net) + ', VAT (5%) ' + aed(t.vat) + ', total ' + aed(t.gross));
    return out.join('\n');
  }

  mode.addEventListener('change', update);

  root.append(
    h('div', {}, h('span', { class: 'label', text: 'Calculation' }), mode),
    h('div', { class: 'mt-4' }, h('span', { class: 'label', text: 'Line items' }), list),
    h('div', { class: 'mt-2' }, row(
      ghost('+ Add line item', { onclick: () => addLine().focus() }),
      ghost('Copy summary', { onclick: () => copy(summary()) }),
      ghost('Clear', { onclick: () => { lines.splice(0).forEach((l) => l.node.remove()); addLine(); update(); } })
    )),
    cards,
    h('p', { class: 'hint mt-3', text: 'Uses the UAE standard VAT rate of 5%. Figures are rounded to 2 decimal places. This is an estimate, not tax advice.' })
  );

  addLine();
  update();
  return () => {};
}
