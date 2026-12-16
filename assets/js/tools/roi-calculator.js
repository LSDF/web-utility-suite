/** Return on investment, total and per year. */
import { formTool, money, pct } from './shared/form-tool.js';
export const mount = formTool({
  fields: [
    { id: 'cost', label: 'Amount invested', value: 5000 },
    { id: 'value', label: 'Amount returned (final value)', value: 7200 },
    { id: 'years', label: 'Over how many years', value: 2 },
  ],
  compute({ cost, value, years }) {
    if (![cost, value].every(isFinite) || cost <= 0) return null;
    const roi = (value - cost) / cost * 100;
    const rows = [['ROI', pct(roi), true], ['Profit', money(value - cost)]];
    if (isFinite(years) && years > 0) rows.push(['Annualised return', pct((Math.pow(value / cost, 1 / years) - 1) * 100)]);
    return { rows };
  },
});
