/**
 * assets/js/tools/text-compare.js
 * Compare two texts and highlight what changed: side by side or inline,
 * by line, word or character. jsdiff (BSD) in the browser.
 */
import { h, ghost, area, toast } from '../core/dom.js';
import { script, seg } from './shared/pdf-common.js';

export function mount(root) {
  const a = area({ rows: 10, id: 'diff-a', placeholder: 'Original text', class: 'field' });
  const b = area({ rows: 10, id: 'diff-b', placeholder: 'Changed text', class: 'field' });
  const out = h('div', { class: 'mt-4' });
  const summary = h('p', { class: 'text-sm font-semibold' });
  const opts = { by: 'words', view: 'inline', ignoreCase: false, ignoreSpace: false };
  const ic = h('input', { type: 'checkbox', id: 'diff-case', class: 'rounded border-slate-300 text-brand-600' });
  const iw = h('input', { type: 'checkbox', id: 'diff-space', class: 'rounded border-slate-300 text-brand-600' });

  async function run() {
    await script('/assets/vendor/diff.min.js');
    const D = window.Diff;
    out.textContent = '';
    const A = a.value, B = b.value;
    if (!A && !B) { summary.textContent = ''; return; }
    const o = { ignoreCase: ic.checked, ignoreWhitespace: iw.checked };
    let parts;
    if (opts.by === 'lines') parts = D.diffLines(A, B, { ignoreWhitespace: o.ignoreWhitespace, ignoreCase: o.ignoreCase });
    else if (opts.by === 'chars') parts = D.diffChars(A, B, { ignoreCase: o.ignoreCase });
    else parts = D.diffWordsWithSpace(A, B, { ignoreCase: o.ignoreCase });
    if (iw.checked && opts.by !== 'lines') parts = parts.filter((p) => !((p.added || p.removed) && !p.value.trim()));
    const added = parts.filter((p) => p.added).length, removed = parts.filter((p) => p.removed).length;
    summary.textContent = !added && !removed ? 'The two texts are identical.' : added + ' addition' + (added === 1 ? '' : 's') + ', ' + removed + ' removal' + (removed === 1 ? '' : 's') + '.';
    if (!added && !removed) return;
    if (opts.view === 'inline') {
      out.append(h('div', { class: 'diff-box' }, parts.map((p) => h(p.added ? 'ins' : p.removed ? 'del' : 'span', { text: p.value }))));
    } else {
      const left = h('div', { class: 'diff-box' }), right = h('div', { class: 'diff-box' });
      parts.forEach((p) => {
        if (!p.added) left.append(h(p.removed ? 'del' : 'span', { text: p.value }));
        if (!p.removed) right.append(h(p.added ? 'ins' : 'span', { text: p.value }));
      });
      out.append(h('div', { class: 'grid gap-3 md:grid-cols-2' }, h('div', {}, h('p', { class: 'label', text: 'Original' }), left), h('div', {}, h('p', { class: 'label', text: 'Changed' }), right)));
    }
  }
  let timer = null;
  const later = () => { clearTimeout(timer); timer = setTimeout(run, 250); };
  [a, b].forEach((x) => x.addEventListener('input', later));
  [ic, iw].forEach((x) => x.addEventListener('change', run));

  root.append(
    h('div', { class: 'grid gap-4 md:grid-cols-2' },
      h('div', {}, h('label', { class: 'label', for: 'diff-a', text: 'Original text' }), a),
      h('div', {}, h('label', { class: 'label', for: 'diff-b', text: 'Changed text' }), b)),
    h('div', { class: 'mt-3 flex flex-wrap items-end gap-4' },
      h('div', {}, h('span', { class: 'label', text: 'Compare by' }), seg([['words', 'Words'], ['lines', 'Lines'], ['chars', 'Characters']], opts.by, (v) => { opts.by = v; run(); })),
      h('div', {}, h('span', { class: 'label', text: 'Show' }), seg([['inline', 'Together'], ['side', 'Side by side']], opts.view, (v) => { opts.view = v; run(); })),
      h('label', { class: 'flex items-center gap-2 text-sm', for: 'diff-case' }, ic, 'Ignore capitals'),
      h('label', { class: 'flex items-center gap-2 text-sm', for: 'diff-space' }, iw, 'Ignore spaces'),
      ghost('Swap', { onclick: () => { const t = a.value; a.value = b.value; b.value = t; run(); } }),
      ghost('Clear', { onclick: () => { a.value = ''; b.value = ''; run(); } })),
    h('div', { class: 'mt-4' }, summary), out,
    h('p', { class: 'hint mt-3', text: 'Removed text is red and struck through; added text is green. Comparison happens in your browser: nothing is sent anywhere.' }));
  return () => {};
}
