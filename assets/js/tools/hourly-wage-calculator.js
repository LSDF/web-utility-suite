/** Convert between hourly, daily, monthly and yearly pay. */
import { formTool, money } from './shared/form-tool.js';
export const mount = formTool({
  fields: [
    { id: 'amount', label: 'Pay amount', value: 8000 },
    { id: 'per', label: 'Per', type: 'select', value: 'month', options: [['hour', 'Hour'], ['day', 'Day'], ['week', 'Week'], ['month', 'Month'], ['year', 'Year']] },
    { id: 'hours', label: 'Hours per day', value: 8 },
    { id: 'days', label: 'Days per week', value: 5 },
  ],
  compute({ amount, per, hours, days }) {
    if (![amount, hours, days].every(isFinite) || hours <= 0 || days <= 0) return null;
    const perYear = { hour: hours * days * 52, day: days * 52, week: 52, month: 12, year: 1 }[per];
    const year = amount * perYear;
    return { rows: [['Hourly', money(year / (hours * days * 52)), per !== 'hour'], ['Daily', money(year / (days * 52))], ['Weekly', money(year / 52)], ['Monthly', money(year / 12)], ['Yearly', money(year)]],
      note: 'Based on 52 working weeks a year with no unpaid time off.' };
  },
});
