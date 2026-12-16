/**
 * assets/js/tools/invoice-generator.js
 * Build a simple invoice or tax invoice with line items and VAT, then print or
 * save it as PDF with the browser. Details are kept only in this browser
 * (localStorage) so the next invoice is quicker. Nothing is uploaded.
 */
import { h } from '../core/dom.js';

const KEY = 'shehanly-invoice-v1';
const esc = (s) => String(s == null ? '' : s).replace(/&/g, '&amp;').replace(/</g, '&lt;');
const money = (n) => Number(n || 0).toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
const today = new Date().toISOString().slice(0, 10);

function load() { try { return JSON.parse(localStorage.getItem(KEY)) || null; } catch (e) { return null; } }
function save(d) { try { localStorage.setItem(KEY, JSON.stringify(d)); } catch (e) { /* storage blocked */ } }

export function mount(root) {
  const saved = load();
  const state = saved || {
    from: 'Your Business Name\nOffice 12, Business Bay\nDubai, UAE', trn: '', to: 'Client Name\nClient address', number: 'INV-001', date: today, due: '',
    currency: 'AED', vat: '5', notes: 'Bank: ...\nIBAN: ...\nThank you for your business.', items: [{ d: 'Social media management - December', q: 1, p: 2500 }]
  };
  const f = (key, attrs) => {
    const el = attrs && attrs.rows ? h('textarea', Object.assign({ class: 'field' }, attrs)) : h('input', Object.assign({ class: 'field', type: 'text' }, attrs || {}));
    el.value = state[key];
    el.addEventListener('input', () => { state[key] = el.value; render(); });
    return el;
  };
  const itemsBox = h('div', { class: 'space-y-2' });
  const preview = h('div', { class: 'card mt-4 bg-white text-slate-900', style: 'color:#111;background:#fff' });

  function drawItems() {
    itemsBox.textContent = '';
    state.items.forEach((it, i) => {
      const d = h('input', { class: 'field', type: 'text', value: it.d, placeholder: 'Description' });
      const q = h('input', { class: 'field', type: 'number', step: 'any', value: it.q });
      const p = h('input', { class: 'field', type: 'number', step: 'any', value: it.p });
      d.oninput = () => { it.d = d.value; render(); };
      q.oninput = () => { it.q = parseFloat(q.value) || 0; render(); };
      p.oninput = () => { it.p = parseFloat(p.value) || 0; render(); };
      itemsBox.append(h('div', { class: 'grid gap-2 grid-cols-[1fr_5rem_7rem_auto] items-center' }, d, q, p,
        h('button', { type: 'button', class: 'btn btn-ghost btn-sm', text: '✕', title: 'Remove line', onclick: () => { state.items.splice(i, 1); drawItems(); render(); } })));
    });
  }

  function render() {
    save(state);
    const vat = parseFloat(state.vat) || 0;
    const sub = state.items.reduce((a, it) => a + (it.q || 0) * (it.p || 0), 0);
    const tax = sub * vat / 100;
    const cur = esc(state.currency);
    const title = vat > 0 && state.trn ? 'TAX INVOICE' : 'INVOICE';
    preview.innerHTML = '<div id="inv" style="font-family:Arial,Helvetica,sans-serif;font-size:13px;line-height:1.5;padding:8px">'
      + '<div style="display:flex;justify-content:space-between;gap:24px;flex-wrap:wrap"><div style="white-space:pre-line"><strong style="font-size:16px">' + esc(state.from.split('\n')[0]) + '</strong>\n' + esc(state.from.split('\n').slice(1).join('\n')) + (state.trn ? '\nTRN: ' + esc(state.trn) : '') + '</div>'
      + '<div style="text-align:right"><div style="font-size:22px;font-weight:bold;letter-spacing:.05em">' + title + '</div><div>No: ' + esc(state.number) + '</div><div>Date: ' + esc(state.date) + '</div>' + (state.due ? '<div>Due: ' + esc(state.due) + '</div>' : '') + '</div></div>'
      + '<div style="margin:18px 0;white-space:pre-line"><div style="font-size:11px;text-transform:uppercase;color:#666">Bill to</div>' + esc(state.to) + '</div>'
      + '<table style="width:100%;border-collapse:collapse"><thead><tr style="background:#f3f4f6"><th style="text-align:left;padding:6px">Description</th><th style="text-align:right;padding:6px">Qty</th><th style="text-align:right;padding:6px">Price</th><th style="text-align:right;padding:6px">Amount</th></tr></thead><tbody>'
      + state.items.map((it) => '<tr><td style="padding:6px;border-bottom:1px solid #eee">' + esc(it.d) + '</td><td style="padding:6px;text-align:right;border-bottom:1px solid #eee">' + esc(it.q) + '</td><td style="padding:6px;text-align:right;border-bottom:1px solid #eee">' + money(it.p) + '</td><td style="padding:6px;text-align:right;border-bottom:1px solid #eee">' + money((it.q || 0) * (it.p || 0)) + '</td></tr>').join('')
      + '</tbody></table><div style="margin-top:12px;margin-left:auto;max-width:280px">'
      + '<div style="display:flex;justify-content:space-between"><span>Subtotal</span><span>' + cur + ' ' + money(sub) + '</span></div>'
      + (vat > 0 ? '<div style="display:flex;justify-content:space-between"><span>VAT ' + vat + '%</span><span>' + cur + ' ' + money(tax) + '</span></div>' : '')
      + '<div style="display:flex;justify-content:space-between;font-weight:bold;font-size:15px;border-top:2px solid #111;margin-top:4px;padding-top:4px"><span>Total</span><span>' + cur + ' ' + money(sub + tax) + '</span></div></div>'
      + (state.notes ? '<div style="margin-top:24px;white-space:pre-line;color:#444">' + esc(state.notes) + '</div>' : '') + '</div>';
  }

  function printIt() {
    const w = window.open('', '_blank');
    if (!w) return;
    w.document.write('<!doctype html><html><head><title>' + esc(state.number) + '</title><style>@page{margin:16mm}body{margin:0}</style></head><body>' + preview.innerHTML + '<script>window.onload=function(){window.print()}<\/script></body></html>');
    w.document.close();
  }

  root.append(
    h('section', { class: 'card' },
      h('div', { class: 'grid gap-4 sm:grid-cols-2' },
        h('div', {}, h('label', { class: 'label', text: 'From (your business)' }), f('from', { rows: 4 })),
        h('div', {}, h('label', { class: 'label', text: 'Bill to' }), f('to', { rows: 4 })),
        h('div', {}, h('label', { class: 'label', text: 'Invoice number' }), f('number')),
        h('div', {}, h('label', { class: 'label', text: 'Your TRN (if VAT registered)' }), f('trn', { placeholder: '15-digit Tax Registration Number' })),
        h('div', {}, h('label', { class: 'label', text: 'Invoice date' }), f('date', { type: 'date' })),
        h('div', {}, h('label', { class: 'label', text: 'Due date (optional)' }), f('due', { type: 'date' })),
        h('div', {}, h('label', { class: 'label', text: 'Currency' }), f('currency')),
        h('div', {}, h('label', { class: 'label', text: 'VAT %' }), f('vat', { type: 'number', step: 'any' }))),
      h('p', { class: 'label mt-4', text: 'Items (description, quantity, unit price)' }), itemsBox,
      h('button', { type: 'button', class: 'btn btn-ghost btn-sm mt-2', text: '+ Add line', onclick: () => { state.items.push({ d: '', q: 1, p: 0 }); drawItems(); render(); } }),
      h('div', { class: 'mt-4' }, h('label', { class: 'label', text: 'Notes / payment details' }), f('notes', { rows: 3 }))),
    h('div', { class: 'mt-4 flex flex-wrap gap-2' },
      h('button', { type: 'button', class: 'btn btn-primary', text: 'Print or save as PDF', onclick: printIt }),
      h('button', { type: 'button', class: 'btn btn-ghost', text: 'Start a new invoice', onclick: () => { state.to = 'Client Name\nClient address'; state.items = [{ d: '', q: 1, p: 0 }]; state.number = state.number.replace(/(\d+)$/, (m) => String(+m + 1).padStart(m.length, '0')); state.date = today; state.due = ''; mountAgain(); } })),
    preview,
    h('p', { class: 'hint mt-3', text: 'Your business details are remembered in this browser only, so the next invoice is quicker. Nothing is uploaded. When TRN and VAT are filled in, the heading changes to TAX INVOICE.' })
  );
  function mountAgain() { root.textContent = ''; save(state); mount(root); }
  drawItems(); render();
  return () => {};
}
