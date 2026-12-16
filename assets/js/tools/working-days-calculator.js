/** Business days between two dates with a choice of weekend. */
import { formTool } from './shared/form-tool.js';
const iso = (d) => d.toISOString().slice(0, 10);
const today = new Date();
export const mount = formTool({
  fields: [
    { id: 'start', label: 'Start date', type: 'date', value: iso(today) },
    { id: 'end', label: 'End date', type: 'date', value: iso(new Date(today.getTime() + 30 * 864e5)) },
    { id: 'weekend', label: 'Weekend', type: 'select', value: '06', options: [['06', 'Saturday and Sunday (UAE since 2022, most countries)'], ['56', 'Friday and Saturday'], ['5', 'Friday only'], ['0', 'Sunday only']] },
    { id: 'holidays', label: 'Public holidays to skip (one date per line, YYYY-MM-DD)', type: 'textarea', value: '', wide: true },
  ],
  compute({ start, end, weekend, holidays }) {
    if (!start || !end) return null;
    let a = new Date(start + 'T00:00:00Z'), b = new Date(end + 'T00:00:00Z');
    if (isNaN(a) || isNaN(b)) return null;
    if (b < a) [a, b] = [b, a];
    const off = new Set(weekend.split('').map(Number));
    const hol = new Set(holidays.split(/\s+/).filter(Boolean));
    let work = 0, total = 0, we = 0, ho = 0;
    for (let d = new Date(a); d <= b; d = new Date(d.getTime() + 864e5)) {
      total++;
      if (off.has(d.getUTCDay())) we++;
      else if (hol.has(iso(d))) ho++;
      else work++;
    }
    return { rows: [['Working days', String(work), true], ['Calendar days', String(total)], ['Weekend days', String(we)], ['Holidays skipped', String(ho)]], note: 'Both the start and end dates are counted.' };
  },
});
