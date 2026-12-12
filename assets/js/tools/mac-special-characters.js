/**
 * assets/js/tools/mac-special-characters.js
 * Special characters, symbols and accents: click to copy, and how to type
 * each one on a Mac keyboard (US / ABC layout). Offline.
 */
import { h, copy } from '../core/dom.js';

// [char, name, how to type on a Mac (US / ABC layout), group]
const C = [
  ['€', 'Euro', '⌥ ⇧ 2', 'Money'], ['£', 'Pound', '⌥ 3', 'Money'], ['¢', 'Cent', '⌥ 4', 'Money'], ['¥', 'Yen', '⌥ Y', 'Money'],
  ['©', 'Copyright', '⌥ G', 'Signs'], ['®', 'Registered', '⌥ R', 'Signs'], ['™', 'Trademark', '⌥ 2', 'Signs'], ['§', 'Section', '⌥ 6', 'Signs'],
  ['¶', 'Paragraph', '⌥ 7', 'Signs'], ['†', 'Dagger', '⌥ T', 'Signs'], ['‡', 'Double dagger', '⌥ ⇧ 7', 'Signs'], ['°', 'Degree', '⌥ ⇧ 8', 'Signs'],
  ['•', 'Bullet', '⌥ 8', 'Punctuation'], ['…', 'Ellipsis', '⌥ ;', 'Punctuation'], ['–', 'En dash', '⌥ -', 'Punctuation'], ['—', 'Em dash', '⌥ ⇧ -', 'Punctuation'],
  ['“', 'Left double quote', '⌥ [', 'Punctuation'], ['”', 'Right double quote', '⌥ ⇧ [', 'Punctuation'], ['‘', 'Left single quote', '⌥ ]', 'Punctuation'], ['’', 'Right single quote / apostrophe', '⌥ ⇧ ]', 'Punctuation'],
  ['«', 'Left guillemet', '⌥ \\', 'Punctuation'], ['»', 'Right guillemet', '⌥ ⇧ \\', 'Punctuation'], ['¿', 'Inverted question mark', '⌥ ⇧ /', 'Punctuation'], ['¡', 'Inverted exclamation mark', '⌥ 1', 'Punctuation'],
  ['≠', 'Not equal', '⌥ =', 'Maths'], ['≈', 'Almost equal', '⌥ X', 'Maths'], ['±', 'Plus or minus', '⌥ ⇧ =', 'Maths'], ['÷', 'Divide', '⌥ /', 'Maths'],
  ['≤', 'Less than or equal', '⌥ ,', 'Maths'], ['≥', 'Greater than or equal', '⌥ .', 'Maths'], ['√', 'Square root', '⌥ V', 'Maths'], ['∞', 'Infinity', '⌥ 5', 'Maths'],
  ['π', 'Pi', '⌥ P', 'Maths'], ['µ', 'Micro', '⌥ M', 'Maths'], ['∑', 'Sum', '⌥ W', 'Maths'], ['∆', 'Delta / increment', '⌥ J', 'Maths'],
  ['Ω', 'Omega / ohm', '⌥ Z', 'Maths'], ['∫', 'Integral', '⌥ B', 'Maths'], ['∂', 'Partial derivative', '⌥ D', 'Maths'], ['¬', 'Not sign', '⌥ L', 'Maths'],
  ['ß', 'Sharp s (German)', '⌥ S', 'Letters'], ['å', 'a with ring', '⌥ A', 'Letters'], ['ø', 'o with stroke', '⌥ O', 'Letters'], ['æ', 'ae', "⌥ '", 'Letters'],
  ['œ', 'oe', '⌥ Q', 'Letters'], ['ç', 'c with cedilla', '⌥ C', 'Letters'], ['ƒ', 'Florin / function', '⌥ F', 'Letters'], ['˚', 'Ring above', '⌥ K', 'Letters'],
  ['é', 'e acute', '⌥ E, then E', 'Accents'], ['è', 'e grave', '⌥ `, then E', 'Accents'], ['ê', 'e circumflex', '⌥ I, then E', 'Accents'], ['ë', 'e umlaut', '⌥ U, then E', 'Accents'],
  ['ñ', 'n tilde', '⌥ N, then N', 'Accents'], ['á', 'a acute', '⌥ E, then A', 'Accents'], ['ü', 'u umlaut', '⌥ U, then U', 'Accents'], ['ö', 'o umlaut', '⌥ U, then O', 'Accents'],
  ['⌘', 'Command key symbol', 'copy it, or use Emoji & Symbols (⌃ ⌘ Space)', 'Mac keys'], ['⌥', 'Option key symbol', 'copy it, or use Emoji & Symbols (⌃ ⌘ Space)', 'Mac keys'],
  ['⌃', 'Control key symbol', 'copy it, or use Emoji & Symbols (⌃ ⌘ Space)', 'Mac keys'], ['⇧', 'Shift key symbol', 'copy it, or use Emoji & Symbols (⌃ ⌘ Space)', 'Mac keys'],
  ['⌫', 'Delete key symbol', 'copy it', 'Mac keys'], ['⎋', 'Escape key symbol', 'copy it', 'Mac keys'], ['⏏', 'Eject symbol', 'copy it', 'Mac keys'], ['↩', 'Return symbol', 'copy it', 'Mac keys'],
  ['→', 'Right arrow', 'copy it', 'Arrows'], ['←', 'Left arrow', 'copy it', 'Arrows'], ['↑', 'Up arrow', 'copy it', 'Arrows'], ['↓', 'Down arrow', 'copy it', 'Arrows'],
  ['✓', 'Check mark', 'copy it', 'Arrows'], ['✗', 'Cross mark', 'copy it', 'Arrows'], ['★', 'Star', 'copy it', 'Arrows'], ['♥', 'Heart', 'copy it', 'Arrows'],
];

export function mount(root) {
  const search = h('input', { class: 'field', type: 'search', placeholder: 'Search: euro, degree, e acute, arrow...', id: 'sym-search', autocomplete: 'off' });
  const tray = h('input', { class: 'field text-xl', type: 'text', placeholder: 'Characters you click collect here', id: 'sym-tray' });
  const grid = h('div', { class: 'mt-4' });

  function render() {
    const words = search.value.trim().toLowerCase().split(/\s+/).filter(Boolean);
    const rows = C.filter((c) => words.every((w) => (c[0] + ' ' + c[1] + ' ' + c[3]).toLowerCase().includes(w)));
    grid.textContent = '';
    if (!rows.length) { grid.append(h('p', { class: 'hint', text: 'Nothing found. Tip: on a Mac, press ⌃ ⌘ Space to open Emoji & Symbols, which has every character.' })); return; }
    [...new Set(rows.map((r) => r[3]))].forEach((g) => {
      grid.append(h('h3', { class: 'mb-2 mt-5 text-sm font-semibold uppercase tracking-wide text-slate-500', text: g }),
        h('div', { class: 'grid grid-cols-2 gap-2 sm:grid-cols-3 lg:grid-cols-4' }, rows.filter((r) => r[3] === g).map((r) =>
          h('button', { type: 'button', class: 'sym-card', title: 'Copy ' + r[1], onclick: () => { copy(r[0]); tray.value += r[0]; } },
            h('span', { class: 'sym-char', text: r[0] }),
            h('span', { class: 'min-w-0 text-left' }, h('span', { class: 'block truncate text-sm font-semibold', text: r[1] }), h('span', { class: 'block text-xs text-slate-500', text: r[2] }))))));
    });
  }
  search.addEventListener('input', render);

  root.append(
    h('div', { class: 'grid gap-4 md:grid-cols-2' },
      h('div', {}, h('label', { class: 'label', for: 'sym-search', text: 'Find a character' }), search),
      h('div', {}, h('label', { class: 'label', for: 'sym-tray', text: 'Your characters' }), h('div', { class: 'flex gap-2' }, tray,
        h('button', { type: 'button', class: 'btn btn-ghost', text: 'Copy', onclick: () => copy(tray.value) })))),
    h('p', { class: 'hint mt-3', text: 'Click any character to copy it. ⌥ is the Option key. "⌥ E, then E" means press Option+E, let go, then press E. Shortcuts are for the US / ABC keyboard layout; on many Macs you can also hold a letter key down to pick an accent.' }),
    grid);
  render();
  return () => {};
}
