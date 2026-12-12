/** assets/js/tools/7z-to-zip.js - see shared/archive-tool.js. Runs fully in the browser. */
import { mountArchiveTool } from './shared/archive-tool.js';

export function mount(root) {
  return mountArchiveTool(root, { mode: 'convert', accept: '.7z,application/x-7z-compressed', dropTitle: 'Drop a 7Z file here or click to choose', note: 'Private by design: the 7-Zip archive is unpacked inside this browser tab and repacked as a ZIP. Nothing is uploaded.' });
}
