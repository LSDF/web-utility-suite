/**
 * assets/js/tools/shared/image-io.js
 * Pick an image (click, drop or paste) and get an HTMLImageElement back.
 * Everything stays in the browser.
 */
import { h } from '../../core/dom.js';

export function imagePicker(onImage, label) {
  const input = h('input', { type: 'file', accept: 'image/*', class: 'hidden' });
  const zone = h('div', { class: 'card cursor-pointer border-2 border-dashed text-center py-10', tabindex: '0' },
    h('p', { class: 'font-semibold', text: label || 'Click to choose an image, drop it here, or paste it' }),
    h('p', { class: 'hint mt-1', text: 'JPG, PNG, WebP or GIF. Your image is never uploaded.' }));
  function load(file) {
    if (!file || !/^image\//.test(file.type)) return;
    const url = URL.createObjectURL(file);
    const img = new Image();
    img.onload = () => onImage(img, file);
    img.src = url;
  }
  zone.addEventListener('click', () => input.click());
  zone.addEventListener('keydown', (e) => { if (e.key === 'Enter' || e.key === ' ') input.click(); });
  input.addEventListener('change', () => load(input.files[0]));
  zone.addEventListener('dragover', (e) => { e.preventDefault(); zone.classList.add('ring-2'); });
  zone.addEventListener('dragleave', () => zone.classList.remove('ring-2'));
  zone.addEventListener('drop', (e) => { e.preventDefault(); zone.classList.remove('ring-2'); load(e.dataTransfer.files[0]); });
  const onPaste = (e) => { const it = [...(e.clipboardData || {}).items || []].find((x) => x.type.startsWith('image/')); if (it) load(it.getAsFile()); };
  document.addEventListener('paste', onPaste);
  const wrap = h('div', {}, zone, input);
  wrap.dispose = () => document.removeEventListener('paste', onPaste);
  return wrap;
}

export function canvasDownload(canvas, name, type, quality) {
  canvas.toBlob((blob) => {
    const a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = name;
    document.body.appendChild(a); a.click(); a.remove();
    setTimeout(() => URL.revokeObjectURL(a.href), 4000);
  }, type || 'image/png', quality || 0.92);
}

export const baseName = (file) => (file && file.name ? file.name.replace(/\.[^.]+$/, '') : 'image');
export const extFor = (type) => ({ 'image/jpeg': 'jpg', 'image/webp': 'webp', 'image/png': 'png' }[type] || 'png');

export function formatSelect(h2, value) {
  const s = h2('select', { class: 'field' }, [['image/png', 'PNG'], ['image/jpeg', 'JPG'], ['image/webp', 'WebP']].map(([v, l]) => h2('option', { value: v, text: l })));
  s.value = value || 'image/png';
  return s;
}
