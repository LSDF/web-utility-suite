/** Conversion rate and what a lift would be worth. */
import { formTool, money, pct, num } from './shared/form-tool.js';
export const mount = formTool({
  fields: [
    { id: 'visitors', label: 'Visitors', value: 4000 },
    { id: 'conv', label: 'Conversions (sales, sign-ups, bookings)', value: 90 },
    { id: 'value', label: 'Average value per conversion', value: 120 },
    { id: 'target', label: 'Target conversion rate (%)', value: 3 },
  ],
  compute({ visitors, conv, value, target }) {
    if (![visitors, conv].every(isFinite) || visitors <= 0) return null;
    const cr = conv / visitors * 100;
    const rows = [['Conversion rate', pct(cr), true]];
    if (isFinite(value)) rows.push(['Revenue', money(conv * value)], ['Revenue per visitor', money(conv * value / visitors)]);
    if (isFinite(target) && isFinite(value)) rows.push(['Revenue at target rate', money(visitors * target / 100 * value)], ['Extra conversions needed', num(Math.max(0, visitors * target / 100 - conv), 0)]);
    return { rows };
  },
});
