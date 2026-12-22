/**
 * assets/js/tools/shared/pdf-edit.js
 * Helpers for tools that draw on top of existing PDF pages. Pages can carry a
 * /Rotate flag, so positions are worked out the way a reader SEES the page
 * (from its visible left and bottom edges) and mapped back to page units.
 */
import { h, btn, bytes, download, alertBox } from '../../core/dom.js';
import { openPdfLib, dropzone, progressUi, baseName } from './pdf-common.js';

export function viewOf(page) {
  const box = page.getCropBox();
  const rot = ((page.getRotation().angle % 360) + 360) % 360;
  const side = rot === 90 || rot === 270;
  return { box, rot, w: side ? box.height : box.width, h: side ? box.width : box.height };
}

/** Visible point (from the left, from the bottom) -> page units. */
export function toPage(view, vx, vy) {
  const { box, rot } = view;
  if (rot === 90) return { x: box.x + box.width - vy, y: box.y + vx };
  if (rot === 180) return { x: box.x + box.width - vx, y: box.y + box.height - vy };
  if (rot === 270) return { x: box.x + vy, y: box.y + box.height - vx };
  return { x: box.x + vx, y: box.y + vy };
}

/** Draw an image centred on a visible point, tilted by `angle` degrees. */
export function drawCentred(lib, page, image, { cx, cy, width, height, angle = 0, opacity = 1 }) {
  const view = viewOf(page);
  const a = angle * Math.PI / 180;
  // pdf-lib turns an image around its own bottom-left corner
  const vx = cx - (width / 2) * Math.cos(a) + (height / 2) * Math.sin(a);
  const vy = cy - (width / 2) * Math.sin(a) - (height / 2) * Math.cos(a);
  const p = toPage(view, vx, vy);
  page.drawImage(image, { x: p.x, y: p.y, width, height, opacity, rotate: lib.degrees(angle + view.rot) });
}

/** Text as a sharp transparent PNG, so any language and font works. */
export function textImage(text, { color = '#000000', font = '600 {s}px system-ui, -apple-system, "Segoe UI", Arial, sans-serif', size = 160 } = {}) {
  const c = document.createElement('canvas');
  let ctx = c.getContext('2d');
  const f = font.replace('{s}', size);
  ctx.font = f;
  const w = Math.min(4000, Math.ceil(ctx.measureText(text).width) + size * 0.4);
  c.width = w; c.height = Math.ceil(size * 1.5);
  ctx = c.getContext('2d');
  ctx.font = f; ctx.fillStyle = color; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  ctx.fillText(text, w / 2, c.height / 2, w);
  return c;
}

export const canvasPng = async (canvas) => new Uint8Array(await (await new Promise((r) => canvas.toBlob(r, 'image/png'))).arrayBuffer());

/** Shared shell: choose a PDF, show the options, run, download. */
export function pdfEditor(root, cfg) {
  let src = null;
  const info = h('p', { class: 'text-sm font-semibold' });
  const body = h('div', { class: 'mt-4 hidden' });
  const result = h('div', { class: 'mt-4' });
  const prog = progressUi();
  const go = btn(cfg.button, { onclick: run });

  async function open(files) {
    const f = files[0];
    if (!f) return;
    result.textContent = '';
    try {
      const data = new Uint8Array(await f.arrayBuffer());
      const doc = await openPdfLib(data);
      src = { file: f, data, pages: doc.getPageCount(), doc };
      info.textContent = f.name + ' · ' + src.pages + ' page' + (src.pages === 1 ? '' : 's') + ' · ' + bytes(f.size);
      body.classList.remove('hidden');
      if (cfg.onOpen) await cfg.onOpen(src);
    } catch (err) {
      src = null; body.classList.add('hidden');
      result.append(alertBox('error', err.message));
    }
  }
  async function run() {
    if (!src) return;
    result.textContent = '';
    go.disabled = true;
    prog.set(0.2, 'Working...');
    try {
      const doc = await openPdfLib(src.data); // start from the original every time
      const summary = await cfg.apply(doc, src, prog);
      const blob = new Blob([await doc.save()], { type: 'application/pdf' });
      const name = baseName(src.file.name) + cfg.suffix + '.pdf';
      download(name, blob);
      result.append(alertBox('success', summary + ' Saved as ' + name + ' (' + bytes(blob.size) + '). Your download has started.'));
    } catch (err) {
      result.append(alertBox('error', err.message));
    } finally { go.disabled = false; prog.done(); }
  }
  body.append(info, ...cfg.controls, h('div', { class: 'mt-4' }, go));
  root.append(dropzone(cfg.id, 'Drop a PDF here or click to choose', cfg.hint, '.pdf,application/pdf', false, open), body, prog.el, result);
}

export const labelled = (text, node) => {
  if (!node.id) node.id = 'c-' + Math.random().toString(36).slice(2, 9);
  return h('div', {}, h('label', { class: 'label', for: node.id, text }), node);
};
