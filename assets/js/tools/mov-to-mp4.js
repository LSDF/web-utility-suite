/**
 * assets/js/tools/mov-to-mp4.js
 * iPhone / Mac .MOV (and MKV, AVI, WebM…) to MP4 with ffmpeg.wasm, in the
 * browser. "Fast" re-packs the existing video without quality loss; "Most
 * compatible" re-encodes to H.264 + AAC (slower).
 */
import { h, btn, ghost, download, alertBox, toast, bytes } from '../core/dom.js';
import { script, seg } from './shared/pdf-common.js';

const F = '/assets/vendor/ffmpeg/';
let ff = null;

async function getFFmpeg(onLog) {
  if (ff) return ff;
  await script(F + 'ffmpeg.js');
  const inst = new window.FFmpegWASM.FFmpeg();
  inst.on('log', ({ message }) => onLog && onLog(message));
  await inst.load({ coreURL: new URL(F + 'ffmpeg-core.js', location.href).href, wasmURL: new URL(F + 'ffmpeg-core.wasm', location.href).href });
  ff = inst;
  return ff;
}

export function mount(root) {
  let file = null, mode = 'fast', busy = false, lastLog = '';
  const result = h('div', { class: 'mt-3' });
  const bar = h('div', { class: 'meter hidden' }, h('span', { class: 'meter-fill' }));
  const status = h('p', { class: 'hint mt-2', 'aria-live': 'polite' });
  const chosen = h('p', { class: 'text-sm font-semibold' });
  const panelEl = h('div', { class: 'hidden mt-4' });
  const setP = (p, text) => { bar.classList.remove('hidden'); bar.firstChild.style.width = Math.round(p * 100) + '%'; if (text) status.textContent = text; };

  async function run() {
    if (!file || busy) return;
    busy = true; result.textContent = '';
    const ext = (file.name.match(/\.[^.]+$/) || ['.mov'])[0].toLowerCase();
    const inName = 'input' + ext, out = file.name.replace(/\.[^.]+$/, '') + '.mp4';
    try {
      setP(0.02, 'Loading the video engine (about 10 MB, only the first time)…');
      const f = await getFFmpeg((m) => { lastLog = m; });
      f.on('progress', ({ progress }) => { if (progress >= 0 && progress <= 1) setP(progress, (mode === 'fast' ? 'Re-packing… ' : 'Converting… ') + Math.round(progress * 100) + '%'); });
      setP(0.05, 'Reading the file…');
      await f.writeFile(inName, new Uint8Array(await file.arrayBuffer()));
      const args = mode === 'fast'
        ? ['-i', inName, '-map', '0:v:0?', '-map', '0:a:0?', '-c', 'copy', '-movflags', '+faststart', '-tag:v', 'avc1', 'out.mp4']
        : ['-i', inName, '-c:v', 'libx264', '-preset', 'veryfast', '-crf', '23', '-pix_fmt', 'yuv420p', '-c:a', 'aac', '-b:a', '160k', '-movflags', '+faststart', 'out.mp4'];
      let code = await f.exec(args);
      if (code !== 0 && mode === 'fast') {
        // HEVC from newer iPhones needs a different tag; try again without forcing avc1
        code = await f.exec(['-i', inName, '-map', '0:v:0?', '-map', '0:a:0?', '-c', 'copy', '-movflags', '+faststart', 'out.mp4']);
      }
      if (code !== 0) throw new Error(mode === 'fast' ? 'This video cannot be re-packed as MP4. Choose "Most compatible" and try again.' : 'ffmpeg could not convert this file (' + lastLog + ')');
      const data = await f.readFile('out.mp4');
      await f.deleteFile(inName).catch(() => {}); await f.deleteFile('out.mp4').catch(() => {});
      const blob = new Blob([data.buffer], { type: 'video/mp4' });
      download(out, blob);
      setP(1, '');
      result.append(alertBox('success', out + ' saved (' + bytes(blob.size) + ', was ' + bytes(file.size) + ').' + (mode === 'fast' ? ' If it does not play on an older Windows PC or TV, run it again with "Most compatible".' : '')));
    } catch (e) {
      result.append(alertBox('error', (e && e.message) || 'Conversion failed.'));
      bar.classList.add('hidden'); status.textContent = '';
    } finally { busy = false; }
  }

  function choose(f) {
    if (!f) return;
    if (f.size > 1.5 * 1024 ** 3) { toast('Videos up to 1.5 GB can be converted in the browser', 'error'); return; }
    if (!/^video\//.test(f.type) && !/\.(mov|mkv|avi|webm|m4v|3gp|mts|m2ts|wmv|flv|mp4)$/i.test(f.name)) { toast('Please choose a video file', 'error'); return; }
    file = f; chosen.textContent = f.name + ' · ' + bytes(f.size);
    panelEl.classList.remove('hidden'); result.textContent = ''; bar.classList.add('hidden'); status.textContent = '';
  }

  const input = h('input', { type: 'file', id: 'mov-file', class: 'sr-only', accept: 'video/*,.mov,.mkv,.avi,.m4v,.webm,.3gp,.mts,.wmv' });
  input.addEventListener('change', () => { choose(input.files[0]); input.value = ''; });
  const zone = h('label', { class: 'dropzone block cursor-pointer', for: 'mov-file' },
    h('p', { class: 'text-base font-semibold text-slate-900 dark:text-white', text: 'Drop a .MOV video here, or click to choose' }),
    h('p', { class: 'hint mt-1', text: 'iPhone and Mac videos, also MKV, AVI, WebM and more. Converted on your device: your video is not uploaded.' }), input);
  ['dragenter', 'dragover'].forEach((ev) => zone.addEventListener(ev, (e) => { e.preventDefault(); zone.classList.add('is-dragging'); }));
  ['dragleave', 'drop'].forEach((ev) => zone.addEventListener(ev, (e) => { e.preventDefault(); zone.classList.remove('is-dragging'); }));
  zone.addEventListener('drop', (e) => choose(e.dataTransfer && e.dataTransfer.files[0]));

  panelEl.append(chosen,
    h('div', { class: 'mt-3' }, h('span', { class: 'label', text: 'Conversion' }), seg([['fast', 'Fast (no quality loss)'], ['compat', 'Most compatible (H.264)']], mode, (v) => { mode = v; })),
    h('p', { class: 'hint mt-1', text: 'Fast takes seconds and keeps the original quality. Most compatible re-encodes every frame, which can take several minutes for long videos.' }),
    h('div', { class: 'mt-4 flex flex-wrap gap-2' }, btn('Convert to MP4', { onclick: run }), ghost('Choose another video', { onclick: () => input.click() })),
    h('div', { class: 'mt-3' }, bar), status);
  if (typeof SharedArrayBuffer === 'undefined' && !window.WebAssembly) panelEl.append(alertBox('error', 'Your browser does not support WebAssembly, which this converter needs.'));
  root.append(zone, panelEl, result);
  return () => {};
}
