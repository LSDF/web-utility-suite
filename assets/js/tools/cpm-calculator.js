/** CPM, CPC and CTR from spend, impressions and clicks. */
import { formTool, money, pct, num } from './shared/form-tool.js';
export const mount = formTool({
  fields: [
    { id: 'spend', label: 'Ad spend', value: 500 },
    { id: 'imp', label: 'Impressions', value: 80000 },
    { id: 'clicks', label: 'Clicks', value: 1200 },
    { id: 'conv', label: 'Conversions (optional)', value: 40 },
  ],
  compute({ spend, imp, clicks, conv }) {
    if (![spend, imp].every(isFinite) || imp <= 0) return null;
    const rows = [['CPM (cost per 1,000 views)', money(spend / imp * 1000), true]];
    if (isFinite(clicks) && clicks > 0) { rows.push(['CPC (cost per click)', money(spend / clicks)]); rows.push(['CTR (click-through rate)', pct(clicks / imp * 100)]); }
    if (isFinite(conv) && conv > 0) { rows.push(['Cost per conversion', money(spend / conv)]); if (clicks > 0) rows.push(['Conversion rate', pct(conv / clicks * 100)]); }
    return { rows };
  },
});
