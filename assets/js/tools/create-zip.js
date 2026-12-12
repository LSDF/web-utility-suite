/** assets/js/tools/create-zip.js - see shared/archive-tool.js. Runs fully in the browser. */
import { mountArchiveTool } from './shared/archive-tool.js';

export function mount(root) {
  return mountArchiveTool(root, { mode: 'create' });
}
