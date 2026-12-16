/** Return on ad spend, with break-even ROAS from your margin. */
import { formTool, money, num, pct } from './shared/form-tool.js';
export const mount = formTool({
  fields: [
    { id: 'spend', label: 'Ad spend', value: 2000 },
    { id: 'revenue', label: 'Revenue from the ads', value: 7000 },
    { id: 'margin', label: 'Your profit margin (%)', value: 40, hint: 'Used to work out the ROAS you need just to break even.' },
  ],
  compute({ spend, revenue, margin }) {
    if (![spend, revenue].every(isFinite) || spend <= 0) return null;
    const roas = revenue / spend;
    const rows = [['ROAS', num(roas) + 'x', true], ['Revenue per 1 spent', money(roas)]];
    if (isFinite(margin) && margin > 0) {
      rows.push(['Break-even ROAS', num(100 / margin) + 'x']);
      rows.push(['Profit after ad spend', money(revenue * margin / 100 - spend)]);
    }
    return { rows, note: isFinite(margin) && margin > 0 ? (roas >= 100 / margin ? 'These ads are profitable at your margin.' : 'These ads are losing money at your margin.') : '' };
  },
});
