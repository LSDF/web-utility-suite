/** Test a regular expression against text, with highlighted matches and groups. */
import { h, copy } from '../core/dom.js';
const esc = (s) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;');
export function mount(root) {
  const pattern = h('input', { class: 'field mono', type: 'text', value: '\\b[\\w.+-]+@[\\w-]+\\.[\\w.]+\\b', spellcheck: 'false' });
  const flags = h('input', { class: 'field mono w-24', type: 'text', value: 'gi', spellcheck: 'false' });
  const text = h('textarea', { class: 'field mono', rows: 8, spellcheck: 'false' });
  text.value = 'Contact sales@example.com or support@shehanly.com.\nOld address: info@old-site.ae';
  const view = h('div', { class: 'card mono whitespace-pre-wrap text-sm' });
  const list = h('div', { class: 'mt-3 space-y-1 text-sm mono' });
  const status = h('p', { class: 'hint mt-2' });
  const replaceWith = h('input', { class: 'field mono', type: 'text', placeholder: 'Replace with (optional), e.g. [hidden] or $1' });
  const replaced = h('textarea', { class: 'field mono', rows: 4, readonly: true });
  function run() {
    list.textContent = ''; status.textContent = '';
    let re;
    try { re = new RegExp(pattern.value, flags.value.replace(/[^dgimsuy]/g, '')); } catch (e) { view.textContent = text.value; status.textContent = 'Invalid pattern: ' + e.message; return; }
    const g = re.global ? re : new RegExp(re.source, re.flags + 'g');
    let html = '', last = 0, n = 0, m;
    const src = text.value;
    while ((m = g.exec(src)) && n < 1000) {
      if (m[0] === '') { g.lastIndex++; continue; }
      html += esc(src.slice(last, m.index)) + '<mark style="background:#fde68a;border-radius:3px">' + esc(m[0]) + '</mark>';
      last = m.index + m[0].length; n++;
      list.append(h('div', { text: n + '. "' + m[0] + '" at ' + m.index + (m.length > 1 ? '  groups: ' + m.slice(1).map((x, i) => '$' + (i + 1) + '=' + JSON.stringify(x)).join(', ') : '') }));
      if (!re.global) break;
    }
    view.innerHTML = html + esc(src.slice(last));
    status.textContent = n + ' match' + (n === 1 ? '' : 'es');
    replaced.value = replaceWith.value ? src.replace(re, replaceWith.value) : '';
  }
  [pattern, flags, text, replaceWith].forEach((el) => el.addEventListener('input', run));
  root.append(
    h('div', { class: 'grid gap-3 sm:grid-cols-[1fr_auto]' },
      h('div', {}, h('label', { class: 'label', text: 'Pattern' }), pattern),
      h('div', {}, h('label', { class: 'label', text: 'Flags' }), flags)),
    h('label', { class: 'label mt-3', text: 'Test text' }), text,
    h('p', { class: 'label mt-4', text: 'Matches' }), view, status, list,
    h('label', { class: 'label mt-4', text: 'Replace' }), replaceWith,
    h('div', { class: 'mt-2' }, replaced, h('button', { type: 'button', class: 'btn btn-ghost btn-sm mt-2', text: 'Copy result', onclick: () => copy(replaced.value) })),
    h('p', { class: 'hint mt-3', text: 'Uses JavaScript regular expressions. Flags: g global, i ignore case, m multiline, s dot matches newline, u unicode. Your text never leaves the browser.' })
  );
  run();
  return () => {};
}
