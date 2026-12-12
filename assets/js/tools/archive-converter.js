/** assets/js/tools/archive-converter.js - see shared/archive-tool.js. Runs fully in the browser. */
import { mountArchiveTool } from './shared/archive-tool.js';

export function mount(root) {
  return mountArchiveTool(root, { mode: 'convert', accept: '.rar,.7z,.zip,.tar,.gz,.tgz,.bz2,.tbz,.tbz2,.xz,.txz,.iso,.cab,.lzh,.lha,.cpio,.xar,.ar', dropTitle: 'Drop an archive here or click to choose', dropHint: 'RAR, 7Z, TAR, TAR.GZ, TGZ, BZ2, XZ, ISO, CAB and more, up to 1 GB. Converted on your device.', note: 'Private by design: the archive is unpacked inside this browser tab and repacked as a ZIP, which opens on every computer and phone without extra software. Nothing is uploaded.' });
}
