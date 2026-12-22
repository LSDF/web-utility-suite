/**
 * assets/js/tools/shared/text-tool.js
 * Shared UI for "paste text in, get text out" tools (converters, formatters,
 * minifiers, fancy text). Runs entirely in the browser.
 *
 * textTool({
 *   inputLabel, placeholder, sample,
 *   options: [{ id, label, choices: [[v,l]], value }],
 *   transform(text, opts) -> string | { text, html?, stats?: [[label, value]] },   (throw Error for a user message)
 *   outputLabel, downloadName, downloadMime, live: true, buttonLabel
 * })
 */
import { h, copy, download, alertBox, debounce } from '../../core/dom.js';

export function textTool(config) {
  return function mount(root) {
    const input = h('textarea', { class: 'field mono', rows: config.rows || 10, spellcheck: 'false', placeholder: config.placeholder || '' });
    const output = h('textarea', { class: 'field mono', rows: config.rows || 10, readonly: true, spellcheck: 'false' });
    const errors = h('div', { class: 'mt-2' });
    const stats = h('div', { class: 'mt-3 flex flex-wrap gap-2' });
    const preview = h('div', { class: 'card mt-4 hidden overflow-auto' });
    const opts = {};
    const optNodes = (config.options || []).map((o) => {
      const s = h('select', { class: 'field', id: 'o-' + o.id }, o.choices.map(([v, l]) => h('option', { value: v, text: l })));
      if (o.value !== undefined) s.value = o.value;
      opts[o.id] = s;
      return h('div', { class: 'min-w-[10rem]' }, h('label', { class: 'label', for: 'o-' + o.id, text: o.label }), s);
    });

    function run() {
      errors.textContent = '';
      stats.textContent = '';
      preview.classList.add('hidden');
      const text = input.value;
      if (!text.trim()) { output.value = ''; return; }
      const o = {};
      Object.keys(opts).forEach((k) => { o[k] = opts[k].value; });
      try {
        const res = config.transform(text, o);
        const r = typeof res === 'string' ? { text: res } : res;
        output.value = r.text || '';
        (r.stats || []).forEach(([l, v]) => stats.append(h('span', { class: 'badge', text: l + ': ' + v })));
        if (r.html !== undefined) { preview.innerHTML = r.html; preview.classList.remove('hidden'); }
      } catch (e) {
        output.value = '';
        errors.append(alertBox('error', e.message || 'Could not process this input.'));
      }
    }
    const lazy = debounce(run, 200);
    if (config.live !== false) input.addEventListener('input', lazy);
    Object.values(opts).forEach((s) => s.addEventListener('change', run));

    root.append(...[
      optNodes.length ? h('div', { class: 'mb-4 flex flex-wrap gap-3' }, optNodes) : null,
      h('div', { class: 'grid gap-4 lg:grid-cols-2' },
        h('div', {},
          h('div', { class: 'mb-1 flex items-center justify-between' },
            h('span', { class: 'label mb-0', text: config.inputLabel || 'Input' }),
            config.sample ? h('button', { type: 'button', class: 'btn btn-ghost btn-sm', text: 'Try an example', onclick: () => { input.value = config.sample; run(); } }) : null),
          input),
        h('div', {},
          h('div', { class: 'mb-1 flex items-center justify-between' },
            h('span', { class: 'label mb-0', text: config.outputLabel || 'Output' }),
            h('div', { class: 'flex gap-2' },
              h('button', { type: 'button', class: 'btn btn-ghost btn-sm', text: 'Copy', onclick: () => copy(output.value) }),
              config.downloadName ? h('button', { type: 'button', class: 'btn btn-ghost btn-sm', text: 'Download', onclick: () => download(config.downloadName, output.value, config.downloadMime || 'text/plain') }) : null)),
          output)),
      config.live === false ? h('div', { class: 'mt-3' }, h('button', { type: 'button', class: 'btn btn-primary', text: config.buttonLabel || 'Convert', onclick: run })) : null,
      errors, stats, preview,
      config.footer ? h('p', { class: 'hint mt-3', text: config.footer }) : null,
    ].filter(Boolean)); // append(null) would print the word "null"
    return () => {};
  };
}
