/**
 * assets/js/tools/image-to-text.js
 * Image to text (OCR): copy the text out of screenshots, photos of
 * documents and scanned PDFs. Tesseract.js (WebAssembly) runs in the
 * browser with self-hosted English and Arabic models; nothing is uploaded.
 */
import { h, btn, ghost, copy, download, alertBox, toast } from '../core/dom.js';
import { script, openPdfjs, renderPage, seg } from './shared/pdf-common.js';

const T = '/assets/vendor/tesseract/';
const workers = {};
function getWorker(lang, onProgress) {
  if (!workers[lang]) {
    workers[lang] = script(T + 'tesseract.min.js').then(() => window.Tesseract.createWorker(lang.split('+'), 1, {
      workerPath: T + 'worker.min.js', corePath: T, langPath: T + 'lang', gzip: false,
      logger: (m) => { if (workers[lang].onProgress) workers[lang].onProgress(m); },
    }));
  }
  workers[lang].onProgress = onProgress;
  return workers[lang];
}

export function mount(root) {
  let lang = 'eng';
  let sources = []; // { name, canvasOrFile, thumb }
  const preview = h('div', { class: 'thumb-grid mt-4' });
  const go = btn('Get text', { disabled: true, onclick: run });
  const out = h('textarea', { class: 'field', rows: 12, id: 'ocr-out', placeholder: 'The text found in your images appears here. You can edit it before copying.' });
  const stats = h('p', { class: 'hint mt-1' });
  const status = h('p', { class: 'hint mt-2' });
  const bar = h('span', {});
  const prog = h('div', { class: 'mt-4 hidden' }, h('div', { class: 'meter' }, bar), status);
  const result = h('div', { class: 'mt-4' });

  const input = h('input', { type: 'file', id: 'ocr-files', class: 'sr-only', multiple: true, accept: 'image/*,.pdf,application/pdf' });
  const zone = h('label', { class: 'dropzone block cursor-pointer', for: 'ocr-files' },
    h('p', { class: 'text-base font-semibold text-slate-900 dark:text-white', text: 'Drop a screenshot, photo or scanned PDF here' }),
    h('p', { class: 'hint mt-1', text: 'Or click to choose, or paste a screenshot with Ctrl+V / ⌘ V. Read on your device: nothing is uploaded.' }), input);

  async function add(files) {
    result.textContent = '';
    for (const f of files) {
      if (/\.pdf$/i.test(f.name) || f.type === 'application/pdf') {
        try {
          const pdf = await openPdfjs(new Uint8Array(await f.arrayBuffer()));
          const n = Math.min(pdf.numPages, 20);
          for (let i = 1; i <= n; i++) {
            const c = await renderPage(pdf, i, 2.5); // ~180 dpi: good for OCR
            sources.push({ name: f.name + ' p.' + i, src: c, thumb: c.toDataURL('image/jpeg', 0.5) });
          }
          if (pdf.numPages > 20) toast('Only the first 20 pages of ' + f.name + ' are read.');
          await pdf.destroy();
        } catch (e) { toast(f.name + ' could not be read as a PDF', 'error'); }
      } else if (/^image\//.test(f.type) || /\.(png|jpe?g|webp|bmp|gif)$/i.test(f.name)) {
        sources.push({ name: f.name, src: f, thumb: URL.createObjectURL(f) });
      } else toast(f.name + ' is not an image or PDF', 'error');
    }
    draw();
  }

  function draw() {
    preview.textContent = '';
    sources.forEach((s, i) => preview.append(h('div', { class: 'thumb is-static' },
      h('span', { class: 'thumb-img' }, h('img', { src: s.thumb, alt: s.name, class: 'h-full w-full object-contain' })),
      h('span', { class: 'thumb-num', text: String(i + 1) }),
      h('span', { class: 'thumb-actions' }, h('button', { type: 'button', 'aria-label': 'Remove', text: '✕', onclick: () => { sources.splice(i, 1); draw(); } })))));
    go.disabled = !sources.length;
  }

  async function run() {
    if (!sources.length) return;
    go.disabled = true; result.textContent = '';
    prog.classList.remove('hidden');
    const texts = [];
    let conf = 0;
    try {
      for (let i = 0; i < sources.length; i++) {
        const label = sources.length > 1 ? ' (' + (i + 1) + ' of ' + sources.length + ')' : '';
        status.textContent = 'Loading the text reader... (first time only, about 3-6 MB)';
        const worker = await getWorker(lang, (m) => {
          if (m.status === 'recognizing text') { bar.style.width = Math.round(((i + m.progress) / sources.length) * 100) + '%'; status.textContent = 'Reading text' + label + '... ' + Math.round(m.progress * 100) + '%'; }
          else if (/load|initializ/i.test(m.status)) status.textContent = 'Loading the text reader... ' + (m.progress ? Math.round(m.progress * 100) + '%' : '');
        });
        const { data } = await worker.recognize(sources[i].src);
        texts.push((sources.length > 1 ? '--- ' + sources[i].name + ' ---\n' : '') + data.text.trim());
        conf += data.confidence;
      }
      out.value = texts.join('\n\n');
      out.dir = lang === 'ara' ? 'rtl' : 'auto';
      const words = out.value.split(/\s+/).filter(Boolean).length;
      const avg = Math.round(conf / sources.length);
      stats.textContent = words.toLocaleString() + ' words found · confidence ' + avg + '%' + (avg < 60 ? ' (low: try a sharper or larger image)' : '');
      bar.style.width = '100%'; status.textContent = 'Done';
      if (!words) result.append(alertBox('info', 'No text was found. Make sure the text is sharp, large enough and the right language is selected.'));
    } catch (err) {
      result.append(alertBox('error', 'Text recognition failed: ' + ((err && err.message) || err)));
    } finally {
      go.disabled = !sources.length;
      setTimeout(() => prog.classList.add('hidden'), 800);
    }
  }

  ['dragenter', 'dragover'].forEach((ev) => zone.addEventListener(ev, (e) => { e.preventDefault(); zone.classList.add('is-dragging'); }));
  ['dragleave', 'drop'].forEach((ev) => zone.addEventListener(ev, (e) => { e.preventDefault(); zone.classList.remove('is-dragging'); }));
  zone.addEventListener('drop', (e) => add(Array.from((e.dataTransfer && e.dataTransfer.files) || [])));
  input.addEventListener('change', () => { add(Array.from(input.files || [])); input.value = ''; });

  root.append(zone, preview,
    h('div', { class: 'mt-4 flex flex-wrap items-end gap-4' },
      h('div', {}, h('span', { class: 'label', text: 'Language of the text' }), seg([['eng', 'English'], ['ara', 'Arabic'], ['eng+ara', 'Both']], lang, (v) => { lang = v; })),
      go),
    prog,
    h('div', { class: 'mt-4' }, h('label', { class: 'label', for: 'ocr-out', text: 'Text' }), out, stats),
    h('div', { class: 'mt-2 flex flex-wrap gap-2' },
      ghost('Copy text', { onclick: () => out.value && copy(out.value) }),
      ghost('Download .txt', { onclick: () => out.value && download('text.txt', out.value, 'text/plain;charset=utf-8') }),
      ghost('Clear', { onclick: () => { sources = []; out.value = ''; stats.textContent = ''; draw(); } })),
    result);
  return () => {};
}
