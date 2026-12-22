/**
 * assets/js/tools/shared/photo-meta.js
 * Read and remove hidden photo data WITHOUT re-compressing the picture:
 * the file is taken apart, the metadata blocks are left out, and the image
 * data itself is copied byte for byte. JPG, PNG and WebP.
 */
const str = (b, o, n) => String.fromCharCode(...b.subarray(o, o + n));

export function kind(b) {
  if (b[0] === 0xFF && b[1] === 0xD8) return 'jpg';
  if (b[0] === 0x89 && str(b, 1, 3) === 'PNG') return 'png';
  if (str(b, 0, 4) === 'RIFF' && str(b, 8, 4) === 'WEBP') return 'webp';
  return '';
}

/** Parse a TIFF/EXIF block into { fields, gps, orientation }. */
export function parseExif(b) {
  const out = { fields: {}, gps: null, orientation: 1 };
  try {
    const le = str(b, 0, 2) === 'II';
    const v = new DataView(b.buffer, b.byteOffset, b.byteLength);
    const u16 = (o) => v.getUint16(o, le), u32 = (o) => v.getUint32(o, le);
    const size = { 1: 1, 2: 1, 3: 2, 4: 4, 5: 8, 7: 1, 9: 4, 10: 8 };
    const dir = (off) => {
      const tags = {};
      const n = u16(off);
      for (let i = 0; i < n && i < 200; i++) {
        const e = off + 2 + i * 12, type = u16(e + 2), count = u32(e + 4);
        const len = (size[type] || 1) * count, at = len > 4 ? u32(e + 8) : e + 8;
        if (at + len > b.length) continue;
        tags[u16(e)] = type === 2 ? str(b, at, Math.min(count, 200)).replace(/\0.*$/s, '').trim()
          : type === 3 ? u16(at) : type === 4 ? u32(at)
          : type === 5 || type === 10 ? Array.from({ length: Math.min(count, 4) }, (_, k) => u32(at + k * 8) / (u32(at + k * 8 + 4) || 1)) : null;
      }
      return tags;
    };
    const main = dir(u32(4));
    const sub = main[0x8769] ? dir(main[0x8769]) : {};
    out.orientation = main[0x0112] || 1;
    const add = (k, x) => { if (x) out.fields[k] = String(x); };
    add('Camera or phone', [main[0x010F], main[0x0110]].filter(Boolean).join(' '));
    add('Date taken', sub[0x9003] || main[0x0132]);
    add('Software', main[0x0131]);
    add('Author', main[0x013B]);
    add('Copyright', main[0x8298]);
    add('Lens', sub[0xA434]);
    add('Serial number', sub[0xA431]);
    if (main[0x8825]) {
      const g = dir(main[0x8825]);
      if (Array.isArray(g[2]) && Array.isArray(g[4])) {
        const deg = (a, ref) => (a[0] + (a[1] || 0) / 60 + (a[2] || 0) / 3600) * (/[SW]/.test(ref || '') ? -1 : 1);
        out.gps = [deg(g[2], g[1]), deg(g[4], g[3])];
      }
    }
  } catch (e) { /* damaged block: it is removed anyway */ }
  return out;
}

/** Smallest EXIF block that only says which way up the photo is. */
function orientationExif(o) {
  return Uint8Array.from([0xFF, 0xE1, 0, 34, 0x45, 0x78, 0x69, 0x66, 0, 0, 0x4D, 0x4D, 0, 42, 0, 0, 0, 8, 0, 1, 0x01, 0x12, 0, 3, 0, 0, 0, 1, 0, o, 0, 0, 0, 0, 0, 0]);
}

const isExif = (b, o) => str(b, o, 6) === 'Exif\0\0';

function jpg(b) {
  const parts = [], removed = [];
  let exif = null, i = 2;
  while (i < b.length - 1) {
    if (b[i] !== 0xFF) throw new Error('This JPG looks damaged.');
    while (b[i + 1] === 0xFF) i++;
    const m = b[i + 1];
    if (m === 0xD9) { parts.push(b.subarray(i, i + 2)); if (b.length - i - 2 > 64) removed.push('Hidden data after the picture (such as a live or motion clip)'); break; }
    const len = (b[i + 2] << 8) | b[i + 3], end = i + 2 + len, d = i + 4;
    if (len < 2 || end > b.length) throw new Error('This JPG looks damaged.');
    let drop = '';
    if (m === 0xE1) { if (isExif(b, d)) { drop = 'EXIF'; exif = exif || parseExif(b.slice(d + 6, end)); } else drop = 'XMP editing history'; }
    else if (m === 0xED) drop = 'IPTC captions';
    else if (m === 0xFE) drop = 'Comment';
    else if (m >= 0xE3 && m <= 0xEF && m !== 0xEE) drop = 'App data';
    else if (m === 0xE2 && str(b, d, 11) !== 'ICC_PROFILE') drop = 'Extra pictures index';
    if (drop) removed.push(drop); else parts.push(b.subarray(i, end));
    i = end;
    if (m === 0xDA) { // picture data runs until the next real marker
      const s = i;
      while (i < b.length - 1 && !(b[i] === 0xFF && b[i + 1] !== 0 && b[i + 1] !== 0xFF && !(b[i + 1] >= 0xD0 && b[i + 1] <= 0xD7))) i++;
      if (i >= b.length - 1) i = b.length;
      parts.push(b.subarray(s, i));
    }
  }
  const head = [b.subarray(0, 2)];
  if (exif && exif.orientation > 1 && exif.orientation <= 8) {
    if (parts[0] && parts[0][1] === 0xE0) head.push(parts.shift());
    head.push(orientationExif(exif.orientation));
  }
  return { parts: head.concat(parts), removed, exif };
}

function png(b) {
  const parts = [b.subarray(0, 8)], removed = [];
  const v = new DataView(b.buffer, b.byteOffset, b.byteLength);
  let exif = null, i = 8;
  while (i + 12 <= b.length) {
    const end = i + 12 + v.getUint32(i), type = str(b, i + 4, 4);
    if (end > b.length) throw new Error('This PNG looks damaged.');
    if (['tEXt', 'zTXt', 'iTXt', 'tIME', 'eXIf'].includes(type)) {
      if (type === 'eXIf') exif = parseExif(b.slice(i + 8, end - 4));
      removed.push({ eXIf: 'EXIF', tIME: 'Last changed date' }[type] || 'Text notes');
    } else parts.push(b.subarray(i, end));
    i = end;
    if (type === 'IEND') break;
  }
  return { parts, removed, exif };
}

function webp(b) {
  const chunks = [], removed = [];
  const v = new DataView(b.buffer, b.byteOffset, b.byteLength);
  let exif = null, i = 12;
  while (i + 8 <= b.length) {
    const type = str(b, i, 4), len = v.getUint32(i + 4, true), end = Math.min(b.length, i + 8 + len + (len & 1));
    if (type === 'EXIF') { const s = isExif(b, i + 8) ? 14 : 8; exif = parseExif(b.slice(i + s, end)); removed.push('EXIF'); }
    else if (type === 'XMP ') removed.push('XMP editing history');
    else { const c = b.slice(i, end); if (type === 'VP8X') c[8] &= ~0x0C; chunks.push(c); }
    i = end;
  }
  const head = b.slice(0, 12);
  new DataView(head.buffer).setUint32(4, 4 + chunks.reduce((n, c) => n + c.length, 0), true);
  return { parts: [head, ...chunks], removed, exif };
}

/** -> { blob, removed: [names], exif } */
export function clean(bytes) {
  const k = kind(bytes);
  if (!k) throw new Error('Only JPG, PNG and WebP photos are supported. For iPhone HEIC photos, use the HEIC to JPG tool: it removes this data too.');
  const r = { jpg, png, webp }[k](bytes);
  return { blob: new Blob(r.parts, { type: { jpg: 'image/jpeg', png: 'image/png', webp: 'image/webp' }[k] }), removed: [...new Set(r.removed)], exif: r.exif };
}
