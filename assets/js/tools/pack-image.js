/** pack-image.js - more image tools. slug -> mount(root). */
import { h, lab, select, numIn, range, cols, drop, runner, download, alertBox } from './shared/ui.js';
import { imagePicker, canvasDownload, baseName, formatSelect, extFor } from './shared/image-io.js';
import { zip } from './shared/docx-writer.js';
import { loadPdfLib, toBlob } from './shared/pdf-common.js';
import { btn } from '../core/dom.js';

const buf = async (b) => new Uint8Array(await b.arrayBuffer());
const canvasOf = (w, hh) => h('canvas', { width: Math.max(1, Math.round(w)), height: Math.max(1, Math.round(hh)), class: 'max-w-full rounded border border-slate-200', style: { maxHeight: '460px' } });
const loadImg = (f) => new Promise((ok, no) => { const i = new Image(); i.onload = () => ok(i); i.onerror = () => no(new Error(f.name + ' could not be opened as a picture.')); i.src = URL.createObjectURL(f); });
const colorIn = (v) => h('input', { type: 'color', value: v, class: 'h-10 w-20 cursor-pointer rounded border border-slate-300' });
const rgb = (hex) => [1, 3, 5].map((q) => parseInt(hex.substr(q, 2), 16));
const hex = (d, p) => '#' + [0, 1, 2].map((q) => d[p + q].toString(16).padStart(2, '0')).join('');
const clamp = (x, a, b) => Math.min(b, Math.max(a, x));

/** One picture in, options, live preview, download. ui(redraw) -> { controls, draw, save, open? } */
const single = (button, ui) => (root) => {
  let img = null, file = null;
  const cv = canvasOf(1, 1), msg = h('div', { class: 'mt-3' });
  cv.style.background = 'repeating-conic-gradient(#e2e8f0 0 25%, #fff 0 50%) 0 0 / 20px 20px';
  const draw = () => {
    if (!img) return;
    msg.textContent = '';
    try { const t = u.draw(img, cv); if (t) msg.append(h('p', { class: 'hint', text: t })); } catch (e) { msg.append(alertBox('error', e.message)); }
  };
  const u = ui(draw, cv);
  const save = async () => { try { await u.save(img, cv, baseName(file)); } catch (e) { msg.replaceChildren(alertBox('error', e.message)); } };
  const ed = h('div', { class: 'mt-4 hidden' }, u.controls, h('div', { class: 'mt-4' }, cv), msg, h('div', { class: 'mt-4' }, btn(button, { onclick: save })));
  const p = imagePicker((i, f) => { img = i; file = f; if (u.open) u.open(i); ed.classList.remove('hidden'); draw(); });
  root.append(p, ed);
  return () => p.dispose();
};
const live = (list, fn) => list.forEach((x) => x.addEventListener('input', fn));

/** Write the DPI value into a JPG or PNG without touching the picture. */
export function setDpi(b, dpi) {
  if (b[0] === 0xFF && b[1] === 0xD8) {
    const d = [1, dpi >> 8, dpi & 255, dpi >> 8, dpi & 255];
    if (b[2] === 0xFF && b[3] === 0xE0 && b[6] === 0x4A) { const o = b.slice(); o.set(d, 13); return o; }
    const o = new Uint8Array(b.length + 18);
    o.set([0xFF, 0xD8, 0xFF, 0xE0, 0, 16, 0x4A, 0x46, 0x49, 0x46, 0, 1, 1, ...d, 0, 0]);
    o.set(b.subarray(2), 20);
    return o;
  }
  if (b[0] !== 0x89) throw new Error('Only JPG and PNG files carry a DPI value.');
  const v = new DataView(b.buffer, b.byteOffset, b.byteLength), ppm = Math.round(dpi / 0.0254), c = new Uint8Array(21), w = new DataView(c.buffer);
  w.setUint32(0, 9); c.set([0x70, 0x48, 0x59, 0x73], 4); w.setUint32(8, ppm); w.setUint32(12, ppm); c[16] = 1;
  let crc = -1;
  for (let i = 4; i < 17; i++) { crc ^= c[i]; for (let k = 0; k < 8; k++) crc = crc & 1 ? (crc >>> 1) ^ 0xEDB88320 : crc >>> 1; }
  w.setUint32(17, (crc ^ -1) >>> 0);
  const parts = [b.subarray(0, 8)];
  for (let i = 8; i + 12 <= b.length;) {
    const e = i + 12 + v.getUint32(i), t = String.fromCharCode(...b.subarray(i + 4, i + 8));
    if (t !== 'pHYs') parts.push(b.subarray(i, e));
    if (t === 'IHDR') parts.push(c);
    i = e;
  }
  const o = new Uint8Array(parts.reduce((n, p) => n + p.length, 0));
  let at = 0;
  parts.forEach((p) => { o.set(p, at); at += p.length; });
  return o;
}
export function readDpi(b) {
  const v = new DataView(b.buffer, b.byteOffset, b.byteLength);
  if (b[0] === 0xFF && b[3] === 0xE0 && b[6] === 0x4A) { const x = v.getUint16(14); return b[13] === 1 ? x : b[13] === 2 ? Math.round(x * 2.54) : 0; }
  if (b[0] === 0x89) for (let i = 8; i + 12 <= b.length; i += 12 + v.getUint32(i)) if (String.fromCharCode(...b.subarray(i + 4, i + 8)) === 'pHYs') return b[i + 16] === 1 ? Math.round(v.getUint32(i + 8) * 0.0254) : 0;
  return 0;
}

/* Colour blindness matrices: Machado, Oliveira and Fernandes 2009, full strength, linear RGB. */
const GRAY = [0.2126, 0.7152, 0.0722];
const BLIND = {
  deutan: [0.367322, 0.860646, -0.227968, 0.280085, 0.672501, 0.047413, -0.01182, 0.04294, 0.968881],
  protan: [0.152286, 1.052583, -0.204868, 0.114503, 0.786281, 0.099216, -0.003882, -0.048116, 1.051998],
  tritan: [1.255528, -0.076749, -0.178779, -0.078411, 0.930809, 0.147602, 0.004733, 0.691367, 0.3039],
  mono: [...GRAY, ...GRAY, ...GRAY],
};
const LIN = Float32Array.from({ length: 256 }, (_, i) => { const c = i / 255; return c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4; });
const toSrgb = (c) => 255 * (c <= 0.0031308 ? 12.92 * Math.max(0, c) : 1.055 * Math.min(1, c) ** (1 / 2.4) - 0.055);

export const tools = {
  'compress-image-to-kb': (root) => {
    const kb = numIn(100, { min: 3 }), r = runner(), out = h('div', { class: 'mt-4' });
    let files = [];
    async function fit(f, max) {
      const i = await loadImg(f);
      let s = Math.min(1, 6000 / Math.max(i.width, i.height));
      for (let step = 0; step < 16 && Math.min(i.width, i.height) * s >= 24; step++, s *= 0.8) {
        const c = canvasOf(i.width * s, i.height * s), x = c.getContext('2d');
        x.fillStyle = '#fff'; x.fillRect(0, 0, c.width, c.height);
        x.imageSmoothingQuality = 'high'; x.drawImage(i, 0, 0, c.width, c.height);
        let lo = 0.3, hi = 0.96, best = null;
        for (let k = 0; k < 7; k++) { const q = (lo + hi) / 2, b = await toBlob(c, 'image/jpeg', q); if (b.size <= max) { best = b; lo = q; } else hi = q; }
        if (best) return { b: best, w: c.width, h: c.height };
      }
      throw new Error(f.name + ' cannot be made that small.');
    }
    const run = () => files.length && r.run(async () => {
      const max = +kb.value * 1000;
      if (!(max >= 3000)) throw new Error('Type at least 3 KB.');
      out.textContent = '';
      const done = [];
      for (const f of files) {
        const z = await fit(f, max), n = baseName(f) + '-' + kb.value + 'kb.jpg';
        done.push({ name: n, data: await buf(z.b) });
        out.append(h('div', { class: 'card mt-3 flex flex-wrap items-center justify-between gap-3' },
          h('div', {}, h('p', { class: 'font-semibold', text: n }), h('p', { class: 'hint', text: (f.size / 1000).toFixed(0) + ' KB → ' + (z.b.size / 1000).toFixed(1) + ' KB · ' + z.w + ' x ' + z.h + ' px' })),
          btn('Download', { onclick: () => download(n, z.b) })));
      }
      if (done.length > 1) out.append(h('div', { class: 'mt-3' }, btn('Download all as ZIP', { onclick: async () => download('photos.zip', await zip(done)) })));
      return 'Done: ' + (done.length > 1 ? 'every picture is' : 'the picture is') + ' under ' + kb.value + ' KB.';
    });
    root.append(drop('Drop photos here or click to choose', 'image/*', true, (f) => { files = f; run(); }), h('div', { class: 'mt-4' }, lab('Biggest size allowed (KB)', kb)),
      h('div', { class: 'mt-2 flex flex-wrap gap-2' }, [20, 50, 100, 200, 500, 1000].map((k) => h('button', { type: 'button', class: 'chip', text: k + ' KB', onclick: () => { kb.value = k; run(); } }))),
      h('div', { class: 'mt-4' }, btn('Compress', { onclick: run })), r.el, out);
  },

  'split-image-grid': single('Download pieces as ZIP', (redraw) => {
    const p = select({}, [['3x1', '3 across (Instagram row)'], ['3x2', '3 x 2'], ['3x3', '3 x 3 (Instagram grid)'], ['2x2', '2 x 2'], ['1x2', '2 down'], ['c', 'My own']]), c = numIn(3, { min: 1, max: 20 }), r = numIn(3, { min: 1, max: 20 });
    const crop = select({}, [['', 'Use the whole picture'], ['1', 'Cut each piece square'], ['1.25', 'Cut each piece 4:5']]);
    live([p, c, r, crop], redraw);
    const calc = (i) => {
      const [a, b] = p.value === 'c' ? [clamp(+c.value | 0, 1, 20), clamp(+r.value | 0, 1, 20)] : p.value.split('x').map(Number);
      let w = i.width, hh = i.height;
      if (crop.value) { const q = a / (b * crop.value); if (w / hh > q) w = hh * q; else hh = w / q; }
      return { a, b, w, hh, x: (i.width - w) / 2, y: (i.height - hh) / 2 };
    };
    return {
      controls: cols(lab('Layout', p), lab('Own: across', c), lab('Own: down', r), lab('Crop', crop)),
      draw(i, cv) {
        const g = calc(i), k = Math.min(1, 1000 / g.w), x = cv.getContext('2d');
        cv.width = g.w * k; cv.height = g.hh * k;
        x.drawImage(i, g.x, g.y, g.w, g.hh, 0, 0, cv.width, cv.height);
        x.strokeStyle = '#fff'; x.lineWidth = 3; x.shadowColor = '#000'; x.shadowBlur = 3;
        for (let q = 1; q < g.a; q++) { x.beginPath(); x.moveTo(cv.width * q / g.a, 0); x.lineTo(cv.width * q / g.a, cv.height); x.stroke(); }
        for (let q = 1; q < g.b; q++) { x.beginPath(); x.moveTo(0, cv.height * q / g.b); x.lineTo(cv.width, cv.height * q / g.b); x.stroke(); }
        return g.a * g.b + ' pieces of ' + Math.round(g.w / g.a) + ' x ' + Math.round(g.hh / g.b) + ' pixels.';
      },
      async save(i, cv, n) {
        const g = calc(i), f = [], w = g.w / g.a, hh = g.hh / g.b;
        for (let y = 0; y < g.b; y++) for (let x = 0; x < g.a; x++) {
          const t = canvasOf(w, hh);
          t.getContext('2d').drawImage(i, g.x + x * w, g.y + y * hh, w, hh, 0, 0, t.width, t.height);
          f.push({ name: n + '-' + String(y * g.a + x + 1).padStart(2, '0') + '.jpg', data: await buf(await toBlob(t, 'image/jpeg', 0.95)) });
        }
        download(n + '-pieces.zip', await zip(f));
      },
    };
  }),

  'join-images': (root) => {
    let imgs = [];
    const dir = select({}, [['v', 'One under the other'], ['h', 'Side by side']]), gap = numIn(0, { min: 0, max: 200 }), col = colorIn('#ffffff'), fmt = formatSelect(h, 'image/jpeg'), cv = canvasOf(1, 1), r = runner(), list = h('div', { class: 'flex flex-wrap gap-2' }), ed = h('div', { class: 'mt-4 hidden' });
    function draw() {
      ed.classList.toggle('hidden', !imgs.length);
      list.replaceChildren(...imgs.map((o, i) => h('span', { class: 'badge gap-1' }, o.name,
        h('button', { type: 'button', text: '↑', 'aria-label': 'Move ' + o.name + ' earlier', onclick: () => { if (i) { [imgs[i - 1], imgs[i]] = [imgs[i], imgs[i - 1]]; draw(); } } }),
        h('button', { type: 'button', text: '×', 'aria-label': 'Remove ' + o.name, onclick: () => { imgs.splice(i, 1); draw(); } }))));
      if (!imgs.length) return;
      const V = dir.value === 'v', g = Math.max(0, +gap.value || 0), side = Math.max(...imgs.map((o) => (V ? o.i.width : o.i.height)));
      const L = imgs.map((o) => { const k = side / (V ? o.i.width : o.i.height); return [o.i, o.i.width * k, o.i.height * k]; }), len = L.reduce((s, x) => s + (V ? x[2] : x[1]), 0) + g * (L.length - 1);
      const z = Math.min(1, 16000 / len, 8000 / side, Math.sqrt(1.2e8 / (len * side))), x = cv.getContext('2d');
      cv.width = (V ? side : len) * z; cv.height = (V ? len : side) * z;
      x.fillStyle = col.value; x.fillRect(0, 0, cv.width, cv.height); x.imageSmoothingQuality = 'high';
      let at = 0;
      L.forEach(([i, w, hh]) => { x.drawImage(i, V ? 0 : at * z, V ? at * z : 0, w * z, hh * z); at += (V ? hh : w) + g; });
    }
    live([dir, gap, col], draw);
    ed.append(list, cols(lab('Layout', dir), lab('Space between (pixels)', gap), lab('Space colour', col), lab('Save as', fmt)), h('div', { class: 'mt-4' }, cv), h('div', { class: 'mt-4' }, btn('Download', { onclick: () => canvasDownload(cv, 'joined.' + extFor(fmt.value), fmt.value, 0.93) })));
    root.append(drop('Drop two or more pictures here or click to choose', 'image/*', true, (f) => r.run(async () => { for (const x of f) imgs.push({ name: x.name, i: await loadImg(x) }); draw(); }), 'Add more any time. Nothing is uploaded.'), r.el, ed);
  },

  'passport-photo-sheet': single('Download print sheet', (redraw) => {
    const s = select({}, [['35x45', '35 x 45 mm (UK, EU, India and many visas)'], ['51x51', '2 x 2 inch / 51 x 51 mm (US)'], ['40x60', '40 x 60 mm'], ['43x55', '43 x 55 mm'], ['50x70', '50 x 70 mm (Canada)'], ['33x48', '33 x 48 mm (China)'], ['25x30', '25 x 30 mm']]);
    const pp = select({}, [['152.4x101.6', '10 x 15 cm / 4 x 6 inch photo paper'], ['297x210', 'A4'], ['178x127', '13 x 18 cm / 5 x 7 inch'], ['1', 'One photo only']]), z = range(100, 100, 400), x0 = range(50, 0, 100), y0 = range(35, 0, 100), cut = select({}, [['y', 'Yes'], ['', 'No']]), D = 300 / 25.4;
    live([s, pp, z, x0, y0, cut], redraw);
    return {
      controls: cols(lab('Photo size', s), lab('Paper', pp), lab('Zoom', z), lab('Move left / right', x0), lab('Move up / down', y0), lab('Cutting lines', cut)),
      draw(i, cv) {
        const [w, hh] = s.value.split('x').map(Number), pw = Math.round(w * D), ph = Math.round(hh * D), k = Math.max(pw / i.width, ph / i.height) * z.value / 100;
        const sw = pw / k, sh = ph / k, sx = (i.width - sw) * x0.value / 100, sy = (i.height - sh) * y0.value / 100, one = pp.value === '1', g = one ? 0 : 2;
        let [W, H] = one ? [w, hh] : pp.value.split('x').map(Number);
        const count = (a, b) => [Math.floor((a - 4 + g) / (w + g)), Math.floor((b - 4 + g) / (hh + g))];
        let [nx, ny] = one ? [1, 1] : count(W, H);
        if (!one) { const [a, b] = count(H, W); if (a * b > nx * ny) { [W, H] = [H, W]; [nx, ny] = [a, b]; } }
        if (nx * ny < 1) throw new Error('This photo size does not fit on the paper.');
        cv.width = Math.round(W * D); cv.height = Math.round(H * D);
        const c = cv.getContext('2d');
        c.fillStyle = '#fff'; c.fillRect(0, 0, cv.width, cv.height); c.imageSmoothingQuality = 'high';
        const ox = one ? 0 : (cv.width - (nx * w + (nx - 1) * g) * D) / 2, oy = one ? 0 : (cv.height - (ny * hh + (ny - 1) * g) * D) / 2;
        for (let a = 0; a < nx; a++) for (let b = 0; b < ny; b++) {
          const X = ox + a * (w + g) * D, Y = oy + b * (hh + g) * D;
          c.drawImage(i, sx, sy, sw, sh, X, Y, pw, ph);
          if (cut.value && !one) { c.strokeStyle = '#9ca3af'; c.lineWidth = 2; c.strokeRect(X, Y, pw, ph); }
        }
        return nx * ny + ' photo' + (nx * ny > 1 ? 's' : '') + ' at 300 dpi' + (k > 1.3 ? '. Your picture is small for this size and may print soft.' : '.');
      },
      async save(i, cv, n) { download(n + '-print-sheet.jpg', new Blob([setDpi(await buf(await toBlob(cv, 'image/jpeg', 0.95)), 300)], { type: 'image/jpeg' })); },
    };
  }),

  'circle-crop-image': single('Download PNG', (redraw) => {
    const sh = select({}, [['circle', 'Circle'], ['rounded', 'Rounded square'], ['hexagon', 'Hexagon']]), z = range(100, 100, 400), x0 = range(50, 0, 100), y0 = range(50, 0, 100), b = range(0, 0, 20), col = colorIn('#2c56c9'), sz = select({}, [['1024', '1024 px'], ['512', '512 px'], ['2048', '2048 px'], ['256', '256 px']]);
    live([sh, z, x0, y0, b, col, sz], redraw);
    return {
      controls: cols(lab('Shape', sh), lab('Size', sz), lab('Zoom', z), lab('Move left / right', x0), lab('Move up / down', y0), lab('Border', b), lab('Border colour', col)),
      draw(i, cv) {
        const S = cv.width = cv.height = +sz.value, x = cv.getContext('2d'), bw = S * b.value / 200;
        const path = (r) => {
          x.beginPath();
          if (sh.value === 'circle') x.arc(S / 2, S / 2, r, 0, 7);
          else if (sh.value === 'rounded') x.roundRect(S / 2 - r, S / 2 - r, r * 2, r * 2, r * 0.36);
          else for (let a = 0; a < 6; a++) x.lineTo(S / 2 + r * Math.sin(a * Math.PI / 3), S / 2 - r * Math.cos(a * Math.PI / 3));
          x.closePath();
        };
        if (bw) { path(S / 2 - 1); x.fillStyle = col.value; x.fill(); }
        x.save(); path(S / 2 - 1 - bw); x.clip();
        const q = Math.min(i.width, i.height) * 100 / z.value;
        x.imageSmoothingQuality = 'high';
        x.drawImage(i, (i.width - q) * x0.value / 100, (i.height - q) * y0.value / 100, q, q, bw, bw, S - bw * 2, S - bw * 2);
        x.restore();
      },
      save: (i, cv, n) => canvasDownload(cv, n + '-' + sh.value + '.png'),
    };
  }),

  'image-dpi-changer': (root) => {
    const d = numIn(300, { min: 36, max: 4800 }), r = runner(), out = h('div', { class: 'mt-4 space-y-3' });
    let files = [];
    const run = () => files.length && r.run(async () => {
      const v = Math.round(+d.value);
      if (!(v >= 1 && v <= 65535)) throw new Error('Type a DPI such as 300.');
      out.textContent = '';
      for (const f of files) {
        const b = await buf(f), i = await loadImg(f), o = new Blob([setDpi(b, v)], { type: f.type }), was = readDpi(b), n = baseName(f) + '-' + v + 'dpi' + (f.name.match(/\.\w+$/) || ['.jpg'])[0];
        out.append(h('div', { class: 'card flex flex-wrap items-center justify-between gap-3' },
          h('div', {}, h('p', { class: 'font-semibold', text: f.name }), h('p', { class: 'hint', text: 'Was ' + (was ? was + ' DPI' : 'not set') + ', now ' + v + ' DPI. Prints at ' + (i.width / v * 2.54).toFixed(1) + ' x ' + (i.height / v * 2.54).toFixed(1) + ' cm (' + i.width + ' x ' + i.height + ' pixels).' })),
          btn('Download', { onclick: () => download(n, o) })));
      }
      return 'Done. The pixels are unchanged.';
    });
    root.append(drop('Drop JPG or PNG files here or click to choose', 'image/jpeg,image/png', true, (f) => { files = f; run(); }), h('div', { class: 'mt-4' }, lab('New DPI', d)),
      h('div', { class: 'mt-2 flex flex-wrap gap-2' }, [72, 96, 150, 200, 300, 600].map((k) => h('button', { type: 'button', class: 'chip', text: k + ' DPI', onclick: () => { d.value = k; run(); } }))),
      h('div', { class: 'mt-4' }, btn('Change DPI', { onclick: run })), r.el, out);
  },

  'make-background-transparent': single('Download PNG', (redraw, cv) => {
    const col = colorIn('#ffffff'), tol = range(18, 1, 80), soft = range(14, 0, 60), ink = select({}, [['', 'Keep original colours'], ['#000000', 'Make it black (signature)'], ['#1d3fa8', 'Make it blue (signature)'], ['#ffffff', 'Make it white (logo on dark)']]), edge = select({}, [['', 'Everywhere'], ['y', 'Only from the edges inward']]);
    live([col, tol, soft, ink, edge], redraw);
    let src = null;
    cv.style.cursor = 'crosshair';
    cv.addEventListener('click', (e) => {
      const b = cv.getBoundingClientRect(), x = clamp(Math.floor((e.clientX - b.left) / b.width * src.width), 0, src.width - 1), y = clamp(Math.floor((e.clientY - b.top) / b.height * src.height), 0, src.height - 1);
      col.value = hex(src.data, 4 * (y * src.width + x)); redraw();
    });
    /** Spread from the picture's border through similar pixels. */
    function outside(dist, W, H, T, F) {
      const seen = new Uint8Array(W * H), st = [];
      const push = (j) => { if (!seen[j] && dist[j] < T + F) { seen[j] = 1; if (dist[j] < T) st.push(j); } };
      for (let x = 0; x < W; x++) { push(x); push((H - 1) * W + x); }
      for (let y = 0; y < H; y++) { push(y * W); push(y * W + W - 1); }
      while (st.length) { const j = st.pop(), x = j % W; if (x) push(j - 1); if (x < W - 1) push(j + 1); if (j >= W) push(j - W); if (j < W * (H - 1)) push(j + W); }
      return seen;
    }
    return {
      controls: h('div', {}, cols(lab('Colour to remove', col), lab('Strength', tol), lab('Soft edge', soft), lab('Colour of what stays', ink), lab('Where', edge, 'Choose "edges" if white parts inside should stay.')), h('p', { class: 'hint mt-3', text: 'Tip: click the picture to choose the colour to remove.' })),
      open(i) {
        const k = Math.min(1, 3000 / Math.max(i.width, i.height)), c = canvasOf(i.width * k, i.height * k), x = c.getContext('2d', { willReadFrequently: true });
        x.drawImage(i, 0, 0, c.width, c.height); src = x.getImageData(0, 0, c.width, c.height); col.value = hex(src.data, 0);
      },
      draw(i, cv2) {
        const W = cv2.width = src.width, H = cv2.height = src.height, s = src.data, out = new ImageData(W, H), t = out.data, c = rgb(col.value), T = tol.value * 2.2, F = soft.value * 2.2 + 0.01, nk = ink.value && rgb(ink.value), dist = new Float32Array(W * H);
        for (let p = 0, j = 0; j < W * H; p += 4, j++) dist[j] = Math.hypot(s[p] - c[0], s[p + 1] - c[1], s[p + 2] - c[2]);
        const reach = edge.value ? outside(dist, W, H, T, F) : null;
        for (let p = 0, j = 0; j < W * H; p += 4, j++) {
          const a = reach && !reach[j] ? 1 : clamp((dist[j] - T) / F, 0, 1);
          for (let q = 0; q < 3; q++) t[p + q] = nk ? nk[q] : a > 0 && a < 1 ? clamp((s[p + q] - c[q] * (1 - a)) / a, 0, 255) : s[p + q];
          t[p + 3] = s[p + 3] * a;
        }
        cv2.getContext('2d').putImageData(out, 0, 0);
      },
      save: (i, cv2, n) => canvasDownload(cv2, n + '-transparent.png'),
    };
  }),

  'color-blindness-simulator': single('Download this view', (redraw) => {
    const t = select({}, [['deutan', 'Deuteranopia (no green, most common)'], ['protan', 'Protanopia (no red)'], ['tritan', 'Tritanopia (no blue, rare)'], ['mono', 'Achromatopsia (no colour at all)'], ['', 'Normal vision']]), s = range(100, 10, 100);
    live([t, s], redraw);
    return {
      controls: cols(lab('Type of colour blindness', t), lab('How strong', s)),
      draw(i, cv) {
        const k = Math.min(1, 1400 / Math.max(i.width, i.height)), x = cv.getContext('2d', { willReadFrequently: true });
        cv.width = i.width * k; cv.height = i.height * k; x.drawImage(i, 0, 0, cv.width, cv.height);
        if (!t.value) return;
        const im = x.getImageData(0, 0, cv.width, cv.height), d = im.data, f = s.value / 100, m = BLIND[t.value].map((v, q) => v * f + (q % 4 === 0 ? 1 - f : 0));
        for (let p = 0; p < d.length; p += 4) {
          const r = LIN[d[p]], g = LIN[d[p + 1]], b = LIN[d[p + 2]];
          for (let q = 0; q < 3; q++) d[p + q] = toSrgb(m[q * 3] * r + m[q * 3 + 1] * g + m[q * 3 + 2] * b);
        }
        x.putImageData(im, 0, 0);
      },
      save: (i, cv, n) => canvasDownload(cv, n + '-' + (t.value || 'normal') + '.png'),
    };
  }),

  'compare-two-images': (root) => {
    const got = [null, null], r = runner(), view = select({}, [['s', 'Slider'], ['d', 'Show differences in red']]), tol = range(12, 0, 100), pos = range(50, 0, 100), cv = canvasOf(1, 1), ed = h('div', { class: 'mt-4 hidden' }), nm = [0, 1].map(() => h('p', { class: 'hint mt-2', text: 'No picture yet' })), res = h('p', { class: 'mt-3 font-semibold', role: 'status' });
    function draw() {
      if (!got[0] || !got[1]) return;
      ed.classList.remove('hidden');
      const [a, b] = got, k = Math.min(1, 1600 / a.width), W = cv.width = Math.round(a.width * k), H = cv.height = Math.round(a.height * k), x = cv.getContext('2d');
      const px = (i) => { const c = canvasOf(W, H).getContext('2d', { willReadFrequently: true }); c.drawImage(i, 0, 0, W, H); return c.getImageData(0, 0, W, H).data; };
      const A = px(a), B = px(b), o = new ImageData(W, H);
      let n = 0;
      for (let p = 0; p < A.length; p += 4) {
        const diff = Math.max(Math.abs(A[p] - B[p]), Math.abs(A[p + 1] - B[p + 1]), Math.abs(A[p + 2] - B[p + 2])) > tol.value * 1.2, g = 200 + (A[p] * 0.3 + A[p + 1] * 0.59 + A[p + 2] * 0.11) * 0.2;
        if (diff) n++;
        o.data.set(diff ? [220, 20, 40, 255] : [g, g, g, 255], p);
      }
      if (view.value === 'd') x.putImageData(o, 0, 0);
      else {
        const c = W * pos.value / 100;
        x.drawImage(a, 0, 0, W, H); x.save(); x.beginPath(); x.rect(c, 0, W, H); x.clip(); x.drawImage(b, 0, 0, W, H); x.restore();
        x.fillStyle = '#2c56c9'; x.fillRect(c - 1.5, 0, 3, H);
      }
      const q = n / (W * H) * 100;
      res.textContent = (n ? (q < 0.01 ? 'Less than 0.01' : q.toFixed(2)) + '% of the picture is different.' : 'No visible differences.') + (a.width !== b.width || a.height !== b.height ? ' The sizes differ (' + a.width + ' x ' + a.height + ' and ' + b.width + ' x ' + b.height + '), so the second was stretched to fit.' : '');
    }
    live([view, tol, pos], draw);
    ed.append(cols(lab('View', view), lab('Slider', pos), lab('Ignore small changes', tol)), res, h('div', { class: 'mt-3' }, cv));
    root.append(h('div', { class: 'grid gap-4 sm:grid-cols-2' }, [0, 1].map((i) => h('div', {}, drop(i ? 'Second picture (after)' : 'First picture (before)', 'image/*', false, (f) => f[0] && r.run(async () => { got[i] = await loadImg(f[0]); nm[i].textContent = f[0].name; draw(); }), 'JPG, PNG or WebP'), nm[i]))), r.el, ed);
  },

  'poster-maker': single('Download PDF to print', (redraw) => {
    const pp = select({}, [['210x297', 'A4'], ['215.9x279.4', 'US Letter'], ['297x420', 'A3']]), dir = select({}, [['p', 'Upright'], ['l', 'Sideways']]), a = numIn(2, { min: 1, max: 12 }), ov = numIn(10, { min: 0, max: 40 }), mg = numIn(6, { min: 0, max: 30 });
    live([pp, dir, a, ov, mg], redraw);
    const calc = (i) => {
      let [W, H] = pp.value.split('x').map(Number);
      if (dir.value === 'l') [W, H] = [H, W];
      const n = clamp(Math.floor(+a.value) || 1, 1, 12), m = clamp(+mg.value || 0, 0, 30), o = clamp(+ov.value || 0, 0, 40), uw = W - 2 * m, uh = H - 2 * m, tw = n * uw - (n - 1) * o, th = tw * i.height / i.width;
      return { W, H, n, m, o, uw, uh, tw, th, r: Math.max(1, Math.ceil((th - o) / (uh - o) - 1e-6)) };
    };
    return {
      controls: cols(lab('Your paper', pp), lab('Direction', dir), lab('Sheets across', a), lab('Overlap for glue (mm)', ov), lab('Printer margin (mm)', mg)),
      draw(i, cv) {
        const g = calc(i), k = 900 / g.tw, x = cv.getContext('2d'), dpi = i.width / (g.tw / 25.4);
        cv.width = 900; cv.height = g.th * k; x.drawImage(i, 0, 0, cv.width, cv.height); x.strokeStyle = '#2c56c9'; x.lineWidth = 2;
        for (let c = 0; c < g.n; c++) for (let r = 0; r < g.r; r++) x.strokeRect(c * (g.uw - g.o) * k, r * (g.uh - g.o) * k, g.uw * k, g.uh * k);
        return g.n * g.r + ' sheets. Finished poster: ' + (g.tw / 10).toFixed(0) + ' x ' + (g.th / 10).toFixed(0) + ' cm, about ' + dpi.toFixed(0) + ' dpi' + (dpi < 60 ? ' (will look soft up close; use a bigger picture if you can).' : '.');
      },
      async save(i, cv, n) {
        const lib = await loadPdfLib(), g = calc(i), doc = await lib.PDFDocument.create(), K = 72 / 25.4, s = i.width / g.tw, font = await doc.embedFont('Helvetica');
        if (g.n * g.r > 144) throw new Error('That is ' + g.n * g.r + ' sheets. Choose fewer sheets across.');
        for (let r = 0; r < g.r; r++) for (let c = 0; c < g.n; c++) {
          const x = c * (g.uw - g.o), y = r * (g.uh - g.o), w = Math.min(g.uw, g.tw - x), hh = Math.min(g.uh, g.th - y), q = Math.min(1, 3000 / (Math.max(w, hh) * s)), t = canvasOf(w * s * q, hh * s * q), cx = t.getContext('2d');
          cx.fillStyle = '#fff'; cx.fillRect(0, 0, t.width, t.height); cx.drawImage(i, x * s, y * s, w * s, hh * s, 0, 0, t.width, t.height);
          const p = doc.addPage([g.W * K, g.H * K]);
          p.drawImage(await doc.embedJpg(await buf(await toBlob(t, 'image/jpeg', 0.92))), { x: g.m * K, y: (g.H - g.m - hh) * K, width: w * K, height: hh * K });
          if (g.m >= 4) p.drawText('Row ' + (r + 1) + ', sheet ' + (c + 1), { x: g.m * K, y: 4, size: 6, font, color: lib.rgb(0.5, 0.5, 0.5) });
        }
        download(n + '-poster.pdf', new Blob([await doc.save()], { type: 'application/pdf' }));
      },
    };
  }),
};
