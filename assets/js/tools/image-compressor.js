/** assets/js/tools/image-compressor.js - see shared/image-tool.js. Runs fully in the browser. */
import { mountImageTool } from './shared/image-tool.js';

export function mount(root) {
  return mountImageTool(root, { mode: 'compress' });
}
