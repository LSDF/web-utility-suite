/** wa.me click-to-chat link with a pre-filled message. */
import { formTool } from './shared/form-tool.js';
export const mount = formTool({
  fields: [
    { id: 'code', label: 'Country code', type: 'text', value: '971', placeholder: '971' },
    { id: 'phone', label: 'Phone number', type: 'text', value: '', placeholder: '50 123 4567' },
    { id: 'msg', label: 'Pre-filled message (optional)', type: 'textarea', value: 'Hi! I saw your post and would like to know more.', wide: true },
  ],
  compute({ code, phone, msg }) {
    const digits = (String(code) + String(phone).replace(/^0+/, '')).replace(/\D/g, '');
    if (digits.length < 8) return null;
    const url = 'https://wa.me/' + digits + (msg.trim() ? '?text=' + encodeURIComponent(msg.trim()) : '');
    return { rows: [['Number', '+' + digits, true]], text: url, html: '<a class="btn btn-primary" target="_blank" rel="noopener" href="' + url + '">Test the link</a>', note: 'Remove the leading 0 from local numbers. Use this link on Instagram, your website, menus and QR codes.' };
  },
  textLabel: 'Your WhatsApp link', textRows: 3, htmlPreview: true,
  emptyText: 'Enter a phone number to build the link.',
});
