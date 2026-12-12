/**
 * assets/js/tools/png-to-icns.js
 * Make a macOS app icon (.icns) from a PNG, JPG, WebP or SVG, in the browser.
 * Also exports an .iconset folder (as ZIP) for Xcode / iconutil, and a
 * set of PNG sizes. The ICNS file holds PNG images, which every macOS since
 * 10.7 reads.
 */
import { h, btn, ghost, bytes, download, alertBox, checkbox } from '../core/dom.js';
import { zip } from './shared/docx-writer.js';

// [OSType, pixel size, iconset file name]
const ENTRIES = [
  ['icp4', 16, 'icon_16x16.png'], ['ic11', 32, 'icon_16x16@2x.png'],
  ['icp5', 32, 'icon_32x32.png'], ['ic12', 64, 'icon_32x32@2x.png'],
  ['ic07', 128, 'icon_128x128.png'], ['ic13', 256, 'icon_128x128@2x.png'],
  ['ic08', 256, 'icon_256x256.png'], ['ic14', 512, 'icon_256x256@2x.png'],
  ['ic09', 512, 'icon_512x512.png'], ['ic10', 1024, 'icon_512x512@2x.png'],
];

function loadImage(file) {
  return new Promise((resolve, reject) => {
    const url = URL.createObjectURL(file);
    const img = new Image();
    img.onload = () => resolve({ img, url });
    img.onerror = () => { URL.revokeObjectURL(url); reject(new Error('This file could not be opened as a picture.')); };
    img.src = url;
  });
}

/** Square, scaled PNG bytes of the source image at `size` pixels. */
function renderSize(img, size, opts) {
  const c = document.createElement('canvas');
  c.width = c.height = size;
  const ctx = c.getContext('2d');
  ctx.imageSmoothingEnabled = true;
  ctx.imageSmoothingQuality = 'high';
  const W = img.naturalWidth || img.width || size, H = img.naturalHeight || img.height || size;
  const pad = opts.macShape ? Math.round(size * 0.1) : 0; // Apple's grid leaves ~10% around the shape
  const box = size - 2 * pad;
  if (opts.macShape) {
    const r = box * 0.225;
    ctx.save();
    ctx.beginPath();
    ctx.roundRect(pad, pad, box, box, r);
    ctx.clip();
    if (opts.background) { ctx.fillStyle = opts.background; ctx.fillRect(pad, pad, box, box); }
  }
  const scale = opts.fill ? Math.max(box / W, box / H) : Math.min(box / W, box / H);
  const dw = W * scale, dh = H * scale;
  ctx.drawImage(img, pad + (box - dw) / 2, pad + (box - dh) / 2, dw, dh);
  if (opts.macShape) ctx.restore();
  return new Promise((res) => c.toBlob(async (b) => res({ bytes: new Uint8Array(await b.arrayBuffer()), url: c.toDataURL('image/png') }), 'image/png'));
}

/** Build the .icns container: 'icns' + total length, then [type, length, PNG] blocks. */
export function buildIcns(pngs) {
  const total = 8 + pngs.reduce((s, p) => s + 8 + p.bytes.length, 0);
  const out = new Uint8Array(total);
  const view = new DataView(out.buffer);
  const tag = (offset, str) => { for (let i = 0; i < 4; i++) out[offset + i] = str.charCodeAt(i); };
  tag(0, 'icns');
  view.setUint32(4, total, false);
  let o = 8;
  pngs.forEach((p) => {
    tag(o, p.type);
    view.setUint32(o + 4, 8 + p.bytes.length, false);
    out.set(p.bytes, o + 8);
    o += 8 + p.bytes.length;
  });
  return new Blob([out], { type: 'image/icns' });
}

export function mount(root) {
  let source = null;
  const input = h('input', { type: 'file', id: 'icns-file', class: 'sr-only', accept: 'image/png,image/jpeg,image/webp,image/svg+xml,.svg' });
  const zone = h('label', { class: 'dropzone block cursor-pointer', for: 'icns-file' },
    h('p', { class: 'text-base font-semibold text-slate-900 dark:text-white', text: 'Drop your icon picture here or click to choose' }),
    h('p', { class: 'hint mt-1', text: 'PNG, JPG, WebP or SVG. Square and at least 1024 × 1024 works best. Nothing is uploaded.' }), input);
  const shape = checkbox('icns-shape', 'Apply the macOS rounded-square shape and margin', true);
  const fill = checkbox('icns-fill', 'Fill the square (crop instead of adding space)', false);
  const bgIn = h('input', { type: 'color', value: '#ffffff', class: 'h-9 w-12 cursor-pointer rounded border border-slate-300 bg-transparent p-0.5 dark:border-slate-700', 'aria-label': 'Background colour' });
  const bgOn = checkbox('icns-bg', 'Background colour behind transparent areas', false);
  const nameIn = h('input', { class: 'field', type: 'text', value: 'AppIcon', 'aria-label': 'Icon file name' });
  const preview = h('div', { class: 'mt-4' });
  const result = h('div', { class: 'mt-4' });
  const go = btn('Make .icns', { disabled: true, onclick: () => make('icns') });
  const goSet = ghost('Download .iconset (ZIP)', { disabled: true, onclick: () => make('iconset') });

  const opts = () => ({ macShape: shape.input.checked, fill: fill.input.checked, background: bgOn.input.checked ? bgIn.value : null });

  async function showPreview() {
    preview.textContent = '';
    if (!source) return;
    const sizes = [16, 32, 64, 128, 256];
    const row = h('div', { class: 'flex flex-wrap items-end gap-4 rounded-xl p-4', style: { background: 'repeating-conic-gradient(#e2e8f0 0 25%, #fff 0 50%) 50% / 16px 16px' } });
    for (const s of sizes) {
      const r = await renderSize(source.img, s * 2, opts());
      row.append(h('div', { class: 'text-center' }, h('img', { src: r.url, width: s, height: s, alt: s + ' pixel preview', style: { width: s + 'px', height: s + 'px' } }), h('p', { class: 'mt-1 text-[10px] text-slate-600', text: s + ' px' })));
    }
    const small = Math.min(source.img.naturalWidth, source.img.naturalHeight);
    preview.append(row, small && small < 1024 ? h('p', { class: 'hint mt-2', text: 'Your picture is ' + source.img.naturalWidth + ' × ' + source.img.naturalHeight + '. The largest icon sizes will look soft; 1024 × 1024 or an SVG is best.' }) : null);
  }

  async function make(kind) {
    if (!source) return;
    result.textContent = '';
    go.disabled = goSet.disabled = true;
    try {
      const name = (nameIn.value.trim() || 'AppIcon').replace(/[\\/:*?"<>|]+/g, '-').replace(/\.icns$/i, '');
      const pngs = [];
      for (const [type, size, file] of ENTRIES) {
        const r = await renderSize(source.img, size, opts());
        pngs.push({ type, size, file, bytes: r.bytes });
      }
      if (kind === 'icns') {
        const blob = buildIcns(pngs);
        download(name + '.icns', blob);
        result.append(alertBox('success', name + '.icns is ready (' + bytes(blob.size) + ', 10 sizes from 16 to 1024 pixels). To use it on a folder: open the .icns in Preview, press ⌘ A then ⌘ C, select the folder in Finder, press ⌘ I, click the small icon at the top left and press ⌘ V. For an app, add it in Xcode.'));
      } else {
        const blob = await zip(pngs.map((p) => ({ name: name + '.iconset/' + p.file, data: p.bytes, store: true })));
        download(name + '.iconset.zip', blob);
        result.append(alertBox('success', 'Unzip it to get ' + name + '.iconset. Turn it into an .icns on a Mac with: iconutil -c icns ' + name + '.iconset'));
      }
    } catch (err) {
      result.append(alertBox('error', 'Could not make the icon: ' + ((err && err.message) || err)));
    } finally {
      go.disabled = goSet.disabled = !source;
    }
  }

  async function setFile(f) {
    result.textContent = '';
    if (!f) return;
    try {
      if (source) URL.revokeObjectURL(source.url);
      source = await loadImage(f);
      go.disabled = goSet.disabled = false;
      showPreview();
    } catch (err) {
      source = null;
      result.append(alertBox('error', err.message));
    }
  }

  [shape, fill, bgOn].forEach((c) => c.input.addEventListener('change', showPreview));
  bgIn.addEventListener('input', () => { if (bgOn.input.checked) showPreview(); });
  ['dragenter', 'dragover'].forEach((ev) => zone.addEventListener(ev, (e) => { e.preventDefault(); zone.classList.add('is-dragging'); }));
  ['dragleave', 'drop'].forEach((ev) => zone.addEventListener(ev, (e) => { e.preventDefault(); zone.classList.remove('is-dragging'); }));
  zone.addEventListener('drop', (e) => setFile(e.dataTransfer && e.dataTransfer.files[0]));
  input.addEventListener('change', () => { setFile(input.files[0]); input.value = ''; });

  root.append(zone,
    h('div', { class: 'mt-4 grid gap-2' }, shape, fill, h('div', { class: 'flex items-center gap-3' }, bgOn, bgIn)),
    preview,
    h('div', { class: 'mt-4 grid gap-3 sm:grid-cols-[1fr_auto_auto] sm:items-end' },
      h('div', {}, h('span', { class: 'label', text: 'File name' }), nameIn), go, goSet),
    result);
  return () => { if (source) URL.revokeObjectURL(source.url); };
}
