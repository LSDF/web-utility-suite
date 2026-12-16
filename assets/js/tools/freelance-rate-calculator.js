/** Work out an hourly rate from the income you want. */
import { formTool, money } from './shared/form-tool.js';
export const mount = formTool({
  fields: [
    { id: 'income', label: 'Yearly take-home income you want', value: 180000 },
    { id: 'costs', label: 'Yearly business costs', value: 20000, hint: 'Licence, visa, software, equipment, insurance, coworking.' },
    { id: 'weeks', label: 'Weeks off per year', value: 6 },
    { id: 'hours', label: 'Billable hours per week', value: 25, hint: 'Not every working hour is billable. 20 to 30 is realistic for most freelancers.' },
    { id: 'buffer', label: 'Safety buffer (%)', value: 15 },
  ],
  compute({ income, costs, weeks, hours, buffer }) {
    if (![income, costs, weeks, hours, buffer].every(isFinite) || hours <= 0 || weeks >= 52) return null;
    const billable = (52 - weeks) * hours;
    const rate = (income + costs) * (1 + buffer / 100) / billable;
    return { rows: [['Minimum hourly rate', money(rate), true], ['Day rate (8 hours)', money(rate * 8)], ['Billable hours per year', String(Math.round(billable))], ['Revenue needed per year', money((income + costs) * (1 + buffer / 100))]] };
  },
});
