/**
 * assets/js/tools/shared/auto-tool.js
 * Renders a tool that the site's auto-builder created from a JSON spec
 * (fields + formulas). Formulas are evaluated by a tiny arithmetic parser,
 * never with eval, so a spec cannot run code. Same grammar as autobuild/expr.php.
 */
import { formTool, money, num, pct } from './form-tool.js';

const FUNCS = {
  min: (...a) => Math.min(...a), max: (...a) => Math.max(...a),
  round: (x, d = 0) => { const f = Math.pow(10, d); return Math.round(x * f) / f; },
  abs: Math.abs, sqrt: Math.sqrt, pow: Math.pow, log: Math.log, exp: Math.exp, floor: Math.floor, ceil: Math.ceil,
};

function tokens(expr) {
  const re = /\s*(\d+(?:\.\d+)?|[a-z_][a-z0-9_]*|[-+*/^%(),])/y;
  const out = [];
  let m;
  re.lastIndex = 0;
  while (re.lastIndex < expr.length && (m = re.exec(expr))) out.push(m[1]);
  if (out.join('').replace(/\s+/g, '') !== expr.replace(/\s+/g, '')) throw new Error('Bad formula');
  return out;
}

export function evaluate(expr, vars) {
  const t = tokens(expr);
  let i = 0;
  const peek = () => t[i];
  const next = () => t[i++];
  function primary() {
    const tok = next();
    if (tok === undefined) throw new Error('Bad formula');
    if (tok === '-') return -power();
    if (tok === '+') return power();
    if (tok === '(') { const v = expr0(); if (next() !== ')') throw new Error('Bad formula'); return v; }
    if (/^\d/.test(tok)) return parseFloat(tok);
    if (Object.prototype.hasOwnProperty.call(FUNCS, tok)) {
      if (next() !== '(') throw new Error('Bad formula');
      const args = [];
      if (peek() !== ')') { do { args.push(expr0()); } while (peek() === ',' && next()); }
      if (next() !== ')') throw new Error('Bad formula');
      return FUNCS[tok](...args);
    }
    if (Object.prototype.hasOwnProperty.call(vars, tok)) return vars[tok];
    throw new Error('Unknown ' + tok);
  }
  function power() { const b = primary(); if (peek() === '^') { next(); return Math.pow(b, power()); } return b; }
  function term() {
    let v = power();
    while (['*', '/', '%'].includes(peek())) {
      const op = next(); const r = power();
      v = op === '*' ? v * r : op === '/' ? (r === 0 ? NaN : v / r) : (r === 0 ? NaN : v % r);
    }
    return v;
  }
  function expr0() {
    let v = term();
    while (['+', '-'].includes(peek())) { const op = next(); const r = term(); v = op === '+' ? v + r : v - r; }
    return v;
  }
  const v = expr0();
  if (i !== t.length) throw new Error('Bad formula');
  return v;
}

const FORMATS = {
  money: (v) => money(v),
  percent: (v) => pct(v),
  integer: (v) => num(Math.round(v), 0),
  number: (v) => num(v),
};

export function mountAuto(root, spec) {
  const fields = spec.fields.map((f) => (f.options
    ? { id: f.id, label: f.label, type: 'select', value: String(f.value), options: f.options.map(([v, l]) => [String(v), l]), hint: f.hint }
    : { id: f.id, label: f.label, value: f.value, hint: f.hint }));
  const mount = formTool({
    fields,
    compute(values) {
      const vars = {};
      for (const f of spec.fields) {
        const v = parseFloat(values[f.id]);
        if (!isFinite(v)) return null;
        vars[f.id] = v;
      }
      const rows = [];
      for (const o of spec.outputs) {
        // Optional { when, text }: show plain words while the "when" formula is zero or less.
        if (o.when && evaluate(o.when, vars) <= 0) { rows.push([o.label, o.text, !!o.highlight]); continue; }
        let v;
        try { v = evaluate(o.expr, vars); } catch (e) { return null; }
        if (!isFinite(v)) return null;
        rows.push([o.label, (FORMATS[o.format] || FORMATS.number)(v), !!o.highlight]);
      }
      return { rows, note: spec.note || '' };
    },
  });
  return mount(root);
}

/**
 * Tools whose code the auto-builder wrote run inside a sandboxed iframe
 * (api/app.php): no access to this page, cookies, storage or the network.
 * If the code crashes or never starts, the tool is hidden and reported so the
 * builder can take it down on its next run.
 */
export function mountApp(root, slug) {
  const frame = document.createElement('iframe');
  frame.src = '/api/app.php?s=' + encodeURIComponent(slug);
  frame.setAttribute('sandbox', 'allow-scripts allow-downloads');
  frame.setAttribute('allow', 'clipboard-write');
  frame.setAttribute('referrerpolicy', 'no-referrer');
  frame.setAttribute('loading', 'eager');
  frame.title = 'Tool';
  frame.style.cssText = 'width:100%;border:0;min-height:320px;display:block;background:transparent';
  const note = document.createElement('p');
  note.className = 'hint mt-2';
  note.textContent = 'This tool runs in a secure sandbox: it cannot access your data, this site or the internet.';
  let ready = false;
  function report() {
    try { navigator.sendBeacon('/api/insight.php', new Blob([JSON.stringify({ broken: slug })], { type: 'application/json' })); } catch (e) {}
  }
  function fail() {
    if (frame.dataset.failed) return;
    frame.dataset.failed = '1';
    frame.remove();
    const box = document.createElement('div');
    box.className = 'alert alert-info';
    box.textContent = 'This tool is being fixed. Please try again later or pick another tool from the menu.';
    root.prepend(box);
    report();
  }
  function onMsg(e) {
    if (e.source !== frame.contentWindow || !e.data || !e.data.shehanlyApp) return;
    if (e.data.shehanlyApp === 'ready') {
      ready = true;
      try { frame.contentWindow.postMessage({ shehanlyTheme: document.documentElement.classList.contains('dark') ? 'dark' : 'light' }, '*'); } catch (err) {}
    } else if (e.data.shehanlyApp === 'height') {
      frame.style.height = Math.min(Math.max(Number(e.data.h) || 320, 200), 4000) + 'px';
    } else if (e.data.shehanlyApp === 'error') {
      fail();
    }
  }
  window.addEventListener('message', onMsg);
  const timer = setTimeout(() => { if (!ready) fail(); }, 8000);
  root.append(frame, note);
  return () => { clearTimeout(timer); window.removeEventListener('message', onMsg); };
}
