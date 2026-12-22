/** Check IBANs: country, length and the two check digits (ISO 13616, mod 97). */
import { textTool } from './shared/text-tool.js';

const LEN = { AE: 23, SA: 24, QA: 29, KW: 30, BH: 22, OM: 23, JO: 30, LB: 28, EG: 29, TN: 24, PK: 24, TR: 26, IL: 23, GB: 22, IE: 22, DE: 22, FR: 27, ES: 24, IT: 27, NL: 18, BE: 16, CH: 21, AT: 20, PT: 25, PL: 28, SE: 24, NO: 15, DK: 18, FI: 18, GR: 27, CZ: 24, SK: 24, HU: 28, RO: 24, BG: 22, HR: 21, SI: 19, LU: 20, MT: 31, CY: 28, EE: 20, LV: 21, LT: 20, IS: 26, LI: 21, MC: 27, SM: 27, GE: 22, UA: 29, KZ: 20, MU: 30, BR: 29 };
const names = (() => { try { return new Intl.DisplayNames(['en'], { type: 'region' }); } catch (e) { return null; } })();

export function check(raw) {
  const s = raw.replace(/^\s*iban\b[:\s]*/i, '').replace(/[\s-]+/g, '').toUpperCase();
  const cc = s.slice(0, 2);
  const pretty = s.replace(/(.{4})(?=.)/g, '$1 ');
  const bad = (why) => ({ ok: false, pretty, why });
  if (!/^[A-Z]{2}\d{2}/.test(s)) return bad('an IBAN starts with 2 letters and 2 numbers, like AE07');
  if (/[^A-Z0-9]/.test(s)) return bad('it contains a character that is not a letter or number');
  let country = cc;
  try { country = names.of(cc) || cc; } catch (e) {}
  if (LEN[cc] && s.length !== LEN[cc]) return bad(country + ' IBANs have ' + LEN[cc] + ' characters, this one has ' + s.length);
  if (s.length < 15 || s.length > 34) return bad('it has ' + s.length + ' characters, which is not a possible IBAN length');
  let r = 0;
  for (const ch of s.slice(4) + s.slice(0, 4)) for (const d of ch >= 'A' ? String(ch.charCodeAt(0) - 55) : ch) r = (r * 10 + +d) % 97;
  if (r !== 1) return bad('the check digits do not match, so at least one character is wrong or swapped');
  return { ok: true, pretty, country, bank: cc === 'AE' ? s.slice(4, 7) : '', known: !!LEN[cc] };
}

export const mount = textTool({
  inputLabel: 'IBANs (one per line)', outputLabel: 'Result', downloadName: 'iban-check.txt', rows: 8,
  placeholder: 'AE07 0331 2345 6789 0123 456', sample: 'AE07 0331 2345 6789 0123 456\nAE07 0331 2345 6789 0123 465\nGB29 NWBK 6016 1331 9268 19',
  transform(text) {
    const rows = text.split('\n').filter((l) => l.trim()).map(check);
    return {
      text: rows.map((r) => (r.ok ? '✓ ' + r.pretty + '\n   Correct format - ' + r.country + (r.bank ? ', bank code ' + r.bank : '') + (r.known ? '' : ' (length not checked for this country)') : '✗ ' + r.pretty + '\n   Not valid: ' + r.why)).join('\n\n'),
      stats: [['Valid', rows.filter((r) => r.ok).length], ['Not valid', rows.filter((r) => !r.ok).length]],
    };
  },
  footer: 'A valid result means the number is written correctly. It does not prove that the account is open or who owns it, so confirm the name with the receiver before sending money.',
});
