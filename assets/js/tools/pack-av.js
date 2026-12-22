/** pack-av.js - audio and video helpers. slug -> mount(root). */
import { h, lab, select, numIn, cols, drop, runner, download, bytes } from './shared/ui.js';
import { baseName, toBlob } from './shared/pdf-common.js';
import { zip } from './shared/docx-writer.js';
import { btn, ghost } from '../core/dom.js';

const SOUND = 'audio/*,video/*,.m4a,.mp3,.wav,.ogg,.flac';

async function decodeAudio(f) {
  const ac = new (window.AudioContext || window.webkitAudioContext)();
  try { return await ac.decodeAudioData(await f.arrayBuffer()); } catch (e) { throw new Error(f.name + ' could not be read as sound. Try MP3, WAV, M4A or OGG.'); } finally { ac.close(); }
}
const chans = (b) => Array.from({ length: Math.min(2, b.numberOfChannels) }, (_, i) => b.getChannelData(i));

/** Float channels -> 16-bit WAV file. */
export function wav(ch, rate) {
  const n = ch[0].length, c = ch.length, v = new DataView(new ArrayBuffer(44 + n * c * 2)), s = (o, t) => [...t].forEach((x, i) => v.setUint8(o + i, x.charCodeAt(0)));
  s(0, 'RIFF'); v.setUint32(4, 36 + n * c * 2, true); s(8, 'WAVEfmt '); v.setUint32(16, 16, true); v.setUint16(20, 1, true); v.setUint16(22, c, true);
  v.setUint32(24, rate, true); v.setUint32(28, rate * c * 2, true); v.setUint16(32, c * 2, true); v.setUint16(34, 16, true); s(36, 'data'); v.setUint32(40, n * c * 2, true);
  for (let i = 0, o = 44; i < n; i++) for (let k = 0; k < c; k++, o += 2) { const x = Math.max(-1, Math.min(1, ch[k][i])); v.setInt16(o, x < 0 ? x * 32768 : x * 32767, true); }
  return new Blob([v], { type: 'audio/wav' });
}

/** Change speed but keep the voice the same height (WSOLA: overlapping windows, best-match position). */
export function stretch(ch, speed, rate) {
  const N = Math.round(rate * 0.04) & ~1, H = N / 2, S = Math.round(rate * 0.012), m = ch[0], len = Math.floor(m.length / speed);
  const win = Float32Array.from({ length: N }, (_, i) => 0.5 - 0.5 * Math.cos(2 * Math.PI * i / N)), out = ch.map(() => new Float32Array(len + N));
  let prev = 0;
  for (let o = 0; o < len; o += H) {
    const want = Math.round(o * speed);
    let best = want;
    if (o) {
      const t = prev + H;
      let score = -Infinity;
      for (let d = -S; d <= S; d += 4) {
        const p = want + d;
        if (p < 0 || p + N >= m.length || t + N >= m.length) continue;
        let c = 0, e = 1e-9;
        for (let i = 0; i < N; i += 8) { c += m[p + i] * m[t + i]; e += m[p + i] * m[p + i]; }
        c /= Math.sqrt(e);
        if (c > score) { score = c; best = p; }
      }
    }
    ch.forEach((x, k) => { for (let i = 0; i < N; i++) out[k][o + i] += (x[best + i] || 0) * (!o && i < H ? 1 : win[i]); });
    prev = best;
  }
  return out.map((x) => x.subarray(0, len));
}

function player() {
  const a = h('audio', { controls: true, class: 'mt-4 hidden w-full' }), d = btn('Download WAV', { class: 'btn btn-primary mt-3 hidden' });
  return { el: h('div', {}, a, d), show(blob, name) { if (a.src) URL.revokeObjectURL(a.src); a.src = URL.createObjectURL(blob); a.classList.remove('hidden'); d.classList.remove('hidden'); d.onclick = () => download(name, blob); } };
}
const audioTool = (button, suffix, controls, work) => (root) => {
  let f = null, b = null;
  const r = runner(), p = player(), c = controls();
  root.append(drop('Drop a sound file here or click to choose', SOUND, false, (x) => x[0] && r.run(async () => { b = null; f = x[0]; b = await decodeAudio(f); return f.name + ' · ' + b.duration.toFixed(1) + ' seconds'; }), 'MP3, M4A, WAV, OGG, FLAC and most videos. Nothing is uploaded.'), c.el || '',
    h('div', { class: 'mt-4' }, btn(button, { onclick: () => r.run(async () => {
      if (!b) throw new Error('Choose a sound file first.');
      const o = work(b, c), w = wav(o, b.sampleRate);
      p.show(w, baseName(f.name) + suffix + '.wav');
      return 'Done: ' + (o[0].length / b.sampleRate).toFixed(1) + ' seconds, ' + bytes(w.size) + '.';
    }) })), r.el, p.el, h('p', { class: 'hint mt-3', text: 'Need an MP3? Put the WAV into the Audio Converter.' }));
};

export const tools = {
  'reverse-audio': audioTool('Reverse', '-reversed', () => ({}), (b) => chans(b).map((c) => Float32Array.from(c).reverse())),

  'change-audio-speed': audioTool('Change speed', '-speed', () => {
    const s = select({}, [['0.5', '0.5x (half speed)'], ['0.75', '0.75x'], ['0.9', '0.9x'], ['1.1', '1.1x'], ['1.25', '1.25x'], ['1.5', '1.5x'], ['1.75', '1.75x'], ['2', '2x (double speed)']]), p = select({}, [['y', 'Keep the voice natural'], ['', 'Let the pitch change (like a tape)']]);
    s.value = '1.25';
    return { s, p, el: cols(lab('Speed', s), lab('Pitch', p)) };
  }, (b, { s, p }) => {
    const v = +s.value, c = chans(b);
    if (p.value) return stretch(c, v, b.sampleRate);
    return c.map((x) => Float32Array.from({ length: Math.floor(b.length / v) }, (_, i) => { const q = i * v, j = Math.floor(q); return x[j] + ((x[j + 1] || 0) - x[j]) * (q - j); }));
  }),

  'audio-joiner': (root) => {
    let files = [];
    const gap = numIn(0, { min: 0, max: 30 }), lv = select({}, [['y', 'Make all clips equally loud'], ['', 'Leave as they are']]), r = runner(), list = h('ol', { class: 'mt-3 space-y-1 text-sm' }), p = player();
    const show = () => list.replaceChildren(...files.map((f, i) => h('li', { class: 'flex items-center gap-2' }, (i + 1) + '. ' + f.name,
      ghost('↑', { class: 'btn btn-ghost btn-sm', 'aria-label': 'Move ' + f.name + ' up', onclick: () => { if (i) { [files[i - 1], files[i]] = [files[i], files[i - 1]]; show(); } } }),
      ghost('×', { class: 'btn btn-ghost btn-sm', 'aria-label': 'Remove ' + f.name, onclick: () => { files.splice(i, 1); show(); } }))));
    root.append(drop('Drop two or more sound files here or click to choose', SOUND, true, (f) => { files.push(...f); show(); }), list, cols(lab('Silence between clips (seconds)', gap), lab('Loudness', lv)), h('div', { class: 'mt-4' }, btn('Join', { onclick: () => r.run(async () => {
      if (files.length < 2) throw new Error('Choose at least two files.');
      const bs = [];
      for (const f of files) bs.push(await decodeAudio(f));
      const rate = bs[0].sampleRate, g = Math.round(Math.max(0, +gap.value || 0) * rate), out = [0, 1].map(() => new Float32Array(bs.reduce((n, b) => n + b.length, 0) + g * (bs.length - 1)));
      let at = 0;
      bs.forEach((b) => {
        const c = chans(b);
        let k = 1;
        if (lv.value) { let s = 0, pk = 0; c[0].forEach((x) => { s += x * x; pk = Math.max(pk, Math.abs(x)); }); k = Math.min(0.1 / (Math.sqrt(s / c[0].length) || 0.1), 0.98 / (pk || 1), 8); }
        out.forEach((o, i) => { const x = c[i] || c[0]; for (let j = 0; j < x.length; j++) o[at + j] = x[j] * k; });
        at += b.length + g;
      });
      p.show(wav(out, rate), 'joined.wav');
      return files.length + ' clips joined, ' + (out[0].length / rate).toFixed(1) + ' seconds.';
    }) })), r.el, p.el);
  },

  'video-frame-extractor': (root) => {
    const v = h('video', { controls: true, playsinline: true, class: 'mt-4 hidden w-full rounded', style: { maxHeight: '420px' } }), n = numIn(10, { min: 2, max: 200 }), fmt = select({}, [['image/jpeg', 'JPG'], ['image/png', 'PNG (best quality)']]), r = runner(), pics = h('div', { class: 'mt-4 grid grid-cols-3 gap-2' });
    let name = 'video';
    v.muted = true;
    const ext = () => (fmt.value === 'image/png' ? 'png' : 'jpg');
    const grab = () => { const c = h('canvas', { width: v.videoWidth, height: v.videoHeight }); c.getContext('2d').drawImage(v, 0, 0); return toBlob(c, fmt.value, 0.94); };
    const seek = (t) => new Promise((ok, no) => { const w = setTimeout(() => no(new Error('The video stopped responding.')), 9000); v.onseeked = () => { clearTimeout(w); ok(); }; v.currentTime = t; });
    const step = (d) => { v.pause(); v.currentTime = Math.max(0, v.currentTime + d / 30); };
    const ed = h('div', { class: 'hidden' }, h('div', { class: 'mt-3 flex flex-wrap gap-2' }, ghost('‹ 1 frame back', { onclick: () => step(-1) }), ghost('1 frame forward ›', { onclick: () => step(1) }),
      btn('Save this frame', { onclick: () => r.run(async () => { v.pause(); const b = await grab(); download(name + '-' + v.currentTime.toFixed(2).replace('.', '-') + 's.' + ext(), b); return v.videoWidth + ' x ' + v.videoHeight + ' pixels, ' + bytes(b.size) + '.'; }) })),
    cols(lab('Save as', fmt), lab('Or: number of frames, evenly spread', n)), h('div', { class: 'mt-4' }, btn('Download all frames as ZIP', { onclick: () => r.run(async () => {
      const k = Math.min(200, Math.max(2, Math.floor(+n.value) || 10)), f = [];
      if (!isFinite(v.duration)) throw new Error('The length of this video is not known, so use "Save this frame" instead.');
      pics.textContent = ''; v.pause();
      for (let i = 0; i < k; i++) {
        await seek(v.duration * (i + 0.5) / k);
        const b = await grab();
        f.push({ name: name + '-' + String(i + 1).padStart(3, '0') + '.' + ext(), data: new Uint8Array(await b.arrayBuffer()) });
        if (i < 9) pics.append(h('img', { src: URL.createObjectURL(b), alt: 'Frame ' + (i + 1), class: 'rounded' }));
      }
      download(name + '-frames.zip', await zip(f));
      return k + ' frames saved.';
    }) })));
    v.onloadeddata = () => ed.classList.remove('hidden');
    v.onerror = () => { if (!v.getAttribute('src')) return; ed.classList.add('hidden'); r.run(() => { throw new Error('Your browser cannot play this video. Convert it with the MOV to MP4 tool first.'); }); };
    root.append(drop('Drop a video here or click to choose', 'video/*', false, (f) => { if (!f[0]) return; r.clear(); pics.textContent = ''; name = baseName(f[0].name); v.src = URL.createObjectURL(f[0]); v.classList.remove('hidden'); }, 'MP4, WebM and most MOV files. Nothing is uploaded.'), v, ed, r.el, pics);
    return () => v.pause();
  },
};
