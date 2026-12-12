/**
 * assets/js/tools/color-converter.js
 * HEX <-> RGB <-> HSL, picker, tints/shades and WCAG contrast. Offline.
 */
import { h, copy } from '../core/dom.js';

const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
const hex2 = (n) => Math.round(clamp(n, 0, 255)).toString(16).padStart(2, '0');

export function parseColor(input) {
  const s = String(input).trim().toLowerCase();
  let m = s.match(/^#?([0-9a-f]{3,4}|[0-9a-f]{6}|[0-9a-f]{8})$/);
  if (m) {
    let x = m[1];
    if (x.length <= 4) x = x.split('').map((c) => c + c).join('');
    return { r: parseInt(x.slice(0, 2), 16), g: parseInt(x.slice(2, 4), 16), b: parseInt(x.slice(4, 6), 16), a: x.length === 8 ? parseInt(x.slice(6, 8), 16) / 255 : 1 };
  }
  m = s.match(/^rgba?\(\s*([\d.]+)[\s,]+([\d.]+)[\s,]+([\d.]+)(?:[\s,/]+([\d.]+%?))?\s*\)$/) || s.match(/^([\d.]+)[\s,]+([\d.]+)[\s,]+([\d.]+)$/);
  if (m) {
    const a = m[4] === undefined ? 1 : m[4].endsWith('%') ? parseFloat(m[4]) / 100 : parseFloat(m[4]);
    const [r, g, b] = [m[1], m[2], m[3]].map(Number);
    if ([r, g, b].some((v) => v > 255)) return null;
    return { r, g, b, a: clamp(a, 0, 1) };
  }
  m = s.match(/^hsla?\(\s*([\d.]+)(?:deg)?[\s,]+([\d.]+)%[\s,]+([\d.]+)%(?:[\s,/]+([\d.]+%?))?\s*\)$/);
  if (m) {
    const a = m[4] === undefined ? 1 : m[4].endsWith('%') ? parseFloat(m[4]) / 100 : parseFloat(m[4]);
    return Object.assign(hslToRgb(+m[1], +m[2], +m[3]), { a: clamp(a, 0, 1) });
  }
  return null;
}

export function rgbToHsl(r, g, b) {
  r /= 255; g /= 255; b /= 255;
  const max = Math.max(r, g, b), min = Math.min(r, g, b);
  let hh = 0, s = 0;
  const l = (max + min) / 2;
  if (max !== min) {
    const d = max - min;
    s = l > 0.5 ? d / (2 - max - min) : d / (max + min);
    hh = max === r ? (g - b) / d + (g < b ? 6 : 0) : max === g ? (b - r) / d + 2 : (r - g) / d + 4;
    hh *= 60;
  }
  return { h: Math.round(hh), s: Math.round(s * 100), l: Math.round(l * 100) };
}

export function hslToRgb(hh, s, l) {
  hh = ((hh % 360) + 360) % 360; s = clamp(s, 0, 100) / 100; l = clamp(l, 0, 100) / 100;
  const k = (n) => (n + hh / 30) % 12;
  const a = s * Math.min(l, 1 - l);
  const f = (n) => l - a * Math.max(-1, Math.min(k(n) - 3, Math.min(9 - k(n), 1)));
  return { r: Math.round(f(0) * 255), g: Math.round(f(8) * 255), b: Math.round(f(4) * 255) };
}

function luminance({ r, g, b }) {
  const c = [r, g, b].map((v) => { v /= 255; return v <= 0.03928 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4); });
  return 0.2126 * c[0] + 0.7152 * c[1] + 0.0722 * c[2];
}
export function contrast(c1, c2) {
  const a = luminance(c1), b = luminance(c2);
  return (Math.max(a, b) + 0.05) / (Math.min(a, b) + 0.05);
}

export function mount(root) {
  const text = h('input', { class: 'field mono', type: 'text', value: '#2c56c9', id: 'color-in', spellcheck: 'false', autocomplete: 'off' });
  const picker = h('input', { type: 'color', value: '#2c56c9', class: 'h-11 w-14 cursor-pointer rounded-lg border border-slate-300 bg-transparent p-1 dark:border-slate-700', 'aria-label': 'Pick a colour' });
  const preview = h('div', { class: 'h-28 rounded-xl border border-slate-200 dark:border-slate-800' });
  const formats = h('div', { class: 'grid gap-2' });
  const palette = h('div', { class: 'grid grid-cols-5 gap-2 sm:grid-cols-10' });
  const contrastBox = h('div', { class: 'grid gap-3 sm:grid-cols-2' });
  const error = h('p', { class: 'hint mt-1 text-red-600' });

  function line(label, value) {
    return h('div', { class: 'flex items-center justify-between gap-3 rounded-lg border border-slate-200 px-3 py-2 dark:border-slate-800' },
      h('span', { class: 'text-xs font-semibold uppercase tracking-wide text-slate-500', text: label }),
      h('span', { class: 'flex items-center gap-3' }, h('code', { class: 'mono text-sm', text: value }),
        h('button', { type: 'button', class: 'text-xs font-semibold text-brand-600 hover:underline', text: 'Copy', onclick: () => copy(value) })));
  }

  function badge(ratio, size) {
    const need = size === 'large' ? [3, 4.5] : [4.5, 7];
    const lvl = ratio >= need[1] ? 'AAA' : ratio >= need[0] ? 'AA' : 'Fail';
    return h('span', { class: 'rounded px-1.5 py-0.5 text-xs font-bold ' + (lvl === 'Fail' ? 'bg-red-100 text-red-700' : 'bg-green-100 text-green-700'), text: (size === 'large' ? 'Large ' : 'Normal ') + lvl });
  }

  function render(c, from) {
    const hex = '#' + hex2(c.r) + hex2(c.g) + hex2(c.b);
    const hsl = rgbToHsl(c.r, c.g, c.b);
    const alpha = c.a < 1 ? Math.round(c.a * 100) / 100 : null;
    if (from !== 'picker') picker.value = hex;
    preview.style.background = alpha === null ? hex : 'rgba(' + c.r + ',' + c.g + ',' + c.b + ',' + alpha + ')';
    formats.textContent = '';
    formats.append(
      line('HEX', alpha === null ? hex.toUpperCase() : (hex + hex2(c.a * 255)).toUpperCase()),
      line('RGB', alpha === null ? 'rgb(' + c.r + ', ' + c.g + ', ' + c.b + ')' : 'rgba(' + c.r + ', ' + c.g + ', ' + c.b + ', ' + alpha + ')'),
      line('HSL', alpha === null ? 'hsl(' + hsl.h + ', ' + hsl.s + '%, ' + hsl.l + '%)' : 'hsla(' + hsl.h + ', ' + hsl.s + '%, ' + hsl.l + '%, ' + alpha + ')'),
      line('CSS var', '--brand: ' + hex + ';')
    );
    palette.textContent = '';
    [95, 85, 75, 65, 55, 45, 35, 25, 15, 8].forEach((l) => {
      const rgb = hslToRgb(hsl.h, hsl.s, l);
      const hx = '#' + hex2(rgb.r) + hex2(rgb.g) + hex2(rgb.b);
      palette.appendChild(h('button', { type: 'button', class: 'group text-center', title: 'Use ' + hx, onclick: () => { text.value = hx; render(Object.assign(rgb, { a: 1 })); } },
        h('div', { class: 'swatch', style: { background: hx } }), h('span', { class: 'mono text-[10px] text-slate-500', text: hx })));
    });
    contrastBox.textContent = '';
    [['#ffffff', 'White text'], ['#000000', 'Black text']].forEach(([bg, label]) => {
      const ratio = contrast(c, parseColor(bg));
      contrastBox.appendChild(h('div', { class: 'rounded-xl border border-slate-200 p-3 dark:border-slate-800' },
        h('div', { class: 'rounded-lg px-3 py-4 text-center text-lg font-semibold', style: { background: hex, color: bg }, text: label + ' on this colour' }),
        h('div', { class: 'mt-2 flex flex-wrap items-center gap-2' }, h('span', { class: 'text-sm font-semibold', text: ratio.toFixed(2) + ':1' }), badge(ratio, 'normal'), badge(ratio, 'large'))));
    });
  }

  text.addEventListener('input', () => {
    const c = parseColor(text.value);
    error.textContent = c ? '' : 'Not a colour yet. Try #ff8800, rgb(255, 136, 0) or hsl(32, 100%, 50%).';
    if (c) render(c, 'text');
  });
  picker.addEventListener('input', () => { text.value = picker.value; error.textContent = ''; render(parseColor(picker.value), 'picker'); });

  root.append(
    h('div', { class: 'grid gap-5 md:grid-cols-[1fr_1.3fr]' },
      h('div', {},
        h('label', { class: 'label', for: 'color-in', text: 'Colour (HEX, RGB or HSL)' }),
        h('div', { class: 'flex gap-2' }, text, picker), error,
        h('div', { class: 'mt-3' }, preview)),
      h('div', {}, h('span', { class: 'label', text: 'Formats' }), formats)),
    h('div', { class: 'mt-6' }, h('span', { class: 'label', text: 'Tints and shades (click to use)' }), palette),
    h('div', { class: 'mt-6' }, h('span', { class: 'label', text: 'Text contrast (WCAG 2)' }), contrastBox)
  );
  render(parseColor(text.value));
  return () => {};
}
