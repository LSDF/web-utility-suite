/** assets/js/tools/image-compressor.js - see shared/image.js. Runs fully in the browser. */
import { mountImageTool } from './shared/image.js';

export function mount(root) {
  return mountImageTool(root, { mode: 'compress' });
}
