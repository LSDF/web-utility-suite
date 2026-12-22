/** See what a photo gives away (place, date, phone) and save a clean copy. */
import { h, btn, bytes, download, alertBox } from '../core/dom.js';
import { dropzone, baseName } from './shared/pdf-common.js';
import { zip } from './shared/docx-writer.js';
import { clean } from './shared/photo-meta.js';

export function mount(root) {
  let done = [];
  const list = h('div', { class: 'mt-4 space-y-3' });
  const all = btn('Download all as ZIP', { class: 'btn btn-primary mt-4 hidden', onclick: async () => {
    const files = [];
    for (const d of done) files.push({ name: d.name, data: new Uint8Array(await d.blob.arrayBuffer()) });
    download('clean-photos.zip', await zip(files));
  } });
  async function open(files) {
    list.textContent = ''; done = [];
    const used = new Set();
    for (const f of files) {
      try {
        const r = clean(new Uint8Array(await f.arrayBuffer()));
        const ext = (f.name.match(/\.[^.]+$/) || ['.jpg'])[0];
        let name = baseName(f.name) + '-clean' + ext;
        for (let n = 2; used.has(name); n++) name = baseName(f.name) + '-clean-' + n + ext;
        used.add(name);
        done.push({ name, blob: r.blob });
        const x = r.exif || { fields: {} };
        const rows = Object.entries(x.fields);
        if (x.gps) rows.unshift(['Location', x.gps.map((n) => n.toFixed(5)).join(', ')]);
        list.append(h('div', { class: 'card' },
          h('div', { class: 'flex flex-wrap items-center justify-between gap-2' }, h('p', { class: 'font-semibold', text: f.name }),
            h('button', { type: 'button', class: 'btn btn-primary btn-sm', text: 'Download clean copy', onclick: () => download(name, r.blob) })),
          x.gps ? h('div', { class: 'mt-3' }, alertBox('error', 'This photo contained the exact place it was taken.')) : null,
          rows.length ? h('dl', { class: 'mt-3 grid gap-2 sm:grid-cols-2' }, rows.map(([k, v]) => h('div', { class: 'stat' }, h('p', { class: 'stat-label', text: k }), h('p', { class: 'text-sm font-semibold break-words', text: v })))) : null,
          h('p', { class: 'hint mt-3', text: r.removed.length ? 'Removed: ' + r.removed.join(', ') + '. ' + bytes(f.size) + ' before, ' + bytes(r.blob.size) + ' after. Picture quality is unchanged.' : 'No hidden data found. This photo was already clean.' })));
      } catch (err) { list.append(alertBox('error', f.name + ': ' + err.message)); }
    }
    all.classList.toggle('hidden', done.length < 2);
  }
  root.append(dropzone('meta-file', 'Drop photos here or click to choose', 'JPG, PNG or WebP, one or many. Nothing is uploaded.', 'image/jpeg,image/png,image/webp', true, open), list, all);
}
