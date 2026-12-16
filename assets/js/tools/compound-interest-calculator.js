/** Compound interest with optional monthly contributions. Runs in the browser. */
import { formTool, money, num } from './shared/form-tool.js';
export const mount = formTool({
  fields: [
    { id: 'p', label: 'Starting amount', value: 10000 },
    { id: 'm', label: 'Monthly contribution', value: 500 },
    { id: 'r', label: 'Annual interest / return (%)', value: 6 },
    { id: 'y', label: 'Years', value: 10 },
    { id: 'n', label: 'Compounding', type: 'select', value: '12', options: [['1', 'Yearly'], ['4', 'Quarterly'], ['12', 'Monthly'], ['365', 'Daily']] },
  ],
  compute({ p, m, r, y, n }) {
    if (![p, m, r, y].every(isFinite) || y <= 0) return null;
    n = parseInt(n, 10);
    const months = Math.round(y * 12);
    const monthlyRate = Math.pow(1 + r / 100 / n, n / 12) - 1;
    let bal = p; const lines = ['Year | Balance | Total paid in'];
    for (let i = 1; i <= months; i++) {
      bal = bal * (1 + monthlyRate) + m;
      if (i % 12 === 0) lines.push((i / 12) + ' | ' + money(bal) + ' | ' + money(p + m * i));
    }
    const paid = p + m * months;
    return {
      rows: [['Final balance', money(bal), true], ['Total you put in', money(paid)], ['Interest earned', money(bal - paid)], ['Growth', num((bal / paid - 1) * 100) + '%']],
      text: lines.join('\n'),
      note: 'Assumes contributions at the end of each month and a constant rate. Real returns vary.'
    };
  },
  textLabel: 'Year by year',
});
