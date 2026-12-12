/**
 * assets/js/tools/number-base-converter.js
 * Binary, octal, decimal, hexadecimal and any base 2-36, with BigInt so very
 * large numbers stay exact. Also text to binary / hex.
 */
import { h, copy, area } from '../core/dom.js';

const DIG = '0123456789abcdefghijklmnopqrstuvwxyz';

export function parseBase(str, base) {
  let s = String(str).trim().toLowerCase().replace(/[\s_]/g, '');
  let neg = false;
  if (s.startsWith('-')) { neg = true; s = s.slice(1); }
  s = s.replace(base === 16 ? /^0x/ : base === 2 ? /^0b/ : base === 8 ? /^0o/ : /^$/, '');
  if (!s) return null;
  const B = BigInt(base);
  let n = 0n;
  for (const ch of s) {
    const d = DIG.indexOf(ch);
    if (d < 0 || d >= base) throw new Error('"' + ch + '" is not a valid base-' + base + ' digit');
    n = n * B + BigInt(d);
  }
  return neg ? -n : n;
}
export const toBase = (n, base) => (n < 0n ? '-' + (-n).toString(base) : n.toString(base));

export function mount(root) {
  const fields = [[2, 'Binary (base 2)'], [8, 'Octal (base 8)'], [10, 'Decimal (base 10)'], [16, 'Hexadecimal (base 16)']];
  const inputs = {};
  const err = h('p', { class: 'hint mt-2 text-red-600' });
  const customBase = h('input', { class: 'field', type: 'number', min: 2, max: 36, value: 36, 'aria-label': 'Custom base', style: { width: '5rem' } });
  const customOut = h('input', { class: 'field mono', type: 'text', id: 'nb-custom', autocomplete: 'off' });
  const info = h('p', { class: 'hint mt-2' });
  let value = null;

  function render(skip) {
    fields.forEach(([b]) => { if (b !== skip) inputs[b].value = value === null ? '' : (b === 16 ? toBase(value, 16).toUpperCase() : toBase(value, b)); });
    const cb = Math.min(36, Math.max(2, parseInt(customBase.value, 10) || 36));
    if (skip !== 'custom') customOut.value = value === null ? '' : toBase(value, cb).toUpperCase();
    if (value === null) { info.textContent = ''; return; }
    const bits = value < 0n ? null : value.toString(2).length;
    info.textContent = bits ? bits + ' bit' + (bits === 1 ? '' : 's') + (bits <= 53 ? '' : ' (bigger than a JavaScript Number can hold exactly: shown exactly here)') + (bits <= 8 ? ' · fits in 1 byte' : bits <= 16 ? ' · fits in 2 bytes' : bits <= 32 ? ' · fits in 4 bytes' : bits <= 64 ? ' · fits in 8 bytes' : '') : 'Negative number';
  }
  function from(base, text) {
    err.textContent = '';
    try { value = parseBase(text, base); render(base); } catch (e) { err.textContent = e.message; }
  }
  fields.forEach(([b, name]) => {
    const inp = h('input', { class: 'field mono', type: 'text', id: 'nb-' + b, autocomplete: 'off', spellcheck: 'false' });
    inp.addEventListener('input', () => from(b, inp.value));
    inputs[b] = inp;
  });
  customOut.addEventListener('input', () => { err.textContent = ''; try { value = parseBase(customOut.value, Math.min(36, Math.max(2, parseInt(customBase.value, 10) || 36))); render('custom'); } catch (e) { err.textContent = e.message; } });
  customBase.addEventListener('input', () => render());

  // text <-> binary / hex
  const txt = area({ rows: 3, id: 'nb-text', placeholder: 'Type text to see it as binary and hex (UTF-8)', class: 'field' });
  const txtBin = area({ rows: 3, readonly: true, class: 'field mono', 'aria-label': 'Binary' });
  const txtHex = area({ rows: 2, readonly: true, class: 'field mono', 'aria-label': 'Hex' });
  txt.addEventListener('input', () => {
    const bytes = new TextEncoder().encode(txt.value);
    txtBin.value = Array.from(bytes, (x) => x.toString(2).padStart(8, '0')).join(' ');
    txtHex.value = Array.from(bytes, (x) => x.toString(16).padStart(2, '0').toUpperCase()).join(' ');
  });

  root.append(
    h('div', { class: 'grid gap-3' }, fields.map(([b, name]) => h('div', {}, h('label', { class: 'label', for: 'nb-' + b, text: name }),
      h('div', { class: 'flex gap-2' }, inputs[b], h('button', { type: 'button', class: 'btn btn-ghost btn-sm', text: 'Copy', onclick: () => copy(inputs[b].value) })))),
    h('div', {}, h('label', { class: 'label', for: 'nb-custom', text: 'Any other base (2-36)' }), h('div', { class: 'flex gap-2' }, customBase, customOut))),
    err, info,
    h('h3', { class: 'mt-6 text-sm font-semibold', text: 'Text to binary and hex' }),
    h('div', { class: 'mt-2 grid gap-2' }, txt, txtBin, txtHex));
  inputs[10].value = '255'; from(10, '255');
  return () => {};
}
