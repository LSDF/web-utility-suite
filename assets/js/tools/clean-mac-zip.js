/** assets/js/tools/clean-mac-zip.js - see shared/archive-tool.js. Runs fully in the browser. */
import { mountArchiveTool } from './shared/archive-tool.js';

export function mount(root) {
  return mountArchiveTool(root, { mode: 'clean', accept: '.zip,.rar,.7z,.tar,.gz,.tgz', dropTitle: 'Drop a ZIP made on a Mac here or click to choose', dropHint: 'Removes __MACOSX folders, .DS_Store and ._ files, then gives you a clean ZIP. Nothing is uploaded.', note: 'Private by design: the ZIP is cleaned inside this browser tab. Your own files are kept exactly as they were.' });
}
