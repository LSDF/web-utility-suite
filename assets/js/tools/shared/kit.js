/**
 * assets/js/tools/shared/kit.js
 * Small language for the tool kits (kit-*.js). A kit is a list of definitions;
 * each one carries its own page text and its own maths, so the page, the tool
 * and the automatic check (scripts/kits.mjs) can never disagree.
 */
import { formTool } from './form-tool.js';
import { textTool } from './text-tool.js';

/** Readable number: 1,234.57 / 0.0123457 / 1.2e-9 */
export function fmt(n) {
  if (typeof n !== 'number') return String(n);
  if (!isFinite(n)) return '—';
  if (n === 0) return '0';
  const a = Math.abs(n);
  if (a >= 1e15 || a < 1e-6) return n.toExponential(5).replace(/\.?0+e/, 'e').replace('e+', 'e');
  if (a >= 1000) return n.toLocaleString('en-US', { maximumFractionDigits: 2 });
  return Number(n.toPrecision(6)).toLocaleString('en-US', { maximumFractionDigits: 12 });
}
export const cash = (n) => (isFinite(n) ? n.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 }) : '—');
export const per = (n) => fmt(Math.round(n * 1e4) / 1e4) + '%';

/** "id:Label=default" ; "id:Label=default[value|Text,value|Text]" ; "id:Label=..text" with a type after ! (date, text, textarea) */
export function fields(spec) {
  return spec.split(/;(?=\w+(?:!\w+)?:)/).map((s) => s.trim()).filter(Boolean).map((s) => {
    const m = s.match(/^(\w+)(?:!(\w+))?:([^=]+)=([^[]*)(?:\[(.*)\])?$/);
    if (!m) throw new Error('Bad field: ' + s);
    const [, id, type, label, value, opts] = m;
    if (opts) return { id, label, type: 'select', value, options: opts.split(',').map((o) => { const [v, l] = o.split('|'); return [v, l || v]; }) };
    return { id, label, value: value.replace(/\\n/g, '\n'), type: type || 'number' };
  });
}

/** Calculator: fn(values) -> { label: number | text, ... }; the first line is the main answer. */
export const calc = (slug, nav, about, spec, fn, how) => ({ slug, nav, about, how, kind: 'calc', fields: fields(spec), fn });
/** Text in, text out. fn(text, options) -> string; opts uses the same field language (selects only). */
export const text = (slug, nav, about, sample, fn, opts, how) => ({ slug, nav, about, how, kind: 'text', sample, fn, opts: opts ? fields(opts) : [] });

export function run(def, v) {
  for (const f of def.fields) if (f.type === 'number' && !isFinite(v[f.id])) return null;
  const vals = { ...v };
  def.fields.forEach((f) => { if (f.type === 'select' && f.options.every((o) => isFinite(o[0]))) vals[f.id] = +v[f.id]; });
  const out = def.fn(vals);
  if (!out) return null;
  return { rows: Object.entries(out).filter(([k]) => k[0] !== '_').map(([k, x], i) => [k, fmt(x), i === 0]), text: out._text, note: out._note, out };
}

export function mountDef(def) {
  if (def.kind === 'text') {
    return textTool({ sample: def.sample, footer: def.how, transform: (t, o) => def.fn(t.replace(/\r/g, ''), o), options: def.opts.map((f) => ({ id: f.id, label: f.label, choices: f.options, value: f.value })), downloadName: def.slug + '.txt' });
  }
  return formTool({
    fields: def.fields, footer: def.how, textLabel: 'Details', htmlPreview: !!def.preview,
    compute: (v) => { const r = run(def, v); if (r && def.preview) r.html = '<div style="' + def.preview(r.out).replace(/"/g, '') + '"></div>'; return r; },
  });
}
export const kit = (defs) => Object.fromEntries(defs.map((d) => [d.slug, d.mount || mountDef(d)]));
