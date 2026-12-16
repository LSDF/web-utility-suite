/** Customer lifetime value and how much you can spend to win a customer. */
import { formTool, money, num } from './shared/form-tool.js';
export const mount = formTool({
  fields: [
    { id: 'order', label: 'Average order value', value: 85 },
    { id: 'freq', label: 'Purchases per year', value: 6 },
    { id: 'years', label: 'Years a customer stays', value: 3 },
    { id: 'margin', label: 'Profit margin (%)', value: 35 },
    { id: 'ratio', label: 'Target LTV : CAC ratio', value: 3, hint: 'A common rule of thumb is 3 to 1.' },
  ],
  compute({ order, freq, years, margin, ratio }) {
    if (![order, freq, years, margin].every(isFinite)) return null;
    const revenue = order * freq * years;
    const ltv = revenue * margin / 100;
    const rows = [['Lifetime value (profit)', money(ltv), true], ['Lifetime revenue', money(revenue)]];
    if (isFinite(ratio) && ratio > 0) rows.push(['Max cost to acquire a customer', money(ltv / ratio)]);
    rows.push(['Yearly profit per customer', money(ltv / years)]);
    return { rows };
  },
});
