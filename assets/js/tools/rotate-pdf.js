/** Rotate every page, or only the pages you click. The change is saved in the file. */
import { h, ghost, alertBox } from '../core/dom.js';
import { loadPdfLib, openPdfjs, renderPage } from './shared/pdf-common.js';
import { pdfEditor } from './shared/pdf-edit.js';

export function mount(root) {
  let turns = [], current = null;
  const thumbs = h('div', { class: 'thumb-grid is-picking mt-3' });
  const paint = (i) => {
    const img = thumbs.querySelector('[data-page="' + i + '"] .thumb-img');
    if (img) { img.style.transform = 'rotate(' + turns[i] + 'deg)' + (turns[i] % 180 ? ' scale(.72)' : ''); img.style.transition = 'transform .2s'; }
  };
  const all = (d) => turns.forEach((_, i) => { turns[i] += d; paint(i); });
  pdfEditor(root, {
    id: 'rotate-file', hint: 'Turn all pages or just the sideways ones. Nothing is uploaded.', button: 'Save rotated PDF', suffix: '-rotated',
    controls: [
      h('div', { class: 'mt-3 flex flex-wrap gap-2' }, ghost('↺ All left', { onclick: () => all(-90) }), ghost('↻ All right', { onclick: () => all(90) }), ghost('Upside down', { onclick: () => all(180) }),
        ghost('Reset', { onclick: () => turns.forEach((_, i) => { turns[i] = 0; paint(i); }) })),
      h('p', { class: 'hint mt-3', text: 'Click a page to turn only that page 90° to the right.' }), thumbs],
    async onOpen(src) {
      current = src; turns = Array(src.pages).fill(0); thumbs.textContent = '';
      turns.forEach((_, i) => thumbs.append(h('button', { type: 'button', class: 'thumb', 'data-page': i, title: 'Turn page ' + (i + 1), onclick: () => { turns[i] += 90; paint(i); } },
        h('span', { class: 'thumb-img' }), h('span', { class: 'thumb-num', text: String(i + 1) }))));
      openPdfjs(src.data).then(async (pdf) => {
        for (let i = 0; i < Math.min(src.pages, 60); i++) {
          if (current !== src) return;
          const c = await renderPage(pdf, i + 1, 0.4);
          c.className = 'w-full h-auto';
          const slot = thumbs.querySelector('[data-page="' + i + '"] .thumb-img');
          if (slot) slot.append(c);
        }
      }).catch(() => thumbs.before(alertBox('info', 'Previews are not available for this file, but rotating still works.')));
    },
    async apply(doc) {
      const { degrees } = await loadPdfLib();
      let n = 0;
      doc.getPages().forEach((p, i) => {
        const t = ((turns[i] % 360) + 360) % 360;
        if (t) { p.setRotation(degrees((p.getRotation().angle + t) % 360)); n++; }
      });
      if (!n) throw new Error('No page is turned yet. Click a page or use the buttons above first.');
      return 'Turned ' + n + ' page' + (n === 1 ? '.' : 's.');
    },
  });
  loadPdfLib().catch(() => {});
}
