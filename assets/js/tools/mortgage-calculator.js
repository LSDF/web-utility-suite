/** Home loan payment with down payment, plus UAE-style upfront costs. */
import { formTool, money, num } from './shared/form-tool.js';
export const mount = formTool({
  fields: [
    { id: 'price', label: 'Property price', value: 1500000 },
    { id: 'down', label: 'Down payment (%)', value: 20, hint: 'In the UAE, first-time expat buyers usually need at least 20% for homes up to AED 5 million.' },
    { id: 'rate', label: 'Interest rate (% per year)', value: 4.5 },
    { id: 'years', label: 'Loan term (years)', value: 25 },
    { id: 'fees', label: 'Upfront fees (% of price)', value: 4, hint: 'Dubai Land Department fee is 4%. Add agent and bank fees if you want them included.' },
  ],
  compute({ price, down, rate, years, fees }) {
    if (![price, down, rate, years, fees].every(isFinite) || years <= 0) return null;
    const loan = price * (1 - down / 100);
    const n = years * 12, i = rate / 100 / 12;
    const pay = i === 0 ? loan / n : loan * i / (1 - Math.pow(1 + i, -n));
    return { rows: [['Monthly payment', money(pay), true], ['Loan amount', money(loan)], ['Total interest', money(pay * n - loan)], ['Cash needed upfront', money(price * down / 100 + price * fees / 100)], ['Total cost over term', money(pay * n + price * down / 100 + price * fees / 100)], ['Loan to value', num(100 - down) + '%']],
      note: 'An estimate for planning. Banks add their own fees, insurance and rate changes, so confirm with your lender.' };
  },
});
