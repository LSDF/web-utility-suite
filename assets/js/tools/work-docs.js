/**
 * assets/js/tools/work-docs.js
 * Office paperwork: quotes, receipts, purchase orders, delivery notes, credit notes,
 * payslips, expense claims, meeting minutes, CVs, a task board and a Gantt chart.
 * Everything typed here stays in this browser (localStorage). Nothing is uploaded.
 */
import { h } from '../core/dom.js';

const esc = (s) => String(s == null ? '' : s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
const money = (n) => Number(n || 0).toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
const num = (v) => { const n = parseFloat(v); return isFinite(n) ? n : 0; };
const cents = (n) => Math.round((n + Number.EPSILON) * 100) / 100;
const iso = (d) => new Date(d.getTime() - d.getTimezoneOffset() * 60000).toISOString().slice(0, 10);
const day = (n) => { const d = new Date(); d.setDate(d.getDate() + n); return iso(d); };
const nice = (s) => { const d = new Date(s + 'T00:00:00'); return isNaN(d) ? '' : d.toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' }); };
const store = {
  get(k) { try { return JSON.parse(localStorage.getItem('shehanly-' + k)); } catch (e) { return null; } },
  set(k, v) { try { localStorage.setItem('shehanly-' + k, JSON.stringify(v)); return true; } catch (e) { return false; } },
};
const btn = (text, onclick, kind) => h('button', { type: 'button', class: 'btn btn-sm ' + (kind || 'btn-ghost'), text, onclick });

function save(blob, name) {
  const a = document.createElement('a');
  a.href = URL.createObjectURL(blob); a.download = name; a.click();
  setTimeout(() => URL.revokeObjectURL(a.href), 4000);
}

/** Prints only the document, through a hidden frame (no pop-up needed). */
function printHtml(html, title) {
  const f = document.createElement('iframe');
  f.style.cssText = 'position:fixed;right:0;bottom:0;width:0;height:0;border:0';
  document.body.append(f);
  const d = f.contentDocument;
  d.open();
  d.write('<!doctype html><html><head><title>' + esc(title) + '</title><style>@page{margin:15mm}body{margin:0;-webkit-print-color-adjust:exact;print-color-adjust:exact}tr,.keep{break-inside:avoid}</style></head><body>' + html + '</body></html>');
  d.close();
  const old = document.title;
  document.title = title; // browsers use this as the PDF file name
  setTimeout(() => { f.contentWindow.focus(); f.contentWindow.print(); setTimeout(() => { document.title = old; f.remove(); }, 1500); }, 250);
}

/* ---------------------------------------------------- form + live document */

/**
 * spec: { key, fields: [[id, label, type, attrs]], lists: [{ id, label, cols: [[id, label, type, width]], blank }],
 *         start: () => state, next: (state) => void, view: (state) => html, name: (state) => file name, note }
 */
function docTool(spec) {
  return function mount(root) {
    const fresh = spec.start();
    let state = Object.assign({}, fresh, store.get(spec.key) || {});
    const shell = h('div', {});
    root.append(shell);
    const preview = h('div', { class: 'mt-4', 'data-doc': '1', style: 'background:#fff;color:#111;border:1px solid #d5dbe5;border-radius:10px;padding:26px 22px;overflow-x:auto' });
    const msg = h('p', { class: 'hint mt-2', role: 'status' });

    const refresh = () => {
      preview.innerHTML = spec.view(state);
      if (!store.set(spec.key, state)) msg.textContent = 'Your browser did not save this. A large logo or private browsing can cause that; you can still print.';
    };
    const control = (obj, id, type, attrs, label) => {
      const a = Object.assign({ class: 'field' }, attrs || {});
      let el;
      if (type === 'area') { el = h('textarea', Object.assign({ rows: 3 }, a)); el.style.minHeight = (el.rows * 22 + 22) + 'px'; }
      else if (type === 'pick') { const opts = a.options; delete a.options; el = h('select', a, ...opts.map((o) => h('option', { value: o, text: o }))); }
      else el = h('input', Object.assign({ type: type || 'text' }, type === 'number' ? { step: 'any', inputmode: 'decimal' } : {}, a));
      el.value = obj[id] == null ? '' : obj[id];
      if (label) el.setAttribute('aria-label', label);
      el.addEventListener('input', () => { obj[id] = el.value; refresh(); });
      return el;
    };

    function draw() {
      shell.textContent = '';
      const grid = h('div', { class: 'grid gap-4 sm:grid-cols-2' });
      spec.fields.forEach(([id, label, type, attrs]) => {
        const el = control(state, id, type, attrs);
        el.id = 'wd-' + id;
        grid.append(h('div', { class: type === 'area' && attrs && attrs.wide ? 'sm:col-span-2' : '' }, h('label', { class: 'label', for: el.id, text: label }), el));
      });
      const card = h('section', { class: 'card' }, grid);
      (spec.lists || []).forEach((l) => {
        const box = h('div', { class: 'space-y-2' });
        const drawRows = () => {
          box.textContent = '';
          state[l.id].forEach((r, i) => {
            const row = h('div', { style: 'display:flex;flex-wrap:wrap;gap:8px;align-items:flex-start' });
            l.cols.forEach(([id, label, type, width, attrs]) => {
              const el = control(r, id, type, Object.assign({ placeholder: label }, attrs || {}), label + ', line ' + (i + 1));
              const mh = el.style.minHeight;
              el.style.cssText = (mh ? 'min-height:' + mh + ';' : '') + (width ? 'flex:0 1 ' + width + 'px;width:' + width + 'px' : 'flex:1 1 190px;min-width:0');
              row.append(el);
            });
            const x = btn('✕', () => { state[l.id].splice(i, 1); drawRows(); refresh(); });
            x.setAttribute('aria-label', 'Remove line ' + (i + 1));
            row.append(x);
            box.append(row);
          });
        };
        drawRows();
        card.append(h('p', { class: 'label mt-5', text: l.label }), h('p', { class: 'hint', style: 'margin:0 0 6px', text: l.cols.map((c) => c[1]).join(' · ') }), box,
          h('div', { class: 'mt-2' }, btn('+ Add line', () => { state[l.id].push(Object.assign({}, l.blank)); drawRows(); refresh(); })));
      });
      if (spec.logo) {
        const pick = h('input', { type: 'file', accept: 'image/png,image/jpeg,image/webp', class: 'field', id: 'wd-logo' });
        pick.addEventListener('change', async () => {
          const file = pick.files[0];
          if (!file) return;
          try {
            const bmp = await createImageBitmap(file);
            const k = Math.min(1, 480 / bmp.width, 240 / bmp.height);
            const c = document.createElement('canvas');
            c.width = Math.max(1, Math.round(bmp.width * k)); c.height = Math.max(1, Math.round(bmp.height * k));
            c.getContext('2d').drawImage(bmp, 0, 0, c.width, c.height);
            state.logo = c.toDataURL('image/png'); refresh();
          } catch (e) { msg.textContent = 'That picture could not be opened. Try a PNG or JPG.'; }
        });
        card.append(h('label', { class: 'label mt-5', for: 'wd-logo', text: spec.logo }), h('div', { style: 'display:flex;gap:8px;flex-wrap:wrap' }, h('div', { style: 'flex:1 1 220px' }, pick), btn('Remove picture', () => { state.logo = ''; pick.value = ''; refresh(); })));
      }
      shell.append(card,
        h('div', { class: 'mt-4 flex flex-wrap gap-2' },
          h('button', { type: 'button', class: 'btn btn-primary', text: 'Print or save as PDF', onclick: () => printHtml(preview.innerHTML, spec.name(state)) }),
          spec.next ? h('button', { type: 'button', class: 'btn btn-ghost', text: spec.nextLabel || 'Next one', onclick: () => { spec.next(state); draw(); } }) : null,
          h('button', { type: 'button', class: 'btn btn-ghost', text: 'Clear everything', onclick: () => { if (!confirm('Clear everything on this page?')) return; state = spec.start(); draw(); } })),
        msg, preview,
        h('p', { class: 'hint mt-3', text: (spec.note ? spec.note + ' ' : '') + 'To get a PDF, choose "Save as PDF" as the printer. What you type is kept in this browser only.' }));
      refresh();
    }
    draw();
  };
}

/* --------------------------------------------------------- document pieces */

const WRAP = '<div style="font:13px/1.5 Arial,Helvetica,sans-serif;color:#111;min-width:460px">';
const L = 'padding:7px 8px;border-bottom:1px solid #e5e7eb;text-align:left;vertical-align:top;';
const R = L.replace('text-align:left', 'text-align:right') + 'white-space:nowrap;';
const TH = 'background:#f1f5f9;font-size:11px;text-transform:uppercase;letter-spacing:.03em;';
const table = (heads, rows) => '<table style="width:100%;border-collapse:collapse"><thead><tr>' + heads.map(([t, r]) => '<th style="' + (r ? R : L) + TH + '">' + t + '</th>').join('') + '</tr></thead><tbody>'
  + rows.map((r) => '<tr>' + r.map((c, i) => '<td style="' + (heads[i][1] ? R : L + 'white-space:pre-line;') + '">' + c + '</td>').join('') + '</tr>').join('') + '</tbody></table>';
const party = (label, text) => '<div style="flex:1 1 200px;white-space:pre-line"><div style="font-size:11px;text-transform:uppercase;color:#64748b">' + label + '</div>' + esc(text) + '</div>';
const line = (a, b, strong) => '<div style="display:flex;justify-content:space-between;gap:20px;padding:3px 0' + (strong ? ';font-weight:bold;font-size:15px;border-top:2px solid #111;margin-top:4px;padding-top:6px' : '') + '"><span>' + a + '</span><span>' + b + '</span></div>';
const sign = (...who) => '<div class="keep" style="display:flex;gap:40px;margin-top:54px">' + who.map((w) => '<div style="flex:1;border-top:1px solid #111;padding-top:5px;font-size:12px">' + w + '</div>').join('') + '</div>';
const notes = (t) => (t ? '<div style="margin-top:22px;white-space:pre-line;color:#334155">' + esc(t) + '</div>' : '');
function head(s, title, meta) {
  const [first, ...rest] = String(s.from || '').split('\n');
  return '<div style="display:flex;justify-content:space-between;gap:24px"><div style="white-space:pre-line">' + (s.logo ? '<img src="' + esc(s.logo) + '" alt="" style="max-height:64px;max-width:220px;display:block;margin-bottom:8px">' : '')
    + '<strong style="font-size:16px">' + esc(first) + '</strong>\n' + esc(rest.join('\n')) + (s.taxid ? '\nTax no: ' + esc(s.taxid) : '') + '</div><div style="text-align:right"><div style="font-size:22px;font-weight:bold;letter-spacing:.04em">' + title + '</div>'
    + meta.filter((m) => m[1]).map((m) => '<div>' + m[0] + ': ' + esc(m[1]) + '</div>').join('') + '</div></div>';
}
const bump = (v) => (/\d+$/.test(v) ? v.replace(/(\d+)$/, (m) => String(+m + 1).padStart(m.length, '0')) : v + '-2');

export function totals(s) {
  const sub = cents(s.items.reduce((a, r) => a + cents(num(r.q) * num(r.p)), 0));
  const off = cents(sub * Math.min(100, Math.max(0, num(s.discount))) / 100);
  const tax = cents((sub - off) * Math.max(0, num(s.tax)) / 100);
  return { sub, off, tax, total: cents(sub - off + tax) };
}
const ME = 'Your Business Name\nStreet, city\nPhone or email';
const priced = (o) => docTool({
  key: o.key, logo: 'Logo (optional)', nextLabel: 'Next number', note: o.note,
  fields: [['from', o.fromLabel || 'Your business', 'area', { rows: 4 }], ['to', o.toLabel, 'area', { rows: 4 }], ['number', o.numLabel], ['date', 'Date', 'date'], ...o.extra,
    ['taxid', 'Your tax number (optional)'], ['currency', 'Currency'], ...(o.noDiscount ? [] : [['discount', 'Discount %', 'number']]), ['tax', 'Tax or VAT %', 'number'], ['notes', o.notesLabel, 'area', { rows: 3, wide: true }]],
  lists: [{ id: 'items', label: 'Items', cols: [['d', 'Description', 'area', 0, { rows: 1 }], ['q', 'Quantity', 'number', 96], ['p', 'Unit price', 'number', 120]], blank: { d: '', q: 1, p: '' } }],
  start: () => Object.assign({ from: ME, to: o.toSample, number: o.prefix + '-001', date: day(0), taxid: '', currency: 'USD', discount: '', tax: '', notes: o.notes, logo: '', items: o.items.map((r) => ({ d: r[0], q: r[1], p: r[2] })) }, o.startExtra()),
  next: (s) => { s.number = bump(s.number); s.date = day(0); Object.assign(s, o.startExtra()); },
  name: (s) => o.title + ' ' + s.number,
  view: (s) => {
    const t = totals(s), c = esc(s.currency) + ' ';
    return WRAP + head(s, o.title.toUpperCase(), [['No', s.number], ['Date', nice(s.date)], ...o.meta(s)])
      + '<div style="display:flex;gap:30px;margin:20px 0">' + party(o.toHead, s.to) + (o.second ? party(o.second[0], s[o.second[1]]) : '') + '</div>'
      + table([['Description'], ['Qty', 1], ['Unit price', 1], ['Amount', 1]], s.items.map((r) => [esc(r.d), esc(r.q), money(num(r.p)), money(cents(num(r.q) * num(r.p)))]))
      + '<div class="keep" style="margin:12px 0 0 auto;max-width:290px">' + line('Subtotal', c + money(t.sub)) + (t.off ? line('Discount ' + num(s.discount) + '%', '-' + c + money(t.off)) : '') + (t.tax ? line('Tax ' + num(s.tax) + '%', c + money(t.tax)) : '') + line(o.totalLabel, c + money(t.total), 1) + '</div>'
      + notes(s.notes) + (o.signs ? sign(...o.signs) : '') + '</div>';
  },
});

const quote = priced({
  key: 'quote', title: 'Quotation', prefix: 'QUO', numLabel: 'Quote number', toLabel: 'Customer', toHead: 'Prepared for', toSample: 'Customer Name\nCompany\nEmail', notesLabel: 'Terms', totalLabel: 'Total',
  notes: '50% to start, 50% on delivery.\nWork begins after written approval of this quote.', items: [['Website design, 5 pages', 1, 900], ['Extra page', 2, 120]],
  extra: [['valid', 'Valid until', 'date']], startExtra: () => ({ valid: day(14) }), meta: (s) => [['Valid until', nice(s.valid)]], signs: ['Accepted by (name and signature)', 'Date'],
});
const receipt = priced({
  key: 'receipt', title: 'Receipt', prefix: 'REC', numLabel: 'Receipt number', toLabel: 'Received from', toHead: 'Received from', toSample: 'Customer Name', notesLabel: 'Notes', totalLabel: 'Amount received',
  notes: 'Thank you for your payment.', items: [['Phone screen repair', 1, 75]],
  extra: [['method', 'Paid by', 'pick', { options: ['Cash', 'Card', 'Bank transfer', 'Cheque', 'Online payment'] }], ['ref', 'Payment reference (optional)']], startExtra: () => ({ method: 'Cash', ref: '' }), meta: (s) => [['Paid by', s.method], ['Reference', s.ref]], signs: ['Received by'],
  note: 'Only issue a receipt for money you have really received.',
});
const order = priced({
  key: 'po', title: 'Purchase Order', prefix: 'PO', numLabel: 'PO number', fromLabel: 'Buyer (your business)', toLabel: 'Supplier', toHead: 'Supplier', toSample: 'Supplier Name\nAddress', notesLabel: 'Terms and instructions', totalLabel: 'Order total',
  notes: 'Please confirm this order and quote the PO number on your invoice.', items: [['A4 copy paper, 80 gsm, box of 5 reams', 10, 21.5], ['Black toner cartridge', 2, 64]],
  extra: [['ship', 'Deliver to', 'area', { rows: 3 }], ['need', 'Delivery needed by', 'date']], startExtra: () => ({ need: day(7) }), second: ['Deliver to', 'ship'], meta: (s) => [['Needed by', nice(s.need)]], signs: ['Authorised by', 'Date'],
});
const credit = priced({
  key: 'credit', title: 'Credit Note', prefix: 'CN', numLabel: 'Credit note number', toLabel: 'Customer', toHead: 'Credit to', toSample: 'Customer Name\nAddress', notesLabel: 'Notes', totalLabel: 'Total credit', noDiscount: true,
  notes: 'This amount will be refunded or taken off your next invoice.', items: [['Returned: office chair, damaged in delivery', 1, 180]],
  extra: [['inv', 'Original invoice number'], ['reason', 'Reason for the credit']], startExtra: () => ({ inv: '', reason: '' }), meta: (s) => [['Against invoice', s.inv], ['Reason', s.reason]],
  note: 'Use the same tax rate as the original invoice.',
});

const delivery = docTool({
  key: 'delivery', logo: 'Logo (optional)', nextLabel: 'Next number',
  fields: [['from', 'Sender', 'area', { rows: 4 }], ['to', 'Deliver to', 'area', { rows: 4 }], ['number', 'Delivery note number'], ['date', 'Date', 'date'], ['po', 'Customer order number (optional)'], ['driver', 'Driver or courier (optional)'], ['notes', 'Notes', 'area', { rows: 2, wide: true }]],
  lists: [{ id: 'items', label: 'Goods', cols: [['d', 'Description', 'area', 0, { rows: 1 }], ['o', 'Ordered', 'number', 100], ['q', 'Delivered', 'number', 100]], blank: { d: '', o: '', q: '' } }],
  start: () => ({ from: ME, to: 'Customer Name\nDelivery address\nPhone', number: 'DN-001', date: day(0), po: '', driver: '', logo: '', notes: 'Please check the goods before signing and write any damage or shortage on this note.', items: [{ d: 'Cardboard boxes, 40 x 30 x 30 cm', o: 100, q: 100 }, { d: 'Packing tape, 48 mm', o: 24, q: 20 }] }),
  next: (s) => { s.number = bump(s.number); s.date = day(0); s.po = ''; },
  name: (s) => 'Delivery Note ' + s.number,
  view: (s) => WRAP + head(s, 'DELIVERY NOTE', [['No', s.number], ['Date', nice(s.date)], ['Order', s.po], ['Driver', s.driver]]) + '<div style="margin:20px 0">' + party('Deliver to', s.to) + '</div>'
    + table([['Description'], ['Ordered', 1], ['Delivered', 1], ['Still to come', 1]], s.items.map((r) => [esc(r.d), esc(r.o), esc(r.q), String(Math.max(0, +(num(r.o) - num(r.q)).toFixed(4)))]))
    + notes(s.notes) + sign('Received by (name)', 'Signature', 'Date and time') + '</div>',
});

const payslip = docTool({
  key: 'payslip', logo: 'Logo (optional)', nextLabel: 'Next employee',
  note: 'This tool only adds up what you enter. It does not work out tax, insurance or pension for your country. Payslips must match what was really paid.',
  fields: [['from', 'Employer', 'area', { rows: 3 }], ['name', 'Employee name'], ['role', 'Job title'], ['eid', 'Employee number (optional)'], ['period', 'Pay period'], ['date', 'Payment date', 'date'], ['currency', 'Currency'], ['method', 'Paid by'], ['days', 'Days worked (optional)'], ['notes', 'Notes', 'area', { rows: 2, wide: true }]],
  lists: [{ id: 'items', label: 'Earnings', cols: [['d', 'Description'], ['p', 'Amount', 'number', 130]], blank: { d: '', p: '' } }, { id: 'less', label: 'Deductions', cols: [['d', 'Description'], ['p', 'Amount', 'number', 130]], blank: { d: '', p: '' } }],
  start: () => ({ from: 'Your Business Name\nAddress', name: 'Employee Name', role: 'Sales assistant', eid: '', period: new Date().toLocaleDateString('en-GB', { month: 'long', year: 'numeric' }), date: day(0), currency: 'USD', method: 'Bank transfer', days: '', notes: '', logo: '', items: [{ d: 'Basic salary', p: 1800 }, { d: 'Overtime, 6 hours', p: 90 }], less: [{ d: 'Advance repaid', p: 100 }] }),
  next: (s) => { s.name = ''; s.role = ''; s.eid = ''; s.days = ''; s.items = [{ d: 'Basic salary', p: '' }]; s.less = [{ d: '', p: '' }]; },
  name: (s) => 'Payslip ' + s.name + ' ' + s.period,
  view: (s) => {
    const sum = (l) => cents(l.reduce((a, r) => a + num(r.p), 0)), a = sum(s.items), b = sum(s.less), c = esc(s.currency) + ' ';
    const col = (t, l) => '<div style="flex:1 1 220px">' + table([[t], ['Amount', 1]], l.filter((r) => r.d || r.p).map((r) => [esc(r.d), money(num(r.p))])) + '</div>';
    return WRAP + head(s, 'PAYSLIP', [['Period', s.period], ['Paid on', nice(s.date)], ['Paid by', s.method]]) + '<div style="margin:18px 0"><strong>' + esc(s.name) + '</strong>' + (s.role ? '<br>' + esc(s.role) : '') + (s.eid ? '<br>Employee no: ' + esc(s.eid) : '') + (s.days ? '<br>Days worked: ' + esc(s.days) : '') + '</div>'
      + '<div style="display:flex;gap:22px;align-items:flex-start">' + col('Earnings', s.items) + col('Deductions', s.less) + '</div><div class="keep" style="margin:16px 0 0 auto;max-width:290px">' + line('Total earnings', c + money(a)) + line('Total deductions', c + money(b)) + line('Net pay', c + money(cents(a - b)), 1) + '</div>' + notes(s.notes) + sign('Employer', 'Employee') + '</div>';
  },
});

const CATS = ['Travel', 'Taxi or fuel', 'Hotel', 'Meals', 'Office supplies', 'Phone or internet', 'Client gift', 'Other'];
const expense = docTool({
  key: 'expense', nextLabel: 'New claim',
  fields: [['name', 'Your name'], ['dept', 'Department or project'], ['title', 'What the claim is for'], ['date', 'Claim date', 'date'], ['currency', 'Currency'], ['advance', 'Advance already received', 'number'], ['notes', 'Notes', 'area', { rows: 2, wide: true }]],
  lists: [{ id: 'items', label: 'Expenses', cols: [['w', 'Date', 'date', 150], ['c', 'Category', 'pick', 160, { options: CATS }], ['d', 'Description'], ['p', 'Amount', 'number', 110], ['r', 'Receipt', 'pick', 110, { options: ['Yes', 'No'] }]], blank: { w: day(0), c: 'Other', d: '', p: '', r: 'Yes' } }],
  start: () => ({ name: 'Your Name', dept: '', title: 'Client visit', date: day(0), currency: 'USD', advance: '', notes: '', items: [{ w: day(-2), c: 'Taxi or fuel', d: 'Airport to client office', p: 32.5, r: 'Yes' }, { w: day(-2), c: 'Meals', d: 'Lunch with client', p: 48, r: 'Yes' }] }),
  next: (s) => { s.title = ''; s.date = day(0); s.advance = ''; s.items = [{ w: day(0), c: 'Other', d: '', p: '', r: 'Yes' }]; },
  name: (s) => 'Expense Claim ' + s.name + ' ' + s.date,
  view: (s) => {
    const tot = cents(s.items.reduce((a, r) => a + num(r.p), 0)), c = esc(s.currency) + ' ', by = {};
    s.items.forEach((r) => { if (num(r.p)) by[r.c] = cents((by[r.c] || 0) + num(r.p)); });
    const due = cents(tot - num(s.advance)), miss = s.items.filter((r) => r.r === 'No' && num(r.p)).length;
    return WRAP + head({ from: s.name + (s.dept ? '\n' + s.dept : '') }, 'EXPENSE CLAIM', [['For', s.title], ['Date', nice(s.date)]]) + '<div style="height:16px"></div>'
      + table([['Date'], ['Category'], ['Description'], ['Receipt'], ['Amount', 1]], s.items.map((r) => [nice(r.w), esc(r.c), esc(r.d), esc(r.r), money(num(r.p))]))
      + '<div class="keep" style="display:flex;gap:40px;margin-top:14px"><div style="flex:1">' + (Object.keys(by).length ? '<div style="font-size:11px;text-transform:uppercase;color:#64748b">By category</div>' + Object.keys(by).map((k) => line(esc(k), money(by[k]))).join('') : '') + '</div><div style="flex:1">' + line('Total spent', c + money(tot)) + (num(s.advance) ? line('Advance received', '-' + c + money(num(s.advance))) : '') + line(due < 0 ? 'To give back' : 'To be repaid', c + money(Math.abs(due)), 1) + '</div></div>'
      + (miss ? '<p style="color:#92400e">' + miss + (miss > 1 ? ' items have' : ' item has') + ' no receipt.</p>' : '') + notes(s.notes) + sign('Claimed by', 'Approved by', 'Date') + '</div>';
  },
});

const minutes = docTool({
  key: 'minutes', nextLabel: 'Next meeting',
  fields: [['title', 'Meeting'], ['date', 'Date', 'date'], ['time', 'Time'], ['place', 'Place or link'], ['present', 'Present', 'area', { rows: 3 }], ['absent', 'Apologies', 'area', { rows: 3 }]],
  lists: [{ id: 'topics', label: 'What was discussed', cols: [['t', 'Topic', 'text', 190], ['n', 'Notes', 'area', 0, { rows: 2 }], ['d', 'Decision', 'area', 0, { rows: 2 }]], blank: { t: '', n: '', d: '' } }, { id: 'todo', label: 'Actions', cols: [['a', 'Action'], ['o', 'Who', 'text', 140], ['w', 'By when', 'date', 150]], blank: { a: '', o: '', w: '' } }],
  start: () => ({ title: 'Weekly team meeting', date: day(0), time: '10:00', place: '', present: 'Name 1, Name 2', absent: '', topics: [{ t: 'Website launch', n: 'Texts are ready. Photos are still missing for two pages.', d: 'Launch moves to Thursday.' }], todo: [{ a: 'Send the missing photos', o: 'Name 2', w: day(2) }] }),
  next: (s) => { s.date = day(7); s.topics = [{ t: 'Actions from last time', n: s.todo.filter((r) => r.a).map((r) => r.a + (r.o ? ' (' + r.o + ')' : '')).join('\n'), d: '' }]; s.todo = [{ a: '', o: '', w: '' }]; },
  note: '"Next meeting" carries the open actions over as the first topic.',
  name: (s) => 'Minutes ' + s.title + ' ' + s.date,
  view: (s) => WRAP + '<div style="font-size:22px;font-weight:bold">' + esc(s.title) + '</div><div style="color:#475569">' + [nice(s.date), s.time, s.place].filter(Boolean).map(esc).join(' · ') + '</div><div style="display:flex;gap:30px;margin:16px 0">' + party('Present', s.present) + (s.absent ? party('Apologies', s.absent) : '') + '</div>'
    + s.topics.filter((r) => r.t || r.n || r.d).map((r, i) => '<div class="keep" style="margin:14px 0"><strong>' + (i + 1) + '. ' + esc(r.t) + '</strong><div style="white-space:pre-line">' + esc(r.n) + '</div>' + (r.d ? '<div style="margin-top:4px;padding:6px 10px;background:#eef4ff;border-left:3px solid #2c56c9;white-space:pre-line"><strong>Decision:</strong> ' + esc(r.d) + '</div>' : '') + '</div>').join('')
    + (s.todo.some((r) => r.a) ? '<div style="font-size:16px;font-weight:bold;margin:20px 0 6px">Actions</div>' + table([['Action'], ['Who'], ['By when']], s.todo.filter((r) => r.a).map((r) => [esc(r.a), esc(r.o), nice(r.w)])) : '') + '</div>',
});

const cvHead = (t) => '<div style="font-size:12px;font-weight:bold;text-transform:uppercase;letter-spacing:.08em;color:#1e3a8a;border-bottom:1px solid #cbd5e1;margin:18px 0 8px;padding-bottom:3px">' + t + '</div>';
const bullets = (t) => { const l = String(t || '').split('\n').map((x) => x.replace(/^\s*[-•*]\s*/, '').trim()).filter(Boolean); return l.length ? '<ul style="margin:4px 0 0;padding-left:18px;list-style:disc">' + l.map((x) => '<li>' + esc(x) + '</li>').join('') + '</ul>' : ''; };
const resume = docTool({
  key: 'resume', note: 'One column and plain headings, so job-site software can read it.',
  fields: [['name', 'Full name'], ['title', 'Job title you want'], ['phone', 'Phone'], ['email', 'Email', 'email'], ['city', 'City and country'], ['link', 'LinkedIn or portfolio'], ['about', 'Profile: 2 or 3 sentences', 'area', { rows: 3, wide: true }], ['skills', 'Skills, separated by commas', 'area', { rows: 2, wide: true }], ['langs', 'Languages'], ['more', 'Certificates and anything else (one per line)', 'area', { rows: 2 }]],
  lists: [{ id: 'jobs', label: 'Work experience, newest first', cols: [['r', 'Job title', 'text', 210], ['c', 'Company, city', 'text', 210], ['w', 'Dates', 'text', 160], ['d', 'What you achieved, one per line', 'area', 0, { rows: 3 }]], blank: { r: '', c: '', w: '', d: '' } }, { id: 'edu', label: 'Education', cols: [['r', 'Course or degree'], ['c', 'School'], ['w', 'Year', 'text', 130]], blank: { r: '', c: '', w: '' } }],
  start: () => ({ name: 'Your Name', title: 'Customer Service Representative', phone: '', email: '', city: '', link: '', about: 'Say who you are, how long you have done this work and what you are best at.', skills: 'Customer support, Microsoft Excel, Complaint handling', langs: 'English (fluent)', more: '', jobs: [{ r: 'Customer Service Agent', c: 'Company, City', w: 'Mar 2023 - now', d: 'Start with a verb and add a number, for example: Answered 60 calls a day\nTrained 4 new team members' }], edu: [{ r: 'Diploma in Business', c: 'School name', w: '2022' }] }),
  name: (s) => s.name + ' CV',
  view: (s) => WRAP.replace('13px/1.5', '13px/1.45') + '<div style="font-size:26px;font-weight:bold">' + esc(s.name) + '</div><div style="font-size:15px;color:#1e3a8a">' + esc(s.title) + '</div><div style="color:#475569;margin-top:4px">' + [s.phone, s.email, s.city, s.link].filter(Boolean).map(esc).join(' &nbsp;|&nbsp; ') + '</div>'
    + (s.about ? cvHead('Profile') + '<div style="white-space:pre-line">' + esc(s.about) + '</div>' : '')
    + (s.jobs.some((j) => j.r || j.c) ? cvHead('Work experience') + s.jobs.filter((j) => j.r || j.c).map((j) => '<div class="keep" style="margin-bottom:11px"><div style="display:flex;justify-content:space-between;gap:16px"><strong>' + esc(j.r) + '</strong><span style="white-space:nowrap;color:#475569">' + esc(j.w) + '</span></div><div>' + esc(j.c) + '</div>' + bullets(j.d) + '</div>').join('') : '')
    + (s.edu.some((j) => j.r) ? cvHead('Education') + s.edu.filter((j) => j.r).map((j) => '<div style="display:flex;justify-content:space-between;gap:16px;margin-bottom:4px"><span><strong>' + esc(j.r) + '</strong>' + (j.c ? ', ' + esc(j.c) : '') + '</span><span style="color:#475569">' + esc(j.w) + '</span></div>').join('') : '')
    + (s.skills ? cvHead('Skills') + '<div>' + esc(s.skills) + '</div>' : '') + (s.langs ? cvHead('Languages') + '<div>' + esc(s.langs) + '</div>' : '') + (s.more ? cvHead('Certificates and other') + bullets(s.more) : '') + '</div>',
});

/* -------------------------------------------------------------- task board */

function board(root) {
  const start = () => ({ cols: [{ n: 'To do', c: [{ t: 'Drag me to "Doing", or use the arrows', d: '', p: 'Normal' }] }, { n: 'Doing', c: [] }, { n: 'Done', c: [] }] });
  const saved = store.get('board');
  let s = saved && Array.isArray(saved.cols) ? saved : start(), drag = null;
  const wrap = h('div', { style: 'display:flex;gap:14px;overflow-x:auto;align-items:flex-start;padding-bottom:10px' });
  const msg = h('p', { class: 'hint mt-2', role: 'status' });
  const move = (a, i, b, j) => { const [x] = s.cols[a].c.splice(i, 1); s.cols[b].c.splice(j == null ? s.cols[b].c.length : j, 0, x); draw(); };
  function draw() {
    if (!store.set('board', s)) msg.textContent = 'Your browser is not saving this board. Download a copy before you close the page.';
    wrap.textContent = '';
    const now = day(0);
    s.cols.forEach((col, a) => {
      const name = h('input', { class: 'field', value: col.n, 'aria-label': 'Column name', style: 'font-weight:600' });
      name.addEventListener('change', () => { col.n = name.value; draw(); });
      const list = h('div', { style: 'min-height:60px' });
      col.c.forEach((card, i) => {
        const late = card.d && card.d < now && a < s.cols.length - 1;
        const text = h('textarea', { class: 'field', rows: 2, style: 'min-height:60px', 'aria-label': 'Task' }); text.value = card.t;
        text.addEventListener('change', () => { card.t = text.value; store.set('board', s); });
        const due = h('input', { class: 'field', type: 'date', value: card.d, 'aria-label': 'Due date', style: 'flex:1 1 120px;min-width:0;padding:4px 6px' + (late ? ';border-color:#dc2626' : '') });
        due.addEventListener('change', () => { card.d = due.value; draw(); });
        const pr = h('select', { class: 'field', 'aria-label': 'Priority', style: 'flex:1 1 84px;min-width:0;padding:4px 6px' }, ...['High', 'Normal', 'Low'].map((o) => h('option', { value: o, text: o }))); pr.value = card.p;
        pr.addEventListener('change', () => { card.p = pr.value; draw(); });
        const b = (t, label, on, off) => { const x = btn(t, on); x.setAttribute('aria-label', label); x.title = label; x.disabled = !!off; return x; };
        const el = h('div', { class: 'card', draggable: 'true', style: 'padding:10px;margin-top:8px;cursor:grab;border-left:4px solid ' + ({ High: '#dc2626', Normal: '#2c56c9', Low: '#94a3b8' }[card.p] || '#2c56c9') }, text,
          h('div', { style: 'display:flex;gap:6px;margin-top:6px;flex-wrap:wrap' }, due, pr), late ? h('p', { class: 'hint', style: 'color:#dc2626', text: 'Overdue' }) : null,
          h('div', { style: 'display:flex;gap:6px;margin-top:6px' }, b('←', 'Move left', () => move(a, i, a - 1), a === 0), b('→', 'Move right', () => move(a, i, a + 1), a === s.cols.length - 1), b('↑', 'Move up', () => move(a, i, a, i - 1), i === 0), b('✕', 'Delete task', () => { col.c.splice(i, 1); draw(); })));
        el.addEventListener('dragstart', (e) => { drag = [a, i]; e.dataTransfer.effectAllowed = 'move'; e.dataTransfer.setData('text/plain', card.t); });
        el.addEventListener('drop', (e) => { if (!drag) return; e.preventDefault(); e.stopPropagation(); const [x, y] = drag; drag = null; move(x, y, a, i); });
        list.append(el);
      });
      const add = h('input', { class: 'field', placeholder: 'New task, then Enter', 'aria-label': 'New task in ' + col.n, style: 'margin-top:10px' });
      add.addEventListener('keydown', (e) => { if (e.key === 'Enter' && add.value.trim()) { col.c.push({ t: add.value.trim(), d: '', p: 'Normal' }); draw(); wrap.children[a].querySelector('[placeholder^="New task"]').focus(); } });
      const box = h('section', { class: 'card', style: 'flex:1 0 215px;max-width:360px;padding:12px' }, h('div', { style: 'display:flex;gap:6px;align-items:center' }, name, h('span', { class: 'hint', text: String(col.c.length) }), s.cols.length > 2 ? btn('✕', () => { if (!col.c.length || confirm('Delete this column and its ' + col.c.length + ' tasks?')) { s.cols.splice(a, 1); draw(); } }) : null), list, add);
      box.addEventListener('dragover', (e) => { if (drag) e.preventDefault(); });
      box.addEventListener('drop', (e) => { if (!drag) return; e.preventDefault(); const [x, y] = drag; drag = null; move(x, y, a); });
      wrap.append(box);
    });
  }
  const open = h('input', { type: 'file', accept: '.json', hidden: true });
  open.addEventListener('change', async () => {
    try {
      const d = JSON.parse(await open.files[0].text());
      if (!Array.isArray(d.cols) || !d.cols.length) throw 0;
      s = { cols: d.cols.map((c) => ({ n: String(c.n || ''), c: (c.c || []).map((x) => ({ t: String(x.t || ''), d: String(x.d || ''), p: String(x.p || 'Normal') })) })) };
      draw(); msg.textContent = 'Board opened.';
    } catch (e) { msg.textContent = 'That file is not a board saved from this page.'; }
    open.value = '';
  });
  root.append(h('div', { class: 'mb-4 flex flex-wrap gap-2' }, btn('+ Column', () => { s.cols.push({ n: 'New column', c: [] }); draw(); }), btn('Download a copy', () => save(new Blob([JSON.stringify(s, null, 1)], { type: 'application/json' }), 'task-board-' + day(0) + '.json')), btn('Open a copy', () => open.click()),
    btn('Clear finished', () => { s.cols[s.cols.length - 1].c = []; draw(); }), open), wrap, msg, h('p', { class: 'hint mt-2', text: 'The board is saved in this browser. Clearing your browser data deletes it, so download a copy now and then.' }));
  draw();
}

/* ------------------------------------------------------------- Gantt chart */

function gantt(root) {
  const start = () => ({ title: 'Website project', rows: [{ t: 'Plan and wireframes', a: day(0), b: day(4), p: 60 }, { t: 'Design', a: day(5), b: day(11), p: 0 }, { t: 'Build', a: day(9), b: day(22), p: 0 }, { t: 'Test and launch', a: day(23), b: day(27), p: 0 }] });
  const saved = store.get('gantt');
  let s = saved && Array.isArray(saved.rows) ? saved : start();
  const rowsBox = h('div', { class: 'space-y-2' }), out = h('div', { class: 'mt-4', 'data-doc': '1', style: 'overflow-x:auto;background:#fff;border:1px solid #d5dbe5;border-radius:10px' }), msg = h('p', { class: 'hint mt-2', role: 'status' });
  const title = h('input', { class: 'field', id: 'g-title', value: s.title });
  title.addEventListener('input', () => { s.title = title.value; view(); });
  const T = (x) => Date.parse(x + 'T00:00:00Z') / 864e5;
  function view() {
    store.set('gantt', s);
    const bad = s.rows.filter((r) => r.a && r.b && r.b < r.a).length, rows = s.rows.filter((r) => r.t && r.a && r.b && r.b >= r.a);
    msg.textContent = bad ? bad + ' task(s) end before they start and are not drawn.' : '';
    if (!rows.length) { out.innerHTML = '<p style="padding:20px;color:#111">Add a task with a start and an end date.</p>'; return; }
    const lo = Math.min(...rows.map((r) => T(r.a))), hi = Math.max(...rows.map((r) => T(r.b))) + 1, n = hi - lo, left = 210, dw = Math.max(1.2, Math.min(30, 860 / n)), W = left + n * dw + 24, H = 92 + rows.length * 34;
    const step = dw >= 22 ? 1 : dw >= 4 ? 7 : 30, x = (d) => left + (d - lo) * dw, lab = (d) => new Date(d * 864e5).toLocaleDateString('en-GB', { day: 'numeric', month: 'short', timeZone: 'UTC' });
    let g = '';
    if (dw >= 6) for (let d = lo; d < hi; d++) { const k = new Date(d * 864e5).getUTCDay(); if (k === 0 || k === 6) g += `<rect x="${x(d)}" y="62" width="${dw}" height="${H - 74}" fill="#f1f5f9"/>`; }
    for (let d = lo; d < hi; d += step) g += `<line x1="${x(d)}" y1="56" x2="${x(d)}" y2="${H - 12}" stroke="#e2e8f0"/>` + (step === 1 && (d - lo) % 2 ? '' : `<text x="${x(d) + 2}" y="52" font-size="11" fill="#475569">${lab(d)}</text>`);
    rows.forEach((r, i) => {
      const y = 68 + i * 34, w = (T(r.b) - T(r.a) + 1) * dw, p = Math.min(100, Math.max(0, num(r.p)));
      g += `<text x="12" y="${y + 16}" font-size="13" fill="#0f172a">${esc(r.t.length > 28 ? r.t.slice(0, 27) + '…' : r.t)}</text><rect x="${x(T(r.a))}" y="${y}" width="${w}" height="23" rx="5" fill="#a9bff2"/>` + (p ? `<rect x="${x(T(r.a))}" y="${y}" width="${w * p / 100}" height="23" rx="5" fill="#2c56c9"/>` : '') + (w > 44 ? `<text x="${x(T(r.a)) + 7}" y="${y + 16}" font-size="11" fill="${p > 25 ? '#fff' : '#0f172a'}">${p}%</text>` : '');
    });
    const now = T(day(0));
    if (now >= lo && now < hi) g += `<line x1="${x(now)}" y1="56" x2="${x(now)}" y2="${H - 12}" stroke="#dc2626" stroke-width="2"/>`;
    out.innerHTML = `<svg xmlns="http://www.w3.org/2000/svg" role="img" aria-label="Gantt chart: ${esc(s.title)}" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}" font-family="Arial,Helvetica,sans-serif"><rect width="100%" height="100%" fill="#fff"/><text x="12" y="28" font-size="18" font-weight="bold" fill="#0f172a">${esc(s.title)}</text>${g}</svg>`;
  }
  function draw() {
    rowsBox.textContent = '';
    s.rows.forEach((r, i) => {
      const f = (id, type, label, css) => { const el = h('input', { class: 'field', type, value: r[id], placeholder: label, 'aria-label': label + ', task ' + (i + 1), style: css }); el.addEventListener('input', () => { r[id] = el.value; view(); }); return el; };
      const x = btn('✕', () => { s.rows.splice(i, 1); draw(); }); x.setAttribute('aria-label', 'Remove task ' + (i + 1));
      rowsBox.append(h('div', { style: 'display:flex;flex-wrap:wrap;gap:8px' }, f('t', 'text', 'Task', 'flex:1 1 200px;min-width:0'), f('a', 'date', 'Start', 'flex:0 1 150px'), f('b', 'date', 'End', 'flex:0 1 150px'), f('p', 'number', '% done', 'flex:0 1 90px'), x));
    });
    view();
  }
  const svg = () => out.querySelector('svg');
  const png = () => {
    const el = svg(); if (!el) return;
    const img = new Image(), W = +el.getAttribute('width'), H = +el.getAttribute('height');
    img.onload = () => { const c = document.createElement('canvas'); c.width = W * 2; c.height = H * 2; const x = c.getContext('2d'); x.scale(2, 2); x.drawImage(img, 0, 0, W, H); c.toBlob((b) => save(b, 'gantt-chart.png')); };
    img.src = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(el.outerHTML);
  };
  root.append(h('section', { class: 'card' }, h('label', { class: 'label', for: 'g-title', text: 'Project' }), title, h('p', { class: 'label mt-4', text: 'Tasks (name, start, end, % done)' }), rowsBox,
    h('div', { class: 'mt-3 flex flex-wrap gap-2' }, btn('+ Add task', () => { const last = s.rows[s.rows.length - 1], from = last && last.b ? iso(new Date(new Date(last.b + 'T12:00:00').getTime() + 864e5)) : day(0); s.rows.push({ t: '', a: from, b: iso(new Date(new Date(from + 'T12:00:00').getTime() + 4 * 864e5)), p: 0 }); draw(); }), btn('Sort by start date', () => { s.rows.sort((a, b) => (a.a < b.a ? -1 : 1)); draw(); }), btn('Start again', () => { if (confirm('Delete all tasks?')) { s = start(); title.value = s.title; draw(); } }))),
    h('div', { class: 'mt-4 flex flex-wrap gap-2' }, h('button', { type: 'button', class: 'btn btn-primary', text: 'Download PNG', onclick: png }), btn('Download SVG', () => { const el = svg(); if (el) save(new Blob([el.outerHTML], { type: 'image/svg+xml' }), 'gantt-chart.svg'); }), btn('Print or PDF', () => { const el = svg(); if (!el) return; const c = el.cloneNode(true); c.removeAttribute('width'); c.removeAttribute('height'); c.style.width = '100%'; printHtml(c.outerHTML, s.title); })), msg, out,
    h('p', { class: 'hint mt-3', text: 'Grey stripes are Saturdays and Sundays. The red line is today. Your chart is kept in this browser.' }));
  draw();
}

/* ------------------------------------------------------- letters for work */

const long = (s) => { const d = new Date(s + 'T00:00:00'); return isNaN(d) ? '' : d.toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric' }); };
const plus = (s, n) => { const d = new Date(s + 'T12:00:00'); if (isNaN(d)) return ''; d.setDate(d.getDate() + n); return iso(d); };
const P = (t) => '<p style="margin:0 0 13px">' + t + '</p>';
const B = (t) => '<strong>' + esc(t) + '</strong>';
const sheet = (s, title, body, signer) => WRAP.replace('13px/1.5', '14px/1.6') + (s.logo ? '<img src="' + s.logo + '" alt="" style="max-height:70px;max-width:220px;display:block;margin-bottom:10px">' : '')
  + '<div style="white-space:pre-line">' + esc(s.from) + '</div><div style="margin:18px 0">' + long(s.date) + '</div>' + (s.to ? '<div style="white-space:pre-line;margin-bottom:18px">' + esc(s.to) + '</div>' : '')
  + '<div style="font-weight:bold;font-size:16px;margin-bottom:16px;text-align:' + (signer ? 'center;text-decoration:underline' : 'left') + '">' + title + '</div>' + body
  + '<div class="keep" style="margin-top:30px">' + (signer ? 'For and on behalf of the company,<div style="height:52px"></div><div style="border-top:1px solid #111;width:240px;padding-top:5px">' + esc(s.signer) + '<br>' + esc(s.srole) + '</div><div style="color:#64748b;margin-top:6px">Signature and company stamp</div>' : 'Yours sincerely,<div style="height:44px"></div>' + esc(s.name)) + '</div></div>';
const COMPANY = 'Company Name LLC\nOffice address, Dubai, UAE\nPhone and email';
const HONEST = 'Only the employer can issue this letter. It must be true, signed and stamped. Making one up for a bank, a visa or a new job is fraud.';
const STAFF = [['name', 'Employee full name'], ['title', 'Title', 'pick', { options: ['Mr.', 'Ms.', 'Mrs.', 'Dr.'] }], ['role', 'Job title'], ['pass', 'Passport number (optional)'], ['joined', 'Joining date', 'date']];
const SIGNER = [['signer', 'Signed by'], ['srole', 'Position of the person who signs']];
const staff = () => ({ from: COMPANY, date: day(0), to: 'To whom it may concern', name: 'Employee Name', title: 'Mr.', role: 'Sales Executive', pass: '', joined: day(-900), signer: 'Name of manager', srole: 'HR Manager', logo: '' });
const who = (s) => esc(s.title) + ' ' + B(s.name) + (s.pass ? ', holder of passport number ' + B(s.pass) + ',' : '');
const Last = (s) => esc(s.title) + ' ' + esc(String(s.name).trim().split(/\s+/).pop() || '');

const salaryLetter = docTool({
  key: 'salary-certificate', logo: 'Company logo (optional)', note: HONEST,
  fields: [['from', 'Company letterhead', 'area', { rows: 4 }], ['to', 'Addressed to (bank, embassy...)', 'area', { rows: 4 }], ['date', 'Date', 'date'], ...STAFF, ['currency', 'Currency'], ['purpose', 'Purpose (optional)'], ...SIGNER],
  lists: [{ id: 'items', label: 'Monthly salary', cols: [['d', 'Part of the salary'], ['p', 'Amount', 'number', 140]], blank: { d: '', p: '' } }],
  start: () => Object.assign(staff(), { currency: 'AED', purpose: 'opening a bank account', items: [{ d: 'Basic salary', p: 5000 }, { d: 'Housing allowance', p: 2000 }, { d: 'Transport allowance', p: 1000 }] }),
  name: (s) => 'Salary Certificate ' + s.name,
  view: (s) => { const c = esc(s.currency) + ' ', t = cents(s.items.reduce((a, r) => a + num(r.p), 0)); return sheet(s, 'SALARY CERTIFICATE', P('This is to certify that ' + who(s) + ' is employed by us as ' + B(s.role) + (long(s.joined) ? ' since ' + B(long(s.joined)) : '') + '. The current monthly salary is as follows:')
    + table([['Salary'], ['Per month', 1]], s.items.filter((r) => r.d || r.p).map((r) => [esc(r.d), c + money(num(r.p))])) + '<div style="margin:4px 0 16px">' + line('Total per month', c + money(t), 1) + '</div>'
    + P('This certificate is issued at the request of the employee' + (s.purpose ? ' for the purpose of ' + esc(s.purpose) : '') + ', without any liability on the part of the company.'), true); },
});
const NOC = { 'Travel or visa': (s) => 'We have no objection to ' + Last(s) + ' travelling to ' + B(s.detail || 'the country named in the application') + (long(s.a) ? ' from ' + B(long(s.a)) : '') + (long(s.b) ? ' to ' + B(long(s.b)) : '') + '. The employee will return to work with us after this trip.', 'Part-time work': (s) => 'We have no objection to ' + Last(s) + ' taking part-time work with ' + B(s.detail || 'another employer') + ', outside the working hours agreed with us and with the permits the law requires.', 'New employer': (s) => 'We have no objection to ' + Last(s) + ' joining ' + B(s.detail || 'another employer') + ' after the end of employment with us.', 'Driving licence': (s) => 'We have no objection to ' + Last(s) + ' applying for a ' + (esc(s.detail) || 'UAE driving') + ' licence.', 'Study': (s) => 'We have no objection to ' + Last(s) + ' studying at ' + B(s.detail || 'the institution named in the application') + ' outside working hours.', 'Other': (s) => 'We have no objection to ' + (esc(s.detail) || 'the request described in the application') + '.' };
const noc = docTool({
  key: 'noc-letter', logo: 'Company logo (optional)', note: HONEST,
  fields: [['from', 'Company letterhead', 'area', { rows: 4 }], ['to', 'Addressed to', 'area', { rows: 4 }], ['date', 'Date', 'date'], ['kind', 'What the NOC is for', 'pick', { options: Object.keys(NOC) }], ['detail', 'Details: country, company, school or licence'], ['a', 'From (travel only)', 'date'], ['b', 'To (travel only)', 'date'], ...STAFF, ...SIGNER],
  start: () => Object.assign(staff(), { kind: 'Travel or visa', detail: 'France', a: day(30), b: day(44) }),
  name: (s) => 'NOC ' + s.name,
  view: (s) => sheet(s, 'NO OBJECTION CERTIFICATE', P('This is to confirm that ' + who(s) + ' works for our company as ' + B(s.role) + (long(s.joined) ? ' since ' + long(s.joined) : '') + '.') + P((NOC[s.kind] || NOC.Other)(s)) + P('This letter is issued at the request of the employee, without any financial liability on the part of the company. Please contact us if you need more information.'), true),
});
const experience = docTool({
  key: 'experience-certificate', logo: 'Company logo (optional)', note: HONEST,
  fields: [['from', 'Company letterhead', 'area', { rows: 4 }], ['to', 'Addressed to', 'area', { rows: 4 }], ['date', 'Date', 'date'], ...STAFF, ['left', 'Last working day (empty if still employed)', 'date'], ['work', 'Main duties, one per line', 'area', { rows: 4, wide: true }], ['praise', 'About the employee (optional)', 'area', { rows: 2, wide: true }], ...SIGNER],
  start: () => Object.assign(staff(), { left: day(0), work: 'Serving customers and preparing quotations\nKeeping client records up to date\nReaching monthly sales targets', praise: 'was reliable, honest and good to work with' }),
  name: (s) => 'Experience Certificate ' + s.name,
  view: (s) => sheet(s, 'EXPERIENCE CERTIFICATE', P('This is to certify that ' + who(s) + (s.left ? ' worked' : ' has worked') + ' with us as ' + B(s.role) + (long(s.joined) ? (s.left ? ' from ' : ' since ') + B(long(s.joined)) : '') + (s.left ? ' to ' + B(long(s.left)) : '') + '.')
    + (s.work.trim() ? P('The main duties ' + (s.left ? 'were' : 'are') + ':') + bullets(s.work) + '<div style="height:13px"></div>' : '') + (s.praise.trim() ? P(Last(s) + ' ' + esc(s.praise.trim().replace(/\.$/, '')) + '.') : '') + P(s.left ? 'We thank ' + Last(s) + ' for the work done and wish every success in the future.' : 'This certificate is issued at the request of the employee.'), true),
});
const resign = docTool({
  key: 'resignation-letter', note: 'Check the notice period in your contract before you send it, and keep proof of the day you sent it.',
  fields: [['from', 'Your name and contact', 'area', { rows: 3 }], ['to', 'Manager and company', 'area', { rows: 3 }], ['name', 'Name for the signature'], ['role', 'Your job title'], ['date', 'Date of the letter', 'date'], ['notice', 'Notice period in days', 'number'], ['why', 'Reason (optional)'], ['tone', 'Style', 'pick', { options: ['Warm', 'Short and formal'] }]],
  start: () => ({ from: 'Your Name\nPhone\nEmail', to: 'Manager Name\nCompany Name', name: 'Your Name', role: 'Sales Executive', date: day(0), notice: 30, why: '', tone: 'Warm' }),
  name: (s) => 'Resignation Letter ' + s.name,
  view: (s) => { const boss = String(s.to).split('\n')[0].trim(), last = long(plus(s.date, Math.round(num(s.notice)))), warm = s.tone === 'Warm'; return sheet(s, 'Resignation from the position of ' + esc(s.role), P('Dear ' + (esc(boss) || 'Sir or Madam') + ',') + P('Please accept this letter as notice of my resignation from my position as ' + esc(s.role) + '. ' + (num(s.notice) ? 'My notice period is ' + Math.round(num(s.notice)) + ' days, so my last working day will be ' + B(last) + '.' : 'My last working day will be ' + B(last) + '.') + (s.why.trim() ? ' I am leaving because ' + esc(s.why.trim().replace(/\.$/, '')) + '.' : ''))
    + (warm ? P('Thank you for the trust and support you have given me. I have learned a great deal here and enjoyed working with the team.') : '') + P('Until then I will finish my open work and help to hand over my tasks. ' + (warm ? 'Please also let me know the steps for my final settlement and documents.' : 'Please confirm receipt of this letter and tell me the steps for my final settlement.'))); },
});
const LEAVE = { 'Annual leave': 'annual leave', 'Sick leave': 'sick leave', 'Emergency leave': 'emergency leave', 'Maternity leave': 'maternity leave', 'Parental leave': 'parental leave', 'Unpaid leave': 'unpaid leave', 'Study leave': 'study leave', 'School absence': 'leave from school' };
const leave = docTool({
  key: 'leave-application', note: 'Attach a medical certificate or other proof if your workplace or school asks for it.',
  fields: [['from', 'Your name and department (or class)', 'area', { rows: 3 }], ['to', 'Manager or teacher', 'area', { rows: 3 }], ['name', 'Name for the signature'], ['kind', 'Type of leave', 'pick', { options: Object.keys(LEAVE) }], ['date', 'Date of the letter', 'date'], ['a', 'First day of leave', 'date'], ['b', 'Last day of leave', 'date'], ['why', 'Reason'], ['cover', 'Who covers your work (optional)'], ['phone', 'Phone during leave (optional)']],
  start: () => ({ from: 'Your Name\nSales Department', to: 'Manager Name\nCompany Name', name: 'Your Name', kind: 'Annual leave', date: day(0), a: day(21), b: day(34), why: 'I plan to visit my family', cover: '', phone: '' }),
  name: (s) => 'Leave Application ' + s.name,
  view: (s) => { const n = Math.round((Date.parse(s.b) - Date.parse(s.a)) / 864e5) + 1, boss = String(s.to).split('\n')[0].trim(), ok = n > 0; return sheet(s, 'Application for ' + LEAVE[s.kind], P('Dear ' + (esc(boss) || 'Sir or Madam') + ',')
    + (ok ? P('I would like to request ' + LEAVE[s.kind] + (n === 1 ? ' for one day, on ' + B(long(s.a)) : ' for ' + n + ' days, from ' + B(long(s.a)) + ' to ' + B(long(s.b))) + '.' + (s.why.trim() ? ' The reason is as follows: ' + esc(s.why.trim().replace(/\.$/, '')) + '.' : '') + ' I will be back after ' + long(s.b) + '.') : '<p style="color:#b91c1c">The last day of leave must not be before the first day.</p>')
    + (s.cover.trim() ? P('While I am away, ' + esc(s.cover.trim()) + ' will cover my work.') : '') + (s.phone.trim() ? P('If something is urgent, you can reach me on ' + esc(s.phone.trim()) + '.') : '') + P('I would be grateful if you could approve this request. Thank you.')); },
});

export const tools = {
  'salary-certificate-generator': salaryLetter,
  'noc-letter-generator': noc,
  'experience-certificate-generator': experience,
  'resignation-letter-generator': resign,
  'leave-application-generator': leave,
  'quotation-maker': quote,
  'receipt-maker': receipt,
  'purchase-order-generator': order,
  'delivery-note-generator': delivery,
  'credit-note-generator': credit,
  'payslip-generator': payslip,
  'expense-report-maker': expense,
  'meeting-minutes-maker': minutes,
  'resume-builder': resume,
  'kanban-board': board,
  'gantt-chart-maker': gantt,
};
