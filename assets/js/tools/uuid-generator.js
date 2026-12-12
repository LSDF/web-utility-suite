/**
 * assets/js/tools/uuid-generator.js
 * Bulk random v4 UUIDs from crypto.randomUUID (with a getRandomValues fallback).
 */
import { h, btn, ghost, checkbox, copy, download, outputBox } from '../core/dom.js';

function uuid4() {
  if (crypto.randomUUID) return crypto.randomUUID();
  const b = crypto.getRandomValues(new Uint8Array(16));
  b[6] = (b[6] & 0x0f) | 0x40;
  b[8] = (b[8] & 0x3f) | 0x80;
  const x = Array.from(b, (v) => v.toString(16).padStart(2, '0')).join('');
  return x.slice(0, 8) + '-' + x.slice(8, 12) + '-' + x.slice(12, 16) + '-' + x.slice(16, 20) + '-' + x.slice(20);
}

export function mount(root) {
  const count = h('input', { class: 'field', type: 'number', min: 1, max: 1000, value: 5, id: 'uuid-count', inputmode: 'numeric' });
  const upper = checkbox('uuid-upper', 'Uppercase', false);
  const noHyphen = checkbox('uuid-nohyphen', 'No hyphens', false);
  const braces = checkbox('uuid-braces', 'Wrap in {braces}', false);
  const quotes = checkbox('uuid-quotes', 'Quote and comma-separate (for code)', false);
  const out = outputBox('UUIDs', { rows: 8 });
  const single = h('p', { class: 'mono break-all text-lg font-semibold text-brand-600 dark:text-brand-400' });

  function generate() {
    const n = Math.min(1000, Math.max(1, parseInt(count.value, 10) || 1));
    const list = [];
    for (let i = 0; i < n; i++) {
      let id = uuid4();
      if (noHyphen.input.checked) id = id.replace(/-/g, '');
      if (upper.input.checked) id = id.toUpperCase();
      if (braces.input.checked) id = '{' + id + '}';
      if (quotes.input.checked) id = '"' + id + '"';
      list.push(id);
    }
    out.output.value = list.join(quotes.input.checked ? ',\n' : '\n');
    single.textContent = list[0];
  }

  [upper, noHyphen, braces, quotes].forEach((c) => c.input.addEventListener('change', generate));
  root.append(
    h('div', { class: 'stat flex flex-wrap items-center justify-between gap-3' },
      h('div', { class: 'min-w-0' }, h('p', { class: 'stat-label', text: 'Your UUID' }), single),
      ghost('Copy', { onclick: () => copy(single.textContent) })),
    h('div', { class: 'mt-5 grid gap-4 sm:grid-cols-[10rem_1fr] sm:items-end' },
      h('div', {}, h('label', { class: 'label', for: 'uuid-count', text: 'How many (1-1000)' }), count),
      h('div', { class: 'flex flex-wrap gap-x-5 gap-y-2' }, upper, noHyphen, braces, quotes)),
    h('div', { class: 'mt-4 flex flex-wrap gap-2' },
      btn('Generate', { onclick: generate }),
      ghost('Download .txt', { onclick: () => download('uuids.txt', out.output.value, 'text/plain') })),
    h('div', { class: 'mt-4' }, out)
  );
  generate();
  return () => {};
}
