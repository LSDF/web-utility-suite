/**
 * assets/js/tools/shared/form-tool.js
 * Shared UI for calculator / generator tools that take a few inputs and show
 * results as they are typed. Everything runs in the browser.
 *
 * formTool({
 *   fields: [{ id, label, type: 'number'|'text'|'select'|'date'|'textarea'|'color', value, options:[[v,l]], hint, step, placeholder, wide }],
 *   compute(values) -> { rows: [[label, value, highlight?]], text?: string, html?: string, note?: string } | null,
 *   textLabel: 'Generated text',   // label above the copyable text output
 *   htmlPreview: true,             // render result.html in a preview box
 *   downloadName: 'file.txt'
 * })
 */
import { h, copy, download } from '../../core/dom.js';

export const money = (n, cur) => {
  if (!isFinite(n)) return '—';
  const s = Number(n).toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
  return cur ? cur + ' ' + s : s;
};
export const num = (n, d = 2) => (isFinite(n) ? Number(n).toLocaleString('en-US', { maximumFractionDigits: d }) : '—');
export const pct = (n, d = 2) => (isFinite(n) ? num(n, d) + '%' : '—');

function makeInput(f) {
  const common = { id: 'f-' + f.id, class: 'field', placeholder: f.placeholder || '' };
  if (f.type === 'select') {
    const s = h('select', common, (f.options || []).map(([v, l]) => h('option', { value: v, text: l })));
    if (f.value !== undefined) s.value = f.value;
    return s;
  }
  if (f.type === 'textarea') return h('textarea', Object.assign(common, { rows: f.rows || 4, value: f.value || '' }));
  const type = f.type || 'number';
  const attrs = Object.assign(common, { type, value: f.value !== undefined ? String(f.value) : '' });
  if (type === 'number') { attrs.step = f.step || 'any'; attrs.inputmode = 'decimal'; }
  if (type === 'color') attrs.class = 'h-10 w-20 cursor-pointer rounded border border-slate-300';
  return h('input', attrs);
}

export function formTool(config) {
  return function mount(root) {
    const inputs = {};
    const fieldNodes = config.fields.map((f) => {
      const input = makeInput(f);
      inputs[f.id] = { el: input, def: f };
      return h('div', { class: f.wide || f.type === 'textarea' ? 'sm:col-span-2' : '' },
        h('label', { class: 'label', for: 'f-' + f.id, text: f.label }),
        input,
        f.hint ? h('p', { class: 'hint mt-1', text: f.hint }) : null);
    });

    const table = h('div', { class: 'grid gap-3 sm:grid-cols-2' });
    const textOut = h('textarea', { class: 'field mono', rows: config.textRows || 8, readonly: true });
    const textWrap = h('div', { class: 'hidden mt-4' },
      h('div', { class: 'mb-1 flex items-center justify-between' },
        h('span', { class: 'label mb-0', text: config.textLabel || 'Result' }),
        h('div', { class: 'flex gap-2' },
          h('button', { type: 'button', class: 'btn btn-ghost btn-sm', text: 'Copy', onclick: () => copy(textOut.value) }),
          config.downloadName ? h('button', { type: 'button', class: 'btn btn-ghost btn-sm', text: 'Download', onclick: () => download(config.downloadName, textOut.value, config.downloadMime || 'text/plain') }) : null)),
      textOut);
    const preview = h('div', { class: 'hidden card mt-4 overflow-auto' });
    const note = h('p', { class: 'hint mt-3' });

    function values() {
      const v = {};
      Object.keys(inputs).forEach((k) => {
        const { el, def } = inputs[k];
        v[k] = (def.type || 'number') === 'number' ? parseFloat(el.value) : el.value;
      });
      return v;
    }

    function update() {
      let res = null;
      try { res = config.compute(values()); } catch (e) { res = null; }
      table.textContent = '';
      textWrap.classList.add('hidden');
      preview.classList.add('hidden');
      note.textContent = '';
      if (!res) {
        table.append(h('p', { class: 'hint sm:col-span-2', text: config.emptyText || 'Fill in the fields above to see the result.' }));
        return;
      }
      (res.rows || []).forEach(([label, value, strong]) => {
        table.append(h('div', { class: 'stat' },
          h('p', { class: 'stat-label', text: label }),
          h('p', { class: 'stat-value' + (strong ? ' is-accent' : ''), text: String(value) })));
      });
      if (res.text !== undefined) { textOut.value = res.text; textWrap.classList.remove('hidden'); }
      if (res.html !== undefined && config.htmlPreview) { preview.innerHTML = res.html; preview.classList.remove('hidden'); }
      if (res.note) note.textContent = res.note;
    }

    Object.values(inputs).forEach(({ el }) => { el.addEventListener('input', update); el.addEventListener('change', update); });

    root.append(...[
      h('section', { class: 'card' }, h('div', { class: 'grid gap-4 sm:grid-cols-2' }, fieldNodes)),
      h('section', { class: 'mt-4' }, table, textWrap, preview, note),
      config.footer ? h('p', { class: 'hint mt-3', text: config.footer }) : null,
    ].filter(Boolean)); // append(null) would print the word "null"
    update();
    return () => {};
  };
}
