/**
 * assets/js/tools/audio-converter.js
 * Convert and trim audio in the browser: MP3, WAV, M4A, OGG, FLAC, video
 * soundtracks → MP3 (lamejs) or WAV. Trim start/end, fade, volume, mono.
 */
import { h, btn, ghost, download, alertBox, toast, bytes } from '../core/dom.js';
import { script, seg } from './shared/pdf-common.js';

const fmtT = (s) => { s = Math.max(0, s); const m = Math.floor(s / 60); return m + ':' + (s - m * 60).toFixed(1).padStart(4, '0'); };
const parseT = (t) => { const p = String(t).trim().split(':').map(Number); if (p.some(isNaN)) return NaN; return p.reduce((a, v) => a * 60 + v, 0); };

export function encodeWav(channels, rate) {
  const n = channels[0].length, nc = channels.length, buf = new ArrayBuffer(44 + n * nc * 2), v = new DataView(buf);
  const w = (o, s) => { for (let i = 0; i < s.length; i++) v.setUint8(o + i, s.charCodeAt(i)); };
  w(0, 'RIFF'); v.setUint32(4, 36 + n * nc * 2, true); w(8, 'WAVE'); w(12, 'fmt '); v.setUint32(16, 16, true); v.setUint16(20, 1, true);
  v.setUint16(22, nc, true); v.setUint32(24, rate, true); v.setUint32(28, rate * nc * 2, true); v.setUint16(32, nc * 2, true); v.setUint16(34, 16, true);
  w(36, 'data'); v.setUint32(40, n * nc * 2, true);
  let o = 44;
  for (let i = 0; i < n; i++) for (let c = 0; c < nc; c++) { const s = Math.max(-1, Math.min(1, channels[c][i])); v.setInt16(o, s < 0 ? s * 0x8000 : s * 0x7fff, true); o += 2; }
  return new Blob([buf], { type: 'audio/wav' });
}

async function encodeMp3(channels, rate, kbps, onProgress) {
  await script('/assets/vendor/lame.min.js');
  const enc = new window.lamejs.Mp3Encoder(channels.length, rate, kbps);
  const toI16 = (f) => { const o = new Int16Array(f.length); for (let i = 0; i < f.length; i++) { const s = Math.max(-1, Math.min(1, f[i])); o[i] = s < 0 ? s * 0x8000 : s * 0x7fff; } return o; };
  const L = toI16(channels[0]), R = channels[1] ? toI16(channels[1]) : null;
  const out = [], block = 1152 * 20;
  for (let i = 0; i < L.length; i += block) {
    const b = R ? enc.encodeBuffer(L.subarray(i, i + block), R.subarray(i, i + block)) : enc.encodeBuffer(L.subarray(i, i + block));
    if (b.length) out.push(new Uint8Array(b));
    if (i % (block * 10) === 0) { onProgress(i / L.length); await new Promise((r) => setTimeout(r)); }
  }
  const end = enc.flush(); if (end.length) out.push(new Uint8Array(end));
  return new Blob(out, { type: 'audio/mpeg' });
}

export function mount(root) {
  let buffer = null, name = 'audio', file = null;
  const o = { fmt: 'mp3', kbps: 192, mono: false, fadeIn: 0, fadeOut: 0, gain: 100 };
  const wave = h('canvas', { class: 'audio-wave', height: 120, 'aria-label': 'Waveform' });
  const player = h('audio', { controls: true, class: 'w-full mt-3' });
  const startIn = h('input', { class: 'field mono', id: 'au-start', value: '0:00.0' });
  const endIn = h('input', { class: 'field mono', id: 'au-end' });
  const info = h('p', { class: 'hint' });
  const result = h('div', { class: 'mt-3' });
  const panelEl = h('div', { class: 'hidden mt-4' });

  function drawWave() {
    if (!buffer) return;
    const W = wave.width = wave.clientWidth * (window.devicePixelRatio || 1) || 800, H = wave.height = 120 * (window.devicePixelRatio || 1);
    const c = wave.getContext('2d'), d = buffer.getChannelData(0), step = Math.max(1, Math.floor(d.length / W));
    c.clearRect(0, 0, W, H);
    const s = parseT(startIn.value) / buffer.duration * W, e = (parseT(endIn.value) || buffer.duration) / buffer.duration * W;
    c.fillStyle = 'rgba(44,86,201,.08)'; c.fillRect(s, 0, e - s, H);
    for (let x = 0; x < W; x++) {
      let mn = 1, mx = -1;
      for (let j = 0; j < step; j++) { const v = d[x * step + j] || 0; if (v < mn) mn = v; if (v > mx) mx = v; }
      c.fillStyle = x >= s && x <= e ? '#2c56c9' : '#94a3b8';
      c.fillRect(x, (1 - mx) * H / 2, 1, Math.max(1, (mx - mn) * H / 2));
    }
  }
  wave.addEventListener('click', (e) => {
    if (!buffer) return;
    const r = wave.getBoundingClientRect(), t = (e.clientX - r.left) / r.width * buffer.duration;
    const s = parseT(startIn.value), en = parseT(endIn.value) || buffer.duration;
    if (Math.abs(t - s) < Math.abs(t - en)) startIn.value = fmtT(t); else endIn.value = fmtT(t);
    drawWave(); update();
  });
  [startIn, endIn].forEach((el) => el.addEventListener('input', () => { drawWave(); update(); }));
  function update() {
    const s = parseT(startIn.value), e = parseT(endIn.value);
    info.textContent = isNaN(s) || isNaN(e) || e <= s ? 'Check the start and end times (minutes:seconds).' : 'New length: ' + fmtT(e - s) + ' of ' + fmtT(buffer.duration) + ' · ' + buffer.sampleRate + ' Hz · ' + buffer.numberOfChannels + ' channel' + (buffer.numberOfChannels > 1 ? 's' : '');
  }

  async function load(f) {
    if (!f) return;
    if (f.size > 500 * 1024 * 1024) { toast('That file is over 500 MB: too big to convert in a browser', 'error'); return; }
    file = f; name = f.name.replace(/\.[^.]+$/, '') || 'audio';
    result.textContent = ''; result.append(alertBox('info', 'Reading ' + f.name + '…'));
    try {
      const Ctx = window.AudioContext || window.webkitAudioContext;
      const ctx = new Ctx();
      buffer = await ctx.decodeAudioData(await f.arrayBuffer());
      ctx.close && ctx.close();
    } catch (e) {
      buffer = null; result.textContent = '';
      result.append(alertBox('error', 'Your browser cannot read the sound in this file. MP3, WAV, M4A/AAC, OGG and FLAC work in most browsers; try Chrome or Edge for other formats.'));
      return;
    }
    result.textContent = '';
    player.src && URL.revokeObjectURL(player.src); player.src = URL.createObjectURL(f);
    startIn.value = '0:00.0'; endIn.value = fmtT(buffer.duration);
    panelEl.classList.remove('hidden');
    requestAnimationFrame(() => { drawWave(); update(); });
  }

  async function convert() {
    if (!buffer) return;
    const s = parseT(startIn.value), e = parseT(endIn.value);
    if (isNaN(s) || isNaN(e) || e <= s || s >= buffer.duration) { toast('Check the start and end times', 'error'); return; }
    const rate = buffer.sampleRate, a = Math.floor(s * rate), b = Math.min(buffer.length, Math.floor(e * rate)), n = b - a;
    let ch = []; for (let c = 0; c < Math.min(2, buffer.numberOfChannels); c++) ch.push(buffer.getChannelData(c).slice(a, b));
    if (o.mono && ch.length > 1) { const m = new Float32Array(n); for (let i = 0; i < n; i++) m[i] = (ch[0][i] + ch[1][i]) / 2; ch = [m]; }
    const g = o.gain / 100, fi = Math.floor(o.fadeIn * rate), fo = Math.floor(o.fadeOut * rate);
    ch.forEach((d) => { for (let i = 0; i < n; i++) { let k = g; if (i < fi) k *= i / fi; if (i > n - fo) k *= (n - i) / fo; d[i] *= k; } });
    result.textContent = ''; const msg = alertBox('info', 'Converting…'); result.append(msg);
    try {
      const blob = o.fmt === 'wav' ? encodeWav(ch, rate) : await encodeMp3(ch, rate, o.kbps, (p) => { msg.textContent = 'Converting… ' + Math.round(p * 100) + '%'; });
      const out = name + (e - s < buffer.duration - 0.05 ? '-trimmed' : '') + '.' + o.fmt;
      download(out, blob);
      result.textContent = ''; result.append(alertBox('success', out + ' saved (' + bytes(blob.size) + ', ' + fmtT(e - s) + ').'));
    } catch (err) { result.textContent = ''; result.append(alertBox('error', 'Conversion failed: ' + err.message)); }
  }

  const input = h('input', { type: 'file', id: 'audio-file', class: 'sr-only', accept: 'audio/*,video/*,.mp3,.wav,.m4a,.aac,.ogg,.oga,.opus,.flac,.webm,.mp4,.mov' });
  input.addEventListener('change', () => { load(input.files[0]); input.value = ''; });
  const zone = h('label', { class: 'dropzone block cursor-pointer', for: 'audio-file' },
    h('p', { class: 'text-base font-semibold text-slate-900 dark:text-white', text: 'Drop an audio or video file here, or click to choose' }),
    h('p', { class: 'hint mt-1', text: 'MP3, WAV, M4A, OGG, FLAC, or a video to pull the sound out of. Converted on your device: nothing is uploaded.' }), input);
  ['dragenter', 'dragover'].forEach((ev) => zone.addEventListener(ev, (e) => { e.preventDefault(); zone.classList.add('is-dragging'); }));
  ['dragleave', 'drop'].forEach((ev) => zone.addEventListener(ev, (e) => { e.preventDefault(); zone.classList.remove('is-dragging'); }));
  zone.addEventListener('drop', (e) => load(e.dataTransfer && e.dataTransfer.files[0]));

  const num = (key, attrs) => { const el = h('input', Object.assign({ class: 'field', type: 'number', value: o[key] }, attrs)); el.addEventListener('input', () => { o[key] = parseFloat(el.value) || 0; }); return el; };
  const kbpsSeg = h('div', {}, h('span', { class: 'label', text: 'MP3 quality' }), seg([['128', '128 kbps'], ['192', '192 kbps'], ['320', '320 kbps']], String(o.kbps), (v) => { o.kbps = +v; }));
  const monoC = h('input', { type: 'checkbox', id: 'au-mono', class: 'rounded border-slate-300 text-brand-600' });
  monoC.addEventListener('change', () => { o.mono = monoC.checked; });
  panelEl.append(
    wave, h('p', { class: 'hint mt-1', text: 'Click the waveform to move the nearest trim point.' }), player,
    h('div', { class: 'mt-3 grid gap-3 sm:grid-cols-2' }, h('div', {}, h('label', { class: 'label', for: 'au-start', text: 'Start (m:ss)' }), startIn), h('div', {}, h('label', { class: 'label', for: 'au-end', text: 'End (m:ss)' }), endIn)),
    info,
    h('div', { class: 'mt-4 flex flex-wrap items-end gap-4' },
      h('div', {}, h('span', { class: 'label', text: 'Save as' }), seg([['mp3', 'MP3'], ['wav', 'WAV']], o.fmt, (v) => { o.fmt = v; kbpsSeg.classList.toggle('hidden', v !== 'mp3'); })),
      kbpsSeg),
    h('div', { class: 'mt-3 grid grid-cols-3 gap-3' },
      h('label', { class: 'text-sm' }, h('span', { class: 'label', text: 'Fade in (s)' }), num('fadeIn', { min: 0, step: 0.5 })),
      h('label', { class: 'text-sm' }, h('span', { class: 'label', text: 'Fade out (s)' }), num('fadeOut', { min: 0, step: 0.5 })),
      h('label', { class: 'text-sm' }, h('span', { class: 'label', text: 'Volume %' }), num('gain', { min: 10, max: 300, step: 10 }))),
    h('label', { class: 'mt-3 flex items-center gap-2 text-sm', for: 'au-mono' }, monoC, 'Make it mono (smaller file, one channel)'),
    h('div', { class: 'mt-4 flex flex-wrap gap-2' }, btn('Convert & download', { onclick: convert }), ghost('Choose another file', { onclick: () => input.click() })));

  window.addEventListener('resize', drawWave);
  root.append(zone, panelEl, result);
  return () => { window.removeEventListener('resize', drawWave); };
}
