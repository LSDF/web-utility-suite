/**
 * assets/js/tools/case-converter.js
 * UPPER, lower, Title, Sentence, camel, Pascal, snake, kebab, CONSTANT... Offline.
 */
import { h, area, ghost, copy } from '../core/dom.js';

const SMALL = new Set('a an and as at but by for from in into nor of on or over per the to up via vs with'.split(' '));

function words(s) {
  return s
    .replace(/([a-z0-9])([A-Z])/g, '$1 $2')
    .replace(/([A-Z]+)([A-Z][a-z])/g, '$1 $2')
    .split(/[^\p{L}\p{N}]+/u)
    .filter(Boolean);
}
const cap = (w) => w.charAt(0).toLocaleUpperCase() + w.slice(1).toLocaleLowerCase();

export const CASES = {
  upper: (s) => s.toLocaleUpperCase(),
  lower: (s) => s.toLocaleLowerCase(),
  title: (s) => s.toLocaleLowerCase().replace(/[\p{L}\p{N}][\p{L}\p{N}'’]*/gu, (w, i, all) => {
    const before = all.slice(0, i);
    const first = !/[\p{L}\p{N}]/u.test(before) || /[.!?:]\s*$/.test(before);
    return !first && SMALL.has(w) ? w : cap(w);
  }),
  sentence: (s) => s.toLocaleLowerCase().replace(/(^\s*|[.!?]\s+|\n\s*)(\p{L})/gu, (m, p, c) => p + c.toLocaleUpperCase()).replace(/\bi\b/g, 'I'),
  camel: (s) => s.split('\n').map((l) => words(l).map((w, i) => (i ? cap(w) : w.toLocaleLowerCase())).join('')).join('\n'),
  pascal: (s) => s.split('\n').map((l) => words(l).map(cap).join('')).join('\n'),
  snake: (s) => s.split('\n').map((l) => words(l).map((w) => w.toLocaleLowerCase()).join('_')).join('\n'),
  kebab: (s) => s.split('\n').map((l) => words(l).map((w) => w.toLocaleLowerCase()).join('-')).join('\n'),
  constant: (s) => s.split('\n').map((l) => words(l).map((w) => w.toLocaleUpperCase()).join('_')).join('\n'),
  alternating: (s) => { let i = 0; return s.replace(/\p{L}/gu, (c) => (i++ % 2 ? c.toLocaleUpperCase() : c.toLocaleLowerCase())); },
  inverse: (s) => s.replace(/\p{L}/gu, (c) => (c === c.toLocaleUpperCase() ? c.toLocaleLowerCase() : c.toLocaleUpperCase())),
};

const LABELS = [['upper', 'UPPERCASE'], ['lower', 'lowercase'], ['title', 'Title Case'], ['sentence', 'Sentence case'], ['camel', 'camelCase'],
  ['pascal', 'PascalCase'], ['snake', 'snake_case'], ['kebab', 'kebab-case'], ['constant', 'CONSTANT_CASE'], ['alternating', 'aLtErNaTiNg'], ['inverse', 'iNVERSE']];

export function mount(root) {
  const text = area({ rows: 8, id: 'case-in', placeholder: 'Type or paste your text here...', class: 'field' });
  text.value = 'the quick brown fox jumps over the lazy dog';
  const stats = h('p', { class: 'hint' });
  let history = [];
  const update = () => { stats.textContent = text.value.length + ' characters · ' + (text.value.trim() ? text.value.trim().split(/\s+/).length : 0) + ' words'; };
  text.addEventListener('input', update);

  const buttons = h('div', { class: 'flex flex-wrap gap-2' }, LABELS.map(([k, label]) =>
    h('button', { type: 'button', class: 'btn btn-ghost btn-sm', text: label, onclick: () => { history.push(text.value); text.value = CASES[k](text.value); update(); } })));

  root.append(
    h('label', { class: 'label', for: 'case-in', text: 'Your text' }), text,
    h('div', { class: 'mt-1' }, stats),
    h('div', { class: 'mt-4' }, buttons),
    h('div', { class: 'mt-4 flex flex-wrap gap-2' },
      h('button', { type: 'button', class: 'btn btn-primary', text: 'Copy text', onclick: () => copy(text.value) }),
      ghost('Undo', { onclick: () => { if (history.length) { text.value = history.pop(); update(); } } }),
      ghost('Clear', { onclick: () => { history.push(text.value); text.value = ''; update(); text.focus(); } }))
  );
  update();
  return () => {};
}
