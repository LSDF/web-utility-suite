/** Stamp a text watermark (any language) on PDF pages. */
import { h, field, select } from '../core/dom.js';
import { loadPdfLib, parseRanges } from './shared/pdf-common.js';
import { pdfEditor, labelled, viewOf, drawCentred, textImage, canvasPng } from './shared/pdf-edit.js';

export function mount(root) {
  const text = field({ value: 'CONFIDENTIAL', maxlength: 60 });
  const layout = select({}, [['diag', 'Diagonal, once'], ['flat', 'Straight, once'], ['tile', 'Repeated all over'], ['foot', 'Small, bottom corner']]);
  const color = h('input', { type: 'color', value: '#c02626', class: 'h-10 w-20 cursor-pointer rounded border border-slate-300' });
  const op = h('input', { type: 'range', min: 5, max: 90, value: 18, class: 'field' });
  const scale = h('input', { type: 'range', min: 20, max: 100, value: 70, class: 'field' });
  const pages = field({ placeholder: 'All pages, or e.g. 1-3, 8' });
  pdfEditor(root, {
    id: 'wm-file', hint: 'Mark drafts, samples and confidential files. Nothing is uploaded.', button: 'Add watermark', suffix: '-watermarked',
    controls: [h('div', { class: 'mt-3 grid gap-4 sm:grid-cols-2' }, labelled('Watermark text', text), labelled('Layout', layout), labelled('Colour', color), labelled('Strength', op), labelled('Size', scale), labelled('Pages', pages))],
    async apply(doc, src) {
      const t = text.value.trim();
      if (!t) throw new Error('Type the watermark text first.');
      const lib = await loadPdfLib();
      const c = textImage(t, { color: color.value, font: '700 {s}px system-ui, -apple-system, "Segoe UI", Arial, sans-serif' });
      const image = await doc.embedPng(await canvasPng(c));
      const ratio = c.height / c.width;
      const list = pages.value.trim() ? parseRanges(pages.value, src.pages) : null;
      const opacity = op.value / 100, k = scale.value / 100;
      let n = 0;
      doc.getPages().forEach((p, i) => {
        if (list && !list.includes(i + 1)) return;
        n++;
        const v = viewOf(p);
        const angle = Math.atan2(v.h, v.w) * 180 / Math.PI;
        const put = (o) => drawCentred(lib, p, image, Object.assign({ opacity }, o));
        if (layout.value === 'diag') { const w = Math.min(Math.hypot(v.w, v.h) * 0.85 * k, v.h * 0.9 / Math.max(ratio, 0.05)); put({ cx: v.w / 2, cy: v.h / 2, width: w, height: w * ratio, angle }); }
        else if (layout.value === 'flat') { const w = Math.min(v.w * 0.92 * k, v.h * 0.9 / ratio); put({ cx: v.w / 2, cy: v.h / 2, width: w, height: w * ratio }); }
        else if (layout.value === 'foot') { const hh = 26 * k; const w = Math.min(hh / ratio, v.w - 40); put({ cx: v.w - 20 - w / 2, cy: 24, width: w, height: w * ratio }); }
        else {
          const w = v.w * 0.42 * k, hh = w * ratio, dx = w * 1.15, dy = Math.max(hh * 3, w * 0.55);
          for (let y = dy / 2, r = 0; y < v.h + dy / 2; y += dy, r++) for (let x = r % 2 ? 0 : dx / 2; x < v.w + dx / 2; x += dx) put({ cx: x, cy: y, width: w, height: hh, angle: 30 });
        }
      });
      return 'Watermarked ' + n + ' page' + (n === 1 ? '.' : 's.');
    },
  });
  loadPdfLib().catch(() => {});
}
