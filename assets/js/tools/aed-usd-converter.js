/** AED <-> USD at the official peg of 3.6725. */
import { formTool, money } from './shared/form-tool.js';
const PEG = 3.6725;
export const mount = formTool({
  fields: [
    { id: 'amount', label: 'Amount', value: 100 },
    { id: 'dir', label: 'Convert', type: 'select', value: 'usd-aed', options: [['usd-aed', 'US Dollar (USD) to UAE Dirham (AED)'], ['aed-usd', 'UAE Dirham (AED) to US Dollar (USD)']] },
  ],
  compute({ amount, dir }) {
    if (!isFinite(amount)) return null;
    const out = dir === 'usd-aed' ? amount * PEG : amount / PEG;
    const [from, to] = dir === 'usd-aed' ? ['USD', 'AED'] : ['AED', 'USD'];
    return { rows: [[from + ' ' + money(amount) + ' =', to + ' ' + money(out), true], ['Rate used', '1 USD = ' + PEG + ' AED']],
      note: 'The UAE Dirham is pegged to the US Dollar at 3.6725. Banks and exchange houses add their own margin, so the rate you are offered will be a little worse.' };
  },
});
