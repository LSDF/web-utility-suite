/** Clean a list: remove repeated and empty lines, trim, sort. */
import { textTool } from './shared/text-tool.js';
export const mount = textTool({
  inputLabel: 'Your list (one item per line)', outputLabel: 'Clean list', downloadName: 'clean-list.txt',
  placeholder: 'Paste emails, names, keywords, order numbers...', sample: 'sara@example.com\nali@example.com\nSara@example.com \n\nomar@example.com\nali@example.com',
  options: [
    { id: 'dup', label: 'Repeated lines', choices: [['first', 'Keep one of each'], ['unique', 'Keep only lines that never repeat'], ['only', 'Show only the repeated lines'], ['keep', 'Leave them']] },
    { id: 'match', label: 'Treat as the same', choices: [['loose', 'Ignore CAPITALS and extra spaces'], ['exact', 'Exact match only']] },
    { id: 'sort', label: 'Order', choices: [['no', 'Keep my order'], ['az', 'A to Z'], ['za', 'Z to A'], ['len', 'Shortest first'], ['rand', 'Shuffle']] },
    { id: 'blank', label: 'Empty lines', choices: [['drop', 'Remove'], ['keep', 'Keep']] },
  ],
  transform(text, o) {
    const loose = o.match === 'loose';
    const input = text.replace(/\r/g, '').split('\n');
    const key = (l) => (loose ? l.trim().replace(/\s+/g, ' ').toLowerCase() : l);
    const count = new Map();
    input.forEach((l) => count.set(key(l), (count.get(key(l)) || 0) + 1));
    const seen = new Set();
    let out = input.filter((l) => {
      if (!l.trim()) return o.blank === 'keep';
      const k = key(l), n = count.get(k), first = !seen.has(k);
      seen.add(k);
      return o.dup === 'keep' || (o.dup === 'first' ? first : o.dup === 'unique' ? n === 1 : n > 1 && first);
    }).map((l) => (loose ? l.trim() : l));
    const cmp = new Intl.Collator(undefined, { numeric: true, sensitivity: 'base' }).compare;
    if (o.sort === 'az') out.sort(cmp);
    if (o.sort === 'za') out.sort((a, b) => cmp(b, a));
    if (o.sort === 'len') out.sort((a, b) => a.length - b.length || cmp(a, b));
    if (o.sort === 'rand') for (let i = out.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [out[i], out[j]] = [out[j], out[i]]; }
    const items = input.filter((l) => l.trim()).length;
    const different = [...count.keys()].filter((k) => k.trim()).length;
    return { text: out.join('\n'), stats: [['Lines in', items], ['Different lines', different], ['Repeats found', items - different], ['Lines out', out.filter((l) => l.trim()).length]] };
  },
});
