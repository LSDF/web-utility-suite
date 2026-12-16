/** Simple HTML email signature that pastes into Gmail and Outlook. */
import { formTool } from './shared/form-tool.js';
const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/"/g, '&quot;');
export const mount = formTool({
  fields: [
    { id: 'name', label: 'Full name', type: 'text', value: 'Sara Ahmed' },
    { id: 'role', label: 'Job title', type: 'text', value: 'Marketing Manager' },
    { id: 'company', label: 'Company', type: 'text', value: 'Zaatar House' },
    { id: 'phone', label: 'Phone', type: 'text', value: '+971 50 123 4567' },
    { id: 'email', label: 'Email', type: 'text', value: 'sara@example.com' },
    { id: 'web', label: 'Website', type: 'text', value: 'https://example.com' },
    { id: 'color', label: 'Accent colour', type: 'color', value: '#2c56c9' },
    { id: 'logo', label: 'Logo image URL (optional)', type: 'text', value: '' },
  ],
  compute(v) {
    if (!v.name.trim()) return null;
    const c = /^#[0-9a-f]{6}$/i.test(v.color) ? v.color : '#2c56c9';
    const web = v.web.trim(), mail = v.email.trim(), tel = v.phone.trim();
    const html = '<table cellpadding="0" cellspacing="0" style="font-family:Arial,Helvetica,sans-serif;font-size:13px;color:#333;line-height:1.5"><tr>'
      + (v.logo.trim() ? '<td style="padding-right:14px;vertical-align:top"><img src="' + esc(v.logo.trim()) + '" width="64" style="display:block;border-radius:6px" alt=""></td>' : '')
      + '<td style="border-left:3px solid ' + c + ';padding-left:12px">'
      + '<div style="font-size:15px;font-weight:bold;color:#111">' + esc(v.name.trim()) + '</div>'
      + '<div style="color:' + c + '">' + esc([v.role.trim(), v.company.trim()].filter(Boolean).join(' · ')) + '</div>'
      + (tel ? '<div>' + esc(tel) + '</div>' : '')
      + (mail ? '<div><a href="mailto:' + esc(mail) + '" style="color:#333;text-decoration:none">' + esc(mail) + '</a></div>' : '')
      + (web ? '<div><a href="' + esc(web) + '" style="color:' + c + ';text-decoration:none">' + esc(web.replace(/^https?:\/\//, '')) + '</a></div>' : '')
      + '</td></tr></table>';
    return { text: html, html, note: 'To use it: select the preview with your mouse, copy, and paste it into the signature box in Gmail (Settings, Signature) or Outlook. Or copy the HTML code.' };
  },
  textLabel: 'Signature HTML', htmlPreview: true, textRows: 6, downloadName: 'signature.html', downloadMime: 'text/html',
});
