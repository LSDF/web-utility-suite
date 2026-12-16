/** Units and revenue needed to break even. */
import { formTool, money, num } from './shared/form-tool.js';
export const mount = formTool({
  fields: [
    { id: 'fixed', label: 'Fixed costs per month', value: 15000, hint: 'Rent, salaries, licences, software.' },
    { id: 'price', label: 'Price per unit', value: 45 },
    { id: 'variable', label: 'Variable cost per unit', value: 18, hint: 'Ingredients, materials, packaging, delivery, card fees.' },
  ],
  compute({ fixed, price, variable }) {
    if (![fixed, price, variable].every(isFinite) || price <= variable) return null;
    const cm = price - variable;
    const units = fixed / cm;
    return { rows: [['Break-even units / month', num(Math.ceil(units), 0), true], ['Break-even revenue / month', money(Math.ceil(units) * price)], ['Per day (30 days)', num(Math.ceil(units / 30), 0) + ' units'], ['Contribution per unit', money(cm)]] };
  },
  emptyText: 'Enter your costs. The price must be higher than the variable cost per unit.',
});
