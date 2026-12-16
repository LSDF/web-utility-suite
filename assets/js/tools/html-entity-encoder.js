/** Encode or decode HTML entities. */
import { textTool } from './shared/text-tool.js';
export const mount = textTool({
  inputLabel: 'Text or HTML', sample: '<p>Tom & Jerry\'s "café" costs 5 AED</p>',
  options: [{ id: 'mode', label: 'Mode', choices: [['enc', 'Encode (escape special characters)'], ['encall', 'Encode everything non-ASCII too'], ['dec', 'Decode entities']] }],
  transform(text, o) {
    if (o.mode === 'dec') { const t = document.createElement('textarea'); t.innerHTML = text; return t.value; }
    let s = text.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;').replace(/'/g, '&#39;');
    if (o.mode === 'encall') s = Array.from(s).map((c) => (c.codePointAt(0) > 126 ? '&#' + c.codePointAt(0) + ';' : c)).join('');
    return s;
  },
});
