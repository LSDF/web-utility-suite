/** Fancy Unicode text styles for bios and captions. */
import { textTool } from './shared/text-tool.js';
function mapRange(s, upper, lower, digits) {
  return Array.from(s).map((ch) => {
    const c = ch.codePointAt(0);
    if (c >= 65 && c <= 90 && upper) return String.fromCodePoint(upper + c - 65);
    if (c >= 97 && c <= 122 && lower) return String.fromCodePoint(lower + c - 97);
    if (c >= 48 && c <= 57 && digits) return String.fromCodePoint(digits + c - 48);
    return ch;
  }).join('');
}
const STYLES = [
  ['Bold', (s) => mapRange(s, 0x1D400, 0x1D41A, 0x1D7CE)],
  ['Italic', (s) => mapRange(s, 0x1D434, 0x1D44E).replace(/𝑕/g, 'ℎ')],
  ['Bold italic', (s) => mapRange(s, 0x1D468, 0x1D482)],
  ['Sans bold', (s) => mapRange(s, 0x1D5D4, 0x1D5EE, 0x1D7EC)],
  ['Sans italic', (s) => mapRange(s, 0x1D608, 0x1D622)],
  ['Monospace', (s) => mapRange(s, 0x1D670, 0x1D68A, 0x1D7F6)],
  ['Double-struck', (s) => mapRange(s, 0x1D538, 0x1D552, 0x1D7D8).replace(/𝔺/g, 'ℂ').replace(/𝔿/g, 'ℍ').replace(/𝕅/g, 'ℕ').replace(/𝕇/g, 'ℙ').replace(/𝕈/g, 'ℚ').replace(/𝕉/g, 'ℝ').replace(/𝕑/g, 'ℤ')],
  ['Script', (s) => mapRange(s, 0x1D49C, 0x1D4B6).replace(/𝒝/g, 'ℬ').replace(/𝒠/g, 'ℰ').replace(/𝒡/g, 'ℱ').replace(/𝒣/g, 'ℋ').replace(/𝒤/g, 'ℐ').replace(/𝒧/g, 'ℒ').replace(/𝒨/g, 'ℳ').replace(/𝒭/g, 'ℛ').replace(/𝒺/g, 'ℯ').replace(/𝒼/g, 'ℊ').replace(/𝓄/g, 'ℴ')],
  ['Circled', (s) => mapRange(s, 0x24B6, 0x24D0)],
  ['Small caps', (s) => s.toLowerCase().replace(/[a-z]/g, (c) => 'ᴀʙᴄᴅᴇꜰɢʜɪᴊᴋʟᴍɴᴏᴘǫʀꜱᴛᴜᴠᴡxʏᴢ'['abcdefghijklmnopqrstuvwxyz'.indexOf(c)])],
  ['Wide', (s) => Array.from(s).map((ch) => { const c = ch.codePointAt(0); return c >= 33 && c <= 126 ? String.fromCodePoint(c + 0xFEE0) : (ch === ' ' ? '　' : ch); }).join('')],
  ['Strikethrough', (s) => Array.from(s).map((c) => c + '̶').join('')],
  ['Underline', (s) => Array.from(s).map((c) => c + '̲').join('')],
];
export const mount = textTool({
  inputLabel: 'Your text', placeholder: 'Type your name or bio line', sample: 'Fresh food daily in Dubai', outputLabel: 'All styles (copy the line you like)', rows: 14,
  transform(text) { return STYLES.map(([n, f]) => n + ':\n' + f(text) + '\n').join('\n'); },
  footer: 'These are Unicode characters, not real fonts, so they work anywhere you can paste text. Screen readers may read them badly, so do not use them for important information.',
});
