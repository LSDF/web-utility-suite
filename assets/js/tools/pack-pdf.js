/** pack-pdf.js - more PDF tools. slug -> mount(root). */
import { h, lab, select, field, numIn, cols, drop, runner, download, bytes } from './shared/ui.js';
import { loadPdfLib, openPdfjs, openPdfLib, renderPage, toBlob, baseName } from './shared/pdf-common.js';
import { pdfEditor } from './shared/pdf-edit.js';
import { btn, ghost, copy } from '../core/dom.js';

const SIZES = { a4: [595.28, 841.89], a3: [841.89, 1190.55], a5: [419.53, 595.28], letter: [612, 792] };
const sizeSel = () => select({}, [['a4', 'A4'], ['a3', 'A3'], ['a5', 'A5'], ['letter', 'US Letter']]);

/** Embed source pages into `out`, remembering how each is turned. Blank pages become { e: null }. */
async function embedAll(out, src) {
  const list = [];
  for (const p of src.getPages()) {
    const c = p.getCropBox();
    const rot = ((p.getRotation().angle % 360) + 360) % 360;
    const side = rot % 180 === 90;
    let e = null;
    try { e = await out.embedPage(p, { left: c.x, bottom: c.y, right: c.x + c.width, top: c.y + c.height }); } catch (x) { /* a page with no content */ }
    list.push({ e, rot, w: side ? c.height : c.width, h: side ? c.width : c.height });
  }
  return list;
}

/** Draw an embedded page as large as possible in the middle of a box. */
function place(lib, page, s, x, y, w, hh, pad = 0) {
  if (!s || !s.e) return;
  const k = Math.min((w - pad * 2) / s.w, (hh - pad * 2) / s.h);
  const side = s.rot % 180 === 90;
  const ew = (side ? s.h : s.w) * k, eh = (side ? s.w : s.h) * k, a = -s.rot * Math.PI / 180;
  const cx = x + w / 2, cy = y + hh / 2;
  page.drawPage(s.e, {
    x: cx - ew / 2 * Math.cos(a) + eh / 2 * Math.sin(a),
    y: cy - ew / 2 * Math.sin(a) - eh / 2 * Math.cos(a),
    width: ew, height: eh, rotate: lib.degrees(-s.rot),
  });
}

/** pdfEditor edits the opened file; these tools build a new one and swap it in. */
function rebuild(root, cfg) {
  pdfEditor(root, Object.assign({}, cfg, {
    async apply(doc, src, prog) {
      const lib = await loadPdfLib();
      const out = await lib.PDFDocument.create();
      const msg = await cfg.make(lib, out, doc, src, prog);
      doc.save = () => out.save();
      return msg;
    },
  }));
  loadPdfLib().catch(() => {});
}

/** Turn every page into a picture and change its colours. */
function recolor(id, suffix, button, paint) {
  return (root) => {
    const q = select({}, [['1.5', 'Smaller file (108 dpi)'], ['2.1', 'Normal (150 dpi)'], ['3', 'Sharp (216 dpi)']]);
    q.value = '2.1';
    rebuild(root, {
      id, suffix, button, hint: 'Nothing is uploaded.',
      controls: [cols(lab('Quality', q)), h('p', { class: 'hint mt-2', text: 'Pages become pictures, so text in the new file cannot be selected.' })],
      async make(lib, out, doc, src, prog) {
        const pdf = await openPdfjs(src.data), k = +q.value;
        for (let i = 1; i <= pdf.numPages; i++) {
          prog.set(i / pdf.numPages, 'Page ' + i + ' of ' + pdf.numPages);
          const c = await renderPage(pdf, i, k), x = c.getContext('2d'), d = x.getImageData(0, 0, c.width, c.height);
          paint(d.data); x.putImageData(d, 0, 0);
          const im = await out.embedJpg(new Uint8Array(await (await toBlob(c, 'image/jpeg', 0.85)).arrayBuffer()));
          const w = c.width / k, hh = c.height / k;
          out.addPage([w, hh]).drawImage(im, { x: 0, y: 0, width: w, height: hh });
          c.width = 0;
        }
        return 'Converted ' + pdf.numPages + ' page' + (pdf.numPages === 1 ? '.' : 's.');
      },
    });
  };
}

export const tools = {
  'pdf-to-text': (root) => {
    const out = h('textarea', { class: 'field mono', rows: 14, readonly: true, 'aria-label': 'Text' });
    const marks = select({}, [['', 'No'], ['y', 'Yes: --- Page 2 ---']]), r = runner(), box = h('div', { class: 'mt-4 hidden' });
    let name = 'document', pages = [];
    const show = () => { out.value = pages.map((t, i) => (marks.value ? '--- Page ' + (i + 1) + ' ---\n' : '') + t).join('\n\n'); };
    marks.addEventListener('change', show);
    box.append(lab('Mark each page', marks), h('div', { class: 'mt-3' }, out), h('div', { class: 'mt-3 flex gap-2' },
      btn('Download .txt', { onclick: () => download(name + '.txt', out.value, 'text/plain') }), ghost('Copy', { onclick: () => copy(out.value) })));
    root.append(drop('Drop a PDF here or click to choose', '.pdf,application/pdf', false, (f) => f[0] && r.run(async () => {
      box.classList.add('hidden'); name = baseName(f[0].name); pages = [];
      let pdf;
      try { pdf = await openPdfjs(new Uint8Array(await f[0].arrayBuffer())); } catch (e) { throw new Error(/password/i.test(e.name + e.message) ? 'This PDF is password protected.' : 'This file could not be read as a PDF.'); }
      for (let i = 1; i <= pdf.numPages; i++) {
        const { items } = await (await pdf.getPage(i)).getTextContent();
        let t = '', py = null, px = 0;
        items.forEach((it) => {
          if (it.str === undefined) return;
          const y = it.transform[5], x = it.transform[4], s = Math.abs(it.transform[3]) || 10;
          if (py !== null && Math.abs(y - py) > s * 1.9) t = t.replace(/\n*$/, '\n\n');
          else if (py !== null && Math.abs(y - py) > s * 0.5) { if (!t.endsWith('\n')) t += '\n'; }
          else if (py !== null && x - px > s * 0.25 && !/\s$/.test(t) && !/^\s/.test(it.str)) t += ' ';
          t += it.str + (it.hasEOL ? '\n' : '');
          py = y; px = x + it.width;
        });
        pages.push(t.replace(/[ \t]+\n/g, '\n').replace(/\n{3,}/g, '\n\n').trim());
      }
      show();
      const n = pages.join(' ').split(/\s+/).filter(Boolean).length;
      if (!n) throw new Error('This PDF has no text, only pictures (a scan). Use the Image to Text (OCR) tool to read it.');
      box.classList.remove('hidden');
      return pdf.numPages + ' page' + (pdf.numPages === 1 ? '' : 's') + ', ' + n.toLocaleString('en-US') + ' words.';
    })), r.el, box);
  },

  'pdf-metadata-editor': (root) => {
    const f = Object.fromEntries(['Title', 'Author', 'Subject', 'Keywords', 'Creator', 'Producer'].map((k) => [k, field({})]));
    const dates = h('p', { class: 'hint mt-3' });
    pdfEditor(root, {
      id: 'meta-pdf', suffix: '-edited', button: 'Save PDF', hint: 'See and change the hidden title, author and program names. Nothing is uploaded.',
      controls: [cols(...Object.entries(f).map(([k, x]) => lab({ Creator: 'Made with', Producer: 'PDF program' }[k] || k, x))),
        h('div', { class: 'mt-3' }, ghost('Empty all fields', { onclick: () => Object.values(f).forEach((x) => { x.value = ''; }) })), dates],
      onOpen(s) {
        Object.entries(f).forEach(([k, x]) => { try { x.value = s.doc['get' + k]() || ''; } catch (e) { x.value = ''; } });
        const t = (fn) => { try { return s.doc[fn]().toLocaleString('en-GB'); } catch (e) { return 'unknown'; } };
        dates.textContent = 'Created: ' + t('getCreationDate') + ' · Changed: ' + t('getModificationDate');
      },
      async apply(doc) {
        const lib = await loadPdfLib();
        doc.catalog.delete(lib.PDFName.of('Metadata'));
        const ref = doc.context.trailerInfo.Info, d = ref && doc.context.lookup(ref);
        if (d && d.keys) d.keys().slice().forEach((k) => d.delete(k));
        let any = false;
        Object.entries(f).forEach(([k, x]) => { const v = x.value.trim(); if (v) { any = true; doc['set' + k](k === 'Keywords' ? [v] : v); } });
        return any ? 'Details updated. The old ones, dates included, were removed.' : 'All hidden details and dates were removed.';
      },
    });
    loadPdfLib().catch(() => {});
  },

  'pdf-pages-per-sheet': (root) => {
    const n = select({}, [['2', '2 pages per sheet'], ['4', '4 pages per sheet'], ['6', '6 pages per sheet'], ['9', '9 pages per sheet'], ['16', '16 pages per sheet']]);
    const size = sizeSel(), line = select({}, [['', 'No'], ['y', 'Yes']]), gap = numIn(8);
    rebuild(root, {
      id: 'nup-file', suffix: '-sheets', button: 'Create sheets', hint: 'Print handouts and save paper. Nothing is uploaded.',
      controls: [cols(lab('Layout', n), lab('Paper', size), lab('Border around pages', line), lab('Space around pages (points)', gap))],
      async make(lib, out, doc) {
        const list = await embedAll(out, doc), k = +n.value;
        const wide = list.filter((s) => s.w > s.h).length > list.length / 2;
        let [c, r] = { 2: [2, 1], 4: [2, 2], 6: [3, 2], 9: [3, 3], 16: [4, 4] }[k];
        let [W, H] = SIZES[size.value];
        let land = c !== r;
        if (wide) { land = !land; [c, r] = [r, c]; }
        if (land) [W, H] = [H, W];
        const m = 14, cw = (W - m * 2) / c, ch = (H - m * 2) / r, g = Math.max(0, +gap.value || 0) / 2;
        for (let i = 0; i < list.length; i += k) {
          const pg = out.addPage([W, H]);
          list.slice(i, i + k).forEach((s, j) => {
            const x = m + (j % c) * cw, y = H - m - (Math.floor(j / c) + 1) * ch;
            place(lib, pg, s, x, y, cw, ch, g);
            if (line.value) {
              const q = Math.min((cw - g * 2) / s.w, (ch - g * 2) / s.h);
              pg.drawRectangle({ x: x + (cw - s.w * q) / 2, y: y + (ch - s.h * q) / 2, width: s.w * q, height: s.h * q, borderWidth: 0.6, borderColor: lib.rgb(0.6, 0.6, 0.6) });
            }
          });
        }
        const sheets = Math.ceil(list.length / k);
        return list.length + ' pages on ' + sheets + ' sheet' + (sheets === 1 ? '.' : 's.');
      },
    });
  },

  'pdf-booklet-maker': (root) => {
    const size = select({}, [['a4', 'A4 (makes an A5 booklet)'], ['a3', 'A3 (makes an A4 booklet)'], ['letter', 'US Letter']]);
    const rtl = select({}, [['', 'Left to right (English)'], ['y', 'Right to left (Arabic)']]);
    rebuild(root, {
      id: 'book-file', suffix: '-booklet', button: 'Make booklet', hint: 'Pages are put in the right order for folding. Nothing is uploaded.',
      controls: [cols(lab('Paper in your printer', size), lab('Reading direction', rtl))],
      async make(lib, out, doc) {
        const l = await embedAll(out, doc), real = l.length;
        while (l.length % 4) l.push(null);
        const N = l.length, [H, W] = SIZES[size.value];
        for (let s = 0; s < N / 4; s++) {
          [[N - 1 - 2 * s, 2 * s], [2 * s + 1, N - 2 - 2 * s]].forEach((pair) => {
            const [a, b] = rtl.value ? [pair[1], pair[0]] : pair;
            const p = out.addPage([W, H]);
            place(lib, p, l[a], 0, 0, W / 2, H, 12);
            place(lib, p, l[b], W / 2, 0, W / 2, H, 12);
          });
        }
        return real + ' pages on ' + N / 4 + ' sheet' + (N === 4 ? '' : 's') + ' of paper. Print on both sides, flip on the SHORT edge, then fold in the middle.';
      },
    });
  },

  'reorder-pdf-pages': (root) => {
    let order = [], cur = null, pics = [];
    const box = h('div', { class: 'thumb-grid mt-3' });
    function paint() {
      box.replaceChildren(...order.map((p, i) => {
        const b = (t, label, fn) => h('button', { type: 'button', class: 'btn btn-ghost btn-sm', text: t, 'aria-label': label, onclick: () => { fn(); paint(); } });
        const cell = h('div', { class: 'thumb', draggable: 'true' },
          pics[p] ? h('img', { src: pics[p], alt: 'Page ' + (p + 1), class: 'w-full', draggable: 'false' }) : h('span', { class: 'thumb-img' }),
          h('div', { class: 'mt-1 flex items-center justify-center gap-1' },
            b('‹', 'Move page ' + (p + 1) + ' earlier', () => { if (i) [order[i - 1], order[i]] = [order[i], order[i - 1]]; }),
            h('span', { class: 'text-sm font-semibold', text: String(p + 1) }),
            b('›', 'Move page ' + (p + 1) + ' later', () => { if (i < order.length - 1) [order[i + 1], order[i]] = [order[i], order[i + 1]]; }),
            b('×', 'Delete page ' + (p + 1), () => { order.splice(i, 1); })));
        cell.addEventListener('dragstart', (e) => e.dataTransfer.setData('text/plain', String(i)));
        cell.addEventListener('dragover', (e) => e.preventDefault());
        cell.addEventListener('drop', (e) => {
          const from = parseInt(e.dataTransfer.getData('text/plain'), 10);
          if (!isFinite(from)) return;
          e.preventDefault(); e.stopPropagation();
          order.splice(i, 0, ...order.splice(from, 1)); paint();
        });
        return cell;
      }));
    }
    rebuild(root, {
      id: 'order-file', suffix: '-reordered', button: 'Save new order', hint: 'Drag pages, or use the arrows. Nothing is uploaded.',
      controls: [h('div', { class: 'mt-3 flex gap-2' }, ghost('Reverse all', { onclick: () => { order.reverse(); paint(); } }), ghost('Start again', { onclick: () => { order = pics.map((_, i) => i); paint(); } })), box],
      onOpen(s) {
        cur = s; pics = Array(s.pages).fill(''); order = pics.map((_, i) => i); paint();
        openPdfjs(s.data).then(async (pdf) => {
          for (let i = 0; i < Math.min(s.pages, 80); i++) {
            if (cur !== s) return;
            pics[i] = (await renderPage(pdf, i + 1, 0.35)).toDataURL('image/jpeg', 0.7);
            if (i % 8 === 7) paint();
          }
          paint();
        }).catch(() => {});
      },
      async make(lib, out, doc) {
        if (!order.length) throw new Error('All pages were deleted. Click "Start again".');
        (await out.copyPages(doc, order)).forEach((p) => out.addPage(p));
        return order.length + ' pages saved in the new order.';
      },
    });
  },

  'grayscale-pdf': recolor('gray-file', '-bw', 'Make black and white', (d) => {
    for (let i = 0; i < d.length; i += 4) d[i] = d[i + 1] = d[i + 2] = d[i] * 0.299 + d[i + 1] * 0.587 + d[i + 2] * 0.114;
  }),

  // Turns lightness upside down but keeps the hue, so red stays red.
  'dark-mode-pdf': recolor('dark-file', '-dark', 'Make dark PDF', (d) => {
    for (let i = 0; i < d.length; i += 4) {
      const r = d[i], g = d[i + 1], b = d[i + 2], s = 255 - Math.max(r, g, b) - Math.min(r, g, b);
      d[i] = 22 + (s + r) * 0.87; d[i + 1] = 24 + (s + g) * 0.87; d[i + 2] = 28 + (s + b) * 0.87;
    }
  }),

  'flatten-pdf-form': (root) => {
    const info = h('p', { class: 'hint mt-3' });
    pdfEditor(root, {
      id: 'flat-file', suffix: '-flat', button: 'Flatten form', hint: 'Lock the filled-in answers so nobody can edit them. Nothing is uploaded.', controls: [info],
      onOpen(s) { const n = s.doc.getForm().getFields().length; info.textContent = n ? n + ' form fields found.' : 'This PDF has no form fields, so there is nothing to flatten.'; },
      async apply(doc) {
        const form = doc.getForm(), n = form.getFields().length;
        if (!n) throw new Error('This PDF has no form fields.');
        try { form.flatten(); } catch (e) {
          throw new Error('This form uses text or features that cannot be flattened here. Print it to "Save as PDF" instead.');
        }
        return n + ' field' + (n === 1 ? ' is' : 's are') + ' now part of the page.';
      },
    });
    loadPdfLib().catch(() => {});
  },

  'merge-odd-even-pdf': (root) => {
    const got = [null, null], r = runner();
    const rev = select({}, [['y', 'Yes, they were scanned from the last page back'], ['', 'No, they are in normal order']]);
    const names = [0, 1].map(() => h('p', { class: 'hint mt-2', text: 'No file yet' }));
    const pick = (i) => (f) => f[0] && r.run(async () => {
      const doc = await openPdfLib(new Uint8Array(await f[0].arrayBuffer()));
      got[i] = { doc, name: f[0].name };
      names[i].textContent = f[0].name + ' · ' + doc.getPageCount() + ' pages';
    });
    root.append(h('div', { class: 'grid gap-4 sm:grid-cols-2' },
      h('div', {}, drop('1. Front sides (pages 1, 3, 5...)', '.pdf,application/pdf', false, pick(0), 'The first scan'), names[0]),
      h('div', {}, drop('2. Back sides (pages 2, 4, 6...)', '.pdf,application/pdf', false, pick(1), 'The second scan'), names[1])),
    h('div', { class: 'mt-4' }, lab('Are the back sides in reverse order?', rev, 'After turning the whole pile over, they usually are.')),
    h('div', { class: 'mt-4' }, btn('Merge both scans', { onclick: () => r.run(async () => {
      if (!got[0] || !got[1]) throw new Error('Choose both PDF files first.');
      const lib = await loadPdfLib(), a = got[0].doc.getPageCount(), b = got[1].doc.getPageCount();
      if (a - b > 1 || b > a) throw new Error('The first file has ' + a + ' pages and the second has ' + b + '. They should match, or the first may have one more. A page was probably skipped while scanning.');
      const out = await lib.PDFDocument.create();
      const A = await out.copyPages(got[0].doc, got[0].doc.getPageIndices()), B = await out.copyPages(got[1].doc, got[1].doc.getPageIndices());
      if (rev.value) B.reverse();
      A.forEach((p, i) => { out.addPage(p); if (B[i]) out.addPage(B[i]); });
      const blob = new Blob([await out.save()], { type: 'application/pdf' });
      download(baseName(got[0].name) + '-complete.pdf', blob);
      return a + b + ' pages in the right order (' + bytes(blob.size) + '). Your download has started.';
    }) })), r.el);
    loadPdfLib().catch(() => {});
  },

  'resize-pdf-to-a4': (root) => {
    const size = sizeSel(), m = numIn(0), o = select({}, [['auto', 'Follow each page'], ['p', 'Always upright'], ['l', 'Always sideways']]);
    rebuild(root, {
      id: 'a4-file', suffix: '-resized', button: 'Resize pages', hint: 'Give every page the same paper size. Nothing is uploaded.',
      controls: [cols(lab('New page size', size), lab('Direction', o), lab('White margin (mm)', m))],
      async make(lib, out, doc) {
        const l = await embedAll(out, doc), was = new Set(l.map((s) => Math.round(s.w) + 'x' + Math.round(s.h))).size;
        l.forEach((s) => {
          let [W, H] = SIZES[size.value];
          if (o.value === 'l' || (o.value === 'auto' && s.w > s.h)) [W, H] = [H, W];
          place(lib, out.addPage([W, H]), s, 0, 0, W, H, Math.max(0, +m.value || 0) * 72 / 25.4);
        });
        return l.length + ' page' + (l.length === 1 ? '' : 's') + ' (' + was + ' different size' + (was > 1 ? 's' : '') + ' before) now use ' + size.selectedOptions[0].text + '.';
      },
    });
  },
};
