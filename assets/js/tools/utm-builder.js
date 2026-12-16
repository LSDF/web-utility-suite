/** Campaign URL builder for Google Analytics UTM parameters. */
import { formTool } from './shared/form-tool.js';
const clean = (s) => String(s || '').trim().toLowerCase().replace(/\s+/g, '_');
export const mount = formTool({
  fields: [
    { id: 'url', label: 'Website URL', type: 'text', value: 'https://example.com/offer', wide: true },
    { id: 'source', label: 'Campaign source (utm_source)', type: 'text', value: 'instagram', hint: 'Where the traffic comes from: instagram, google, newsletter.' },
    { id: 'medium', label: 'Campaign medium (utm_medium)', type: 'text', value: 'social', hint: 'The type of channel: social, cpc, email, qr.' },
    { id: 'campaign', label: 'Campaign name (utm_campaign)', type: 'text', value: 'ramadan_offer' },
    { id: 'content', label: 'Content (utm_content, optional)', type: 'text', value: '', hint: 'To tell two ads or links apart.' },
    { id: 'term', label: 'Term (utm_term, optional)', type: 'text', value: '', hint: 'Paid search keyword.' },
  ],
  compute(v) {
    let u;
    try { u = new URL(v.url.trim()); } catch (e) { return null; }
    if (!v.source || !v.medium || !v.campaign) return null;
    ['source', 'medium', 'campaign', 'content', 'term'].forEach((k) => { if (v[k].trim()) u.searchParams.set('utm_' + k, clean(v[k])); });
    return { text: u.toString(), rows: [['Parameters added', String(['source', 'medium', 'campaign', 'content', 'term'].filter((k) => v[k].trim()).length)]], note: 'Values are lowercased with spaces turned into underscores, so your reports do not split Instagram and instagram into two rows.' };
  },
  textLabel: 'Campaign URL', textRows: 3,
  emptyText: 'Enter a full URL (starting with https://) plus source, medium and campaign.',
});
