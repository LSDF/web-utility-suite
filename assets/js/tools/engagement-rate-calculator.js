/** Social media engagement rate by followers and by reach. */
import { formTool, pct, num } from './shared/form-tool.js';
export const mount = formTool({
  fields: [
    { id: 'likes', label: 'Likes', value: 320 },
    { id: 'comments', label: 'Comments', value: 24 },
    { id: 'shares', label: 'Shares and saves', value: 41 },
    { id: 'followers', label: 'Followers', value: 12000 },
    { id: 'reach', label: 'Reach (optional)', value: 9000 },
  ],
  compute({ likes, comments, shares, followers, reach }) {
    const e = [likes, comments, shares].map((x) => (isFinite(x) ? x : 0)).reduce((a, b) => a + b, 0);
    if (!isFinite(followers) || followers <= 0) return null;
    const byF = e / followers * 100;
    const rows = [['Engagement rate (followers)', pct(byF), true], ['Total engagements', num(e, 0)]];
    if (isFinite(reach) && reach > 0) rows.push(['Engagement rate (reach)', pct(e / reach * 100)]);
    const verdict = byF >= 6 ? 'Excellent' : byF >= 3 ? 'Good' : byF >= 1 ? 'Average' : 'Low';
    rows.push(['Rough rating', verdict]);
    return { rows, note: 'Benchmarks vary a lot by platform and account size. Smaller accounts usually have higher rates. Compare against your own past posts first.' };
  },
});
