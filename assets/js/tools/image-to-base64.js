/** Turn an image into a Base64 data URI, CSS or HTML snippet. */
import { h, copy } from '../core/dom.js';
import { imagePicker } from './shared/image-io.js';

export function mount(root) {
  const out = h('textarea', { class: 'field mono', rows: 6, readonly: true });
  const mode = h('select', { class: 'field' }, [['uri', 'Data URI'], ['raw', 'Base64 only'], ['img', 'HTML <img> tag'], ['css', 'CSS background']].map(([v, l]) => h('option', { value: v, text: l })));
  const info = h('p', { class: 'hint' });
  const prev = h('img', { class: 'max-h-48 rounded border border-slate-200', alt: '' });
  let data = '';
  function show() {
    const raw = data.split(',')[1] || '';
    out.value = { uri: data, raw, img: '<img src="' + data + '" alt="">', css: 'background-image: url("' + data + '");' }[mode.value];
  }
  mode.addEventListener('change', show);
  const result = h('div', { class: 'hidden mt-4 space-y-3' }, prev, info,
    h('div', { class: 'grid gap-3 sm:grid-cols-[12rem_auto] items-end' }, h('div', {}, h('label', { class: 'label', text: 'Output' }), mode),
      h('button', { type: 'button', class: 'btn btn-primary', text: 'Copy', onclick: () => copy(out.value) })), out);
  const picker = imagePicker((img, file) => {
    const r = new FileReader();
    r.onload = () => {
      data = r.result; prev.src = data;
      info.textContent = file.name + ': ' + Math.round(file.size / 1024) + ' KB image becomes ' + Math.round(data.length / 1024) + ' KB of text (' + img.width + ' × ' + img.height + ').' + (file.size > 30000 ? ' For images this large, a normal file is usually faster than Base64.' : '');
      show(); result.classList.remove('hidden');
    };
    r.readAsDataURL(file);
  });
  root.append(picker, result);
  return () => picker.dispose();
}
