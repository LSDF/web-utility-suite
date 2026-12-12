/** assets/js/tools/zip-extractor.js - see shared/archive-tool.js. Runs fully in the browser. */
import { mountArchiveTool } from './shared/archive-tool.js';

export function mount(root) {
  return mountArchiveTool(root, { mode: 'extract', accept: '.zip,.rar,.7z,.tar,.gz,.tgz,.bz2,.xz,.iso,.cab', dropTitle: 'Drop a ZIP, RAR or 7Z file here or click to choose', dropHint: 'Also TAR, TAR.GZ, ISO and more, up to 1 GB. Opened on your device: nothing is uploaded.', note: 'Private by design: the archive is opened inside this browser tab. Files you download are saved straight from your browser; nothing is uploaded.' });
}
