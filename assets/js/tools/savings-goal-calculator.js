/** How much to save each month to reach a goal. */
import { formTool, money } from './shared/form-tool.js';
export const mount = formTool({
  fields: [
    { id: 'goal', label: 'Savings goal', value: 50000 },
    { id: 'have', label: 'Already saved', value: 5000 },
    { id: 'months', label: 'Months to reach it', value: 24 },
    { id: 'r', label: 'Expected annual return (%)', value: 3, hint: 'Use 0 for a normal savings account with no interest.' },
  ],
  compute({ goal, have, months, r }) {
    if (![goal, have, months, r].every(isFinite) || months <= 0) return null;
    const i = r / 100 / 12;
    const fvHave = have * Math.pow(1 + i, months);
    const need = goal - fvHave;
    const monthly = need <= 0 ? 0 : (i === 0 ? need / months : need * i / (Math.pow(1 + i, months) - 1));
    return { rows: [['Save each month', money(monthly), true], ['Save each week', money(monthly * 12 / 52)], ['Total you will put in', money(have + monthly * months)], ['Growth from returns', money(goal - have - monthly * months > 0 ? goal - have - monthly * months : 0)]],
      note: need <= 0 ? 'Your current savings already reach the goal with the expected return.' : '' };
  },
});
