/** Selling price from cost and a target markup or margin. */
import { formTool, money, pct } from './shared/form-tool.js';
export const mount = formTool({
  fields: [
    { id: 'cost', label: 'Cost', value: 40 },
    { id: 'mode', label: 'I want a', type: 'select', value: 'markup', options: [['markup', 'Markup on cost'], ['margin', 'Profit margin on price']] },
    { id: 'p', label: 'Percentage (%)', value: 50 },
    { id: 'vat', label: 'Add VAT to the price', type: 'select', value: '0', options: [['0', 'No'], ['5', 'Add 5% (UAE)'], ['15', 'Add 15% (Saudi Arabia)']] },
  ],
  compute({ cost, mode, p, vat }) {
    if (![cost, p].every(isFinite) || cost < 0) return null;
    if (mode === 'margin' && p >= 100) return null;
    const price = mode === 'markup' ? cost * (1 + p / 100) : cost / (1 - p / 100);
    const v = parseFloat(vat);
    return { rows: [['Selling price', money(price), true], ['Price with VAT', money(price * (1 + v / 100))], ['Profit per sale', money(price - cost)], [mode === 'markup' ? 'Resulting margin' : 'Resulting markup', pct(mode === 'markup' ? (price - cost) / price * 100 : (price - cost) / cost * 100)]] };
  },
});
