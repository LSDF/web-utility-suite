/** assets/js/tools/rar-to-zip.js - see shared/archive-tool.js. Runs fully in the browser. */
import { mountArchiveTool } from './shared/archive-tool.js';

export function mount(root) {
  return mountArchiveTool(root, { mode: 'convert', accept: '.rar,application/vnd.rar,application/x-rar-compressed', dropTitle: 'Drop a RAR file here or click to choose', note: 'Private by design: the RAR file is unpacked inside this browser tab and repacked as a ZIP. Nothing is uploaded. RAR 4 and RAR 5 are supported, including password-protected files.' });
}
