/** URL slugs from titles, one per line. */
import { textTool } from './shared/text-tool.js';
const STOP = new Set(['a', 'an', 'the', 'and', 'or', 'of', 'to', 'in', 'on', 'for', 'with', 'at', 'by', 'is', 'are']);
export const mount = textTool({
  inputLabel: 'Titles (one per line)', sample: 'How to Calculate UAE Gratuity in 2026!\nBest Shawarma Places in Dubai & Sharjah\nCafé Menu: Prices (Updated)',
  options: [
    { id: 'sep', label: 'Separator', choices: [['-', 'Hyphen -'], ['_', 'Underscore _']] },
    { id: 'stop', label: 'Small words', choices: [['keep', 'Keep them'], ['drop', 'Remove a, the, and...']] },
    { id: 'max', label: 'Max length', choices: [['0', 'No limit'], ['60', '60 characters'], ['80', '80 characters']] },
  ],
  transform(text, o) {
    return text.split('\n').map((line) => {
      let words = line.normalize('NFKD').replace(/[̀-ͯ]/g, '').toLowerCase().replace(/&/g, ' and ').replace(/[^a-z0-9؀-ۿ]+/g, ' ').trim().split(/\s+/).filter(Boolean);
      if (o.stop === 'drop' && words.length > 2) words = words.filter((w) => !STOP.has(w));
      let s = words.join(o.sep);
      const max = parseInt(o.max, 10);
      if (max && s.length > max) s = s.slice(0, max).replace(new RegExp('\\' + o.sep + '[^\\' + o.sep + ']*$'), '');
      return s;
    }).join('\n');
  },
  outputLabel: 'Slugs',
});
