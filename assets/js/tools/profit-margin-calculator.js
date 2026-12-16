/** Profit margin and markup from cost and price, with optional VAT. */
import { formTool, money, pct } from './shared/form-tool.js';
export const mount = formTool({
  fields: [
    { id: 'cost', label: 'Cost of the item', value: 40 },
    { id: 'price', label: 'Selling price', value: 65 },
    { id: 'vat', label: 'Selling price includes VAT?', type: 'select', value: '0', options: [['0', 'No'], ['5', 'Yes, 5% (UAE)'], ['15', 'Yes, 15% (Saudi Arabia)']] },
  ],
  compute({ cost, price, vat }) {
    if (![cost, price].every(isFinite) || price <= 0) return null;
    const net = price / (1 + parseFloat(vat) / 100);
    const profit = net - cost;
    return { rows: [['Profit margin', pct(profit / net * 100), true], ['Profit per sale', money(profit)], ['Markup', pct(cost > 0 ? profit / cost * 100 : NaN)], ['Price before VAT', money(net)]] };
  },
});
