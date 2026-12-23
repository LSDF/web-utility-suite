/**
 * assets/js/tools/shared/ocr.js
 * Tesseract.js (WebAssembly) with self-hosted English and Arabic models.
 * One worker per language choice, made on first use. Nothing is uploaded.
 */
import { script } from './pdf-common.js';

const T = '/assets/vendor/tesseract/';
const workers = {};

/** lang: 'eng', 'ara' or 'eng+ara'. onProgress gets tesseract's { status, progress }. */
export function getWorker(lang, onProgress) {
  if (!workers[lang]) {
    const entry = { onProgress };
    entry.ready = script(T + 'tesseract.min.js').then(() => window.Tesseract.createWorker(lang.split('+'), 1, {
      workerPath: T + 'worker.min.js', corePath: T, langPath: T + 'lang', gzip: false,
      logger: (m) => { if (entry.onProgress) entry.onProgress(m); },
    }));
    entry.ready.catch(() => { delete workers[lang]; }); // let the next try start again
    workers[lang] = entry;
  }
  workers[lang].onProgress = onProgress;
  return workers[lang].ready;
}
