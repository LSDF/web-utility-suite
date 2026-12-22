/** Add page numbers to a PDF: position, format, first number, skipped pages. */
import { h, field, select } from '../core/dom.js';
import { loadPdfLib } from './shared/pdf-common.js';
import { pdfEditor, labelled, viewOf, toPage } from './shared/pdf-edit.js';

export function mount(root) {
  const pos = select({}, [['bc', 'Bottom centre'], ['br', 'Bottom right'], ['bl', 'Bottom left'], ['tc', 'Top centre'], ['tr', 'Top right'], ['tl', 'Top left']]);
  const fmt = select({}, [['n', '1'], ['page', 'Page 1'], ['of', '1 / 10'], ['pageof', 'Page 1 of 10'], ['dash', '- 1 -']]);
  const start = field({ type: 'number', value: 1, min: 0 });
  const skip = field({ type: 'number', value: 0, min: 0 });
  const size = field({ type: 'number', value: 11, min: 6, max: 48 });
  const margin = field({ type: 'number', value: 28, min: 8, max: 150 });
  pdfEditor(root, {
    id: 'number-file', hint: 'Numbers are added to every page you choose. Nothing is uploaded.', button: 'Add page numbers', suffix: '-numbered',
    controls: [h('div', { class: 'mt-3 grid gap-4 sm:grid-cols-3' }, labelled('Position', pos), labelled('Format', fmt), labelled('First number', start),
      labelled('Leave out the first pages (cover)', skip), labelled('Text size (points)', size), labelled('Distance from the edge (points)', margin))],
    async apply(doc) {
      const lib = await loadPdfLib();
      const font = await doc.embedFont(lib.StandardFonts.Helvetica);
      const pages = doc.getPages();
      const from = Math.max(0, parseInt(skip.value, 10) || 0);
      if (from >= pages.length) throw new Error('This PDF has ' + pages.length + ' pages, so leaving out ' + from + ' would number nothing.');
      const first = parseInt(start.value, 10); const base = isFinite(first) ? first : 1;
      const s = Math.min(48, Math.max(6, parseFloat(size.value) || 11));
      const m = Math.min(150, Math.max(8, parseFloat(margin.value) || 28));
      const last = base + pages.length - from - 1;
      pages.slice(from).forEach((p, i) => {
        const n = base + i;
        const text = { n: '' + n, page: 'Page ' + n, of: n + ' / ' + last, pageof: 'Page ' + n + ' of ' + last, dash: '- ' + n + ' -' }[fmt.value];
        const view = viewOf(p);
        const w = font.widthOfTextAtSize(text, s);
        const vx = pos.value[1] === 'l' ? m : pos.value[1] === 'r' ? view.w - m - w : (view.w - w) / 2;
        const vy = pos.value[0] === 'b' ? m : view.h - m - s * 0.72;
        p.drawText(text, Object.assign(toPage(view, vx, vy), { size: s, font, color: lib.rgb(0.15, 0.15, 0.15), rotate: lib.degrees(view.rot) }));
      });
      return 'Numbered ' + (pages.length - from) + ' pages, from ' + base + ' to ' + last + '.';
    },
  });
  loadPdfLib().catch(() => {});
}
