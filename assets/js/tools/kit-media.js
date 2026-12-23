/** kit-media.js - audio and video converters and editors on ffmpeg.wasm. Nothing is uploaded. */
import { h, btn, ghost, field, select, bytes, download, alertBox } from '../core/dom.js';
import { script, baseName } from './shared/pdf-common.js';
import { fields } from './shared/kit.js';

const F = '/assets/vendor/ffmpeg/';
let engine = null, tail = [];
async function ffmpeg() {
  if (!engine) engine = (async () => {
    await script(F + 'ffmpeg.js');
    const f = new window.FFmpegWASM.FFmpeg();
    f.on('log', ({ message }) => { tail.push(message); if (tail.length > 40) tail.shift(); });
    await f.load({ coreURL: new URL(F + 'ffmpeg-core.js', location.href).href, wasmURL: new URL(F + 'ffmpeg-core.wasm', location.href).href });
    return f;
  })().catch((e) => { engine = null; throw e; });
  return engine;
}
/** A crashed engine cannot be used again: drop it, so the next file gets a new one. */
function reset(f) { engine = null; try { f.terminate(); } catch (e) { /* already gone */ } }
const MIME = { mp3: 'audio/mpeg', wav: 'audio/wav', m4a: 'audio/mp4', aac: 'audio/aac', ogg: 'audio/ogg', flac: 'audio/flac', mp4: 'video/mp4', webm: 'video/webm', mov: 'video/quicktime', mkv: 'video/x-matroska', avi: 'video/x-msvideo', gif: 'image/gif' };
const H264 = ['-c:v', 'libx264', '-preset', 'veryfast', '-pix_fmt', 'yuv420p'], EVEN = 'pad=ceil(iw/2)*2:ceil(ih/2)*2', AAC = ['-c:a', 'aac', '-b:a', '160k'], FAST = ['-movflags', '+faststart'];
const X264 = [...H264, '-crf', '23', '-vf', EVEN, ...AAC];
const sound = { mp3: (v) => ['-vn', '-c:a', 'libmp3lame', '-b:a', (v.q || 192) + 'k'], wav: () => ['-vn', '-c:a', 'pcm_s16le'], m4a: (v) => ['-vn', '-c:a', 'aac', '-b:a', (v.q || 192) + 'k'], aac: (v) => ['-vn', '-c:a', 'aac', '-b:a', (v.q || 192) + 'k'], ogg: () => ['-vn', '-c:a', 'libvorbis', '-q:a', '5'], flac: () => ['-vn', '-c:a', 'flac'] };
const Q = 'q:Quality=192[128|Small (128 kbps),192|Good (192 kbps),320|Best (320 kbps)]';
const time = (t) => { const p = String(t).trim().split(':').map(Number); if (!t || p.some(isNaN)) throw new Error('Write times as 1:30 or 90.'); return p.reduce((a, b) => a * 60 + b, 0); };
const tempo = (s) => { const o = []; while (s > 2) { o.push(2); s /= 2; } while (s < 0.5) { o.push(0.5); s /= 0.5; } o.push(s); return o.map((x) => 'atempo=' + x).join(','); };

/** def: { ext, opts, args(values) -> ffmpeg arguments after the input, multi, tries } */
function mountMedia(d) {
  return (root) => {
    let files = [], busy = false, dead = false;
    const v = {}, fs = fields(d.opts || ''), prog = h('div', { class: 'meter hidden mt-4' }, h('span', { class: 'meter-fill' })), say = h('p', { class: 'hint mt-2', 'aria-live': 'polite' }), out = h('div', { class: 'mt-3 space-y-3' }), name = h('p', { class: 'mt-3 text-sm font-semibold' });
    const inputs = fs.map((f) => { const e = f.options ? select({ id: 'm-' + f.id }, f.options) : field({ id: 'm-' + f.id, type: f.type, step: 'any' }); e.value = f.value; v[f.id] = e; return h('div', {}, h('label', { class: 'label', for: 'm-' + f.id, text: f.label }), e); });
    const input = h('input', { type: 'file', id: 'm-file', class: 'sr-only', multiple: true, accept: d.accept || 'audio/*,video/*,.mkv,.avi,.flv,.wmv,.ts,.mts,.3gp,.m4a,.opus,.amr,.wma,.aiff,.flac,.gif' });
    const zone = h('label', { class: 'dropzone block cursor-pointer', for: 'm-file' }, h('p', { class: 'text-base font-semibold text-slate-900 dark:text-white', text: d.drop || 'Drop your files here or click to choose' }), h('p', { class: 'hint mt-1', text: 'Converted on your device. Nothing is uploaded.' }), input);
    const set = (l) => { files = Array.from(l || []); name.textContent = files.map((f) => f.name + ' · ' + bytes(f.size)).join(', '); go.disabled = !files.length; out.textContent = ''; };
    input.addEventListener('change', () => { set(input.files); input.value = ''; });
    ['dragenter', 'dragover'].forEach((e) => zone.addEventListener(e, (x) => { x.preventDefault(); zone.classList.add('is-dragging'); })); ['dragleave', 'drop'].forEach((e) => zone.addEventListener(e, (x) => { x.preventDefault(); zone.classList.remove('is-dragging'); })); zone.addEventListener('drop', (e) => set(e.dataTransfer.files));
    const bar = (p, t) => { prog.classList.remove('hidden'); prog.firstChild.style.width = Math.round(p * 100) + '%'; if (t) say.textContent = t; };
    async function one(ff, list, vals) {
      const ins = [], ext = d.keep ? (list[0].name.match(/\.(\w+)$/) || [0, 'mp4'])[1].toLowerCase() : typeof d.ext === 'function' ? d.ext(vals) : d.ext, o = 'out.' + ext;
      try {
        for (const [i, f] of list.entries()) { const n = 'in' + i + (f.name.match(/\.\w+$/) || ['.bin'])[0].toLowerCase(); await ff.writeFile(n, new Uint8Array(await f.arrayBuffer())); ins.push(n); }
        const plans = d.args(vals, ins); let code = 1;
        for (const a of Array.isArray(plans[0]) ? plans : [plans]) { tail = []; const pre = a.pre || []; try { code = await ff.exec(['-y', ...pre, ...ins.flatMap((n) => ['-i', n]), ...a, o]); } catch (e) { reset(ff); throw new Error('The converter ran out of memory on this file. Close other tabs or use a shorter clip, then try again.'); } if (code === 0) break; }
        if (code !== 0) throw new Error(/does not contain any stream|matches no streams/.test(tail.join(' ')) ? 'This file has no ' + (MIME[ext] || '').split('/')[0] + ' in it.' : 'This file could not be converted. It may be damaged or use a format the converter does not know.');
        const b = new Blob([(await ff.readFile(o)).buffer], { type: MIME[ext] || 'application/octet-stream' });
        if (!b.size) throw new Error('The result was empty. Check your settings.');
        const fn = baseName(list[0].name) + (d.tag || '') + '.' + ext; download(fn, b);
        const url = URL.createObjectURL(b), t = (MIME[ext] || '').split('/')[0], view = t === 'audio' ? h('audio', { controls: true, src: url, class: 'w-full' }) : t === 'image' ? h('img', { src: url, alt: 'Result', class: 'max-w-full', style: { maxHeight: '320px' } }) : ['mp4', 'webm'].includes(ext) ? h('video', { controls: true, src: url, class: 'max-w-full', style: { maxHeight: '360px' } }) : '';
        out.append(h('div', { class: 'card' }, h('p', { class: 'font-semibold', text: fn + ' · ' + bytes(b.size) + ' (was ' + bytes(list.reduce((s, f) => s + f.size, 0)) + ')' }), h('div', { class: 'mt-2' }, view), h('div', { class: 'mt-2' }, ghost('Download again', { onclick: () => download(fn, b) }))));
      } finally { if (engine) for (const n of [...ins, o]) await ff.deleteFile(n).catch(() => {}); }
    }
    async function run() {
      if (busy || !files.length) return;
      if (files.reduce((s, f) => s + f.size, 0) > 1.5 * 1024 ** 3) { out.replaceChildren(alertBox('error', 'Please keep files under 1.5 GB: the browser cannot hold more.')); return; }
      busy = true; go.disabled = true; out.textContent = '';
      const vals = {}; fs.forEach((f) => { vals[f.id] = f.type === 'number' ? parseFloat(v[f.id].value) : v[f.id].value; });
      let on;
      try {
        if (d.min && files.length < d.min) throw new Error(d.need);
        bar(0.03, 'Loading the converter (about 10 MB, only the first time)...');
        let ff = await ffmpeg(); const jobs = d.min ? [files] : files.map((f) => [f]);
        for (const [i, j] of jobs.entries()) {
          if (dead) return;
          if (on) ff.off('progress', on);
          ff = await ffmpeg();
          const l = jobs.length > 1 ? ' ' + (i + 1) + ' of ' + jobs.length : '';
          on = ({ progress }) => { if (progress > 0 && progress <= 1) bar(progress, 'Working on file' + l + '... ' + Math.round(progress * 100) + '%'); }; ff.on('progress', on); bar(0.05, 'Working on file' + l + '...');
          try { await one(ff, j, vals); } catch (e) { out.append(alertBox('error', j[0].name + ': ' + ((e && e.message) || 'failed'))); }
        }
        say.textContent = 'Done.';
      } catch (e) { out.append(alertBox('error', (e && e.message) || 'The converter could not start. Check your connection and try again.')); say.textContent = ''; } finally { if (on && engine) engine.then((ff) => ff.off('progress', on)).catch(() => {}); busy = false; go.disabled = !files.length; prog.classList.add('hidden'); }
    }
    const go = btn(d.button || 'Convert', { disabled: true, onclick: run });
    root.append(zone, name, inputs.length ? h('div', { class: 'mt-4 grid gap-4 sm:grid-cols-2 lg:grid-cols-3' }, inputs) : '', h('div', { class: 'mt-4' }, go), prog, say, out, h('p', { class: 'hint mt-4', text: d.how || 'Long videos take a while, because your own device does the work. A computer is faster than a phone.' }));
    return () => { dead = true; };
  };
}

const NAMES = { mp3: 'MP3', wav: 'WAV', m4a: 'M4A', aac: 'AAC', ogg: 'OGG', flac: 'FLAC', opus: 'Opus', wma: 'WMA', amr: 'AMR', aiff: 'AIFF', mp4: 'MP4', mov: 'MOV', webm: 'WebM', mkv: 'MKV', avi: 'AVI', wmv: 'WMV', flv: 'FLV', '3gp': '3GP', m4v: 'M4V', ts: 'TS', mpeg: 'MPEG', gif: 'GIF' };
const pair = (a, b, about) => {
  const d = { slug: a + '-to-' + b, nav: NAMES[a] + ' to ' + NAMES[b] + ' Converter', about, kind: 'media', ext: b, drop: 'Drop ' + NAMES[a] + ' files here or click to choose', button: 'Convert to ' + NAMES[b] };
  if (sound[b]) { d.args = (v) => sound[b](v); if (/mp3|m4a|aac/.test(b)) d.opts = Q; }
  else if (b === 'gif') { d.opts = 's:Start (seconds)=0;t:Length (seconds)=5;w:Width (px)=480;f:Frames per second=12'; d.args = (v) => ['-ss', String(v.s || 0), '-t', String(v.t || 5), '-an', '-filter_complex', `fps=${Math.min(30, v.f || 12)},scale=${Math.min(1200, v.w || 480)}:-1:flags=lanczos,split[a][b];[a]palettegen[p];[b][p]paletteuse`, '-loop', '0']; }
  else if (b === 'mp4' && a !== 'gif') d.args = () => (/mkv|m4v|flv|ts/.test(a) ? [['-map', '0:v:0', '-map', '0:a:0?', '-c:v', 'copy', ...AAC, ...FAST], [...X264, ...FAST]] : [...X264, ...FAST]);
  else if (b === 'mp4') d.args = () => ['-an', ...H264, '-crf', '20', '-vf', EVEN, ...FAST];
  else if (b === 'webm' && a === 'gif') d.args = () => ['-an', '-c:v', 'libvpx', '-pix_fmt', 'yuv420p', '-b:v', '1500k', '-deadline', 'realtime', '-cpu-used', '5', '-vf', EVEN];
  else if (b === 'webm') d.args = () => ['-c:v', 'libvpx', '-b:v', '1500k', '-deadline', 'realtime', '-cpu-used', '5', '-vf', EVEN, '-c:a', 'libvorbis'];
  else if (b === 'avi') d.args = () => ['-c:v', 'mpeg4', '-q:v', '4', '-c:a', 'libmp3lame', '-b:a', '192k'];
  else d.args = () => [['-c', 'copy'], X264];
  return d;
};
const tool = (slug, nav, about, d) => ({ slug, nav, about, kind: 'media', ...d });

export const defs = [
  pair('mp3', 'wav', 'Turn MP3 music and voice notes into WAV for editing software.'), pair('wav', 'mp3', 'Shrink large WAV recordings into small MP3 files.'), pair('m4a', 'mp3', 'Make iPhone voice memos and M4A music play everywhere.'), pair('ogg', 'mp3', 'Convert OGG sound, including WhatsApp voice notes, to MP3.'), pair('flac', 'mp3', 'Turn lossless FLAC music into smaller MP3 files.'), pair('aac', 'mp3', 'Convert AAC sound files to the more common MP3.'), pair('opus', 'mp3', 'Turn WhatsApp and Telegram Opus voice notes into MP3.'), pair('wma', 'mp3', 'Convert old Windows Media music to MP3.'), pair('amr', 'mp3', 'Make old phone recordings playable on any device.'), pair('aiff', 'mp3', 'Convert AIFF files from Mac and studio software to MP3.'),
  pair('mp3', 'ogg', 'Convert MP3 to OGG for games and web apps.'), pair('mp3', 'm4a', 'Convert MP3 to M4A for iPhone and iTunes.'), pair('mp3', 'aac', 'Convert MP3 to AAC for phones and broadcast tools.'), pair('mp3', 'flac', 'Convert MP3 to FLAC for players that need it. Quality does not go up.'), pair('m4a', 'wav', 'Turn M4A recordings into WAV for editing.'), pair('flac', 'wav', 'Convert lossless FLAC to WAV without losing quality.'), pair('ogg', 'wav', 'Convert OGG to WAV for editing software.'), pair('wav', 'flac', 'Cut WAV file size with no quality loss.'), pair('wav', 'ogg', 'Convert WAV to small OGG files for games and apps.'), pair('wav', 'm4a', 'Convert WAV to M4A for Apple devices.'),
  pair('mp4', 'mp3', 'Save the sound of a video as an MP3 file.'), pair('mov', 'mp3', 'Take the sound out of iPhone and Mac videos.'), pair('webm', 'mp3', 'Get an MP3 from a WebM screen recording or video.'), pair('mkv', 'mp3', 'Save the soundtrack of an MKV video as MP3.'), pair('avi', 'mp3', 'Save the soundtrack of an old AVI video as MP3.'), pair('mp4', 'wav', 'Get uncompressed sound from a video for editing or transcripts.'),
  pair('webm', 'mp4', 'Make WebM videos and screen recordings play on phones, TVs and in WhatsApp.'), pair('mkv', 'mp4', 'Turn MKV into MP4, often without re-encoding the picture.'), pair('avi', 'mp4', 'Bring old AVI videos into a format that plays today.'), pair('wmv', 'mp4', 'Convert Windows Media videos to MP4.'), pair('flv', 'mp4', 'Convert old Flash videos to MP4.'), pair('3gp', 'mp4', 'Convert videos from old phones to MP4.'), pair('m4v', 'mp4', 'Convert Apple M4V videos to standard MP4.'), pair('ts', 'mp4', 'Convert TV and stream recordings to MP4.'), pair('mpeg', 'mp4', 'Convert MPEG and VOB style videos to MP4.'), pair('mp4', 'webm', 'Make WebM video for websites.'), pair('mp4', 'mov', 'Convert MP4 to MOV for Final Cut and QuickTime.'), pair('mp4', 'mkv', 'Put an MP4 video into an MKV file without quality loss.'), pair('mp4', 'avi', 'Convert MP4 to AVI for older players and car screens.'),
  pair('mp4', 'gif', 'Turn a few seconds of video into a looping GIF.'), pair('mov', 'gif', 'Make a GIF from an iPhone or Mac video.'), pair('webm', 'gif', 'Make a GIF from a WebM clip or screen recording.'), pair('gif', 'mp4', 'Turn a heavy GIF into a small MP4 for Instagram and WhatsApp.'), pair('gif', 'webm', 'Turn a GIF into a small WebM for websites.'),
  tool('compress-video', 'Video Compressor', 'Make a video smaller for WhatsApp, email and uploads.', { ext: 'mp4', tag: '-small', button: 'Compress', opts: 'c:Size=28[25|Better quality,28|Balanced,32|Smallest file];h:Largest height=720[1080|1080p,720|720p,480|480p]', args: (v) => [...H264, '-crf', v.c, '-vf', `scale=-2:'min(${v.h},ih)',${EVEN}`, '-c:a', 'aac', '-b:a', '112k', ...FAST] }),
  tool('trim-video', 'Video Trimmer', 'Cut the start and end off a video and keep the part you need.', { ext: 'mp4', tag: '-cut', button: 'Cut video', opts: 'a!text:Start (m:ss)=0:00;b!text:End (m:ss)=0:10', args: (v) => { const a = time(v.a), b = time(v.b); if (b <= a) throw new Error('The end must be after the start.'); return ['-ss', String(a), '-t', String(b - a), ...X264, ...FAST]; } }),
  tool('mute-video', 'Mute Video', 'Remove all sound from a video without touching the picture.', { keep: true, tag: '-muted', button: 'Remove sound', args: () => ['-map', '0:v', '-c', 'copy', '-an'] }),
  tool('rotate-video', 'Rotate Video', 'Turn a sideways or upside-down video the right way up.', { ext: 'mp4', tag: '-rotated', button: 'Rotate', opts: 'r:Turn=transpose=1[transpose=1|Right 90°,transpose=2|Left 90°,hflip\\u002cvflip|Upside down,hflip|Mirror]'.replace('\\u002c', '+'), args: (v) => [...H264, '-crf', '21', '-vf', v.r.replace('+', ',') + ',' + EVEN, ...AAC, ...FAST] }),
  tool('change-video-speed', 'Change Video Speed', 'Make a slow motion or fast forward video, with matching sound.', { ext: 'mp4', tag: '-speed', button: 'Change speed', opts: 's:Speed=2[0.25|0.25x slow motion,0.5|0.5x slow motion,1.25|1.25x,1.5|1.5x,2|2x,4|4x time lapse]', args: (v) => [['-filter_complex', `[0:v]setpts=PTS/${v.s},${EVEN}[v];[0:a]${tempo(+v.s)}[a]`, '-map', '[v]', '-map', '[a]', ...H264, '-crf', '23', ...AAC, ...FAST], ['-an', ...H264, '-crf', '23', '-vf', `setpts=PTS/${v.s},${EVEN}`, ...FAST]] }),
  tool('resize-video-for-social-media', 'Resize Video for Social Media', 'Fit a video to Reels, TikTok, Shorts, square or wide without cutting anything off.', { ext: 'mp4', tag: '-social', button: 'Resize', opts: 's:Shape=1080x1920[1080x1920|Reels / TikTok / Shorts 9:16,1080x1080|Square 1:1,1080x1350|Instagram post 4:5,1920x1080|YouTube 16:9];f:Empty space=blur[blur|Blurred video,black|Black,crop|Crop to fill]', args: (v) => { const [w, x] = v.s.split('x'), g = v.f === 'crop' ? `scale=${w}:${x}:force_original_aspect_ratio=increase,crop=${w}:${x}` : v.f === 'black' ? `scale=${w}:${x}:force_original_aspect_ratio=decrease,pad=${w}:${x}:(ow-iw)/2:(oh-ih)/2` : `split[a][b];[a]scale=${w / 4}:${x / 4}:force_original_aspect_ratio=increase,crop=${w / 4}:${Math.floor(x / 8) * 2},boxblur=8,scale=${w}:${x}[c];[b]scale=${w}:${x}:force_original_aspect_ratio=decrease[d];[c][d]overlay=(W-w)/2:(H-h)/2`; return ['-filter_complex', g + ',setsar=1', ...H264, '-crf', '23', '-r', '30', ...AAC, ...FAST]; } }),
  tool('reverse-video', 'Reverse Video', 'Play a short clip backwards.', { ext: 'mp4', tag: '-reversed', button: 'Reverse', args: () => ['-t', '30', '-an', ...H264, '-crf', '22', '-vf', EVEN + ',reverse', ...FAST], how: 'Works on the first 30 seconds, without sound, because the whole clip must fit in memory.' }),
  tool('add-audio-to-video', 'Add Audio to Video', 'Put music or a voice-over on a video. Choose the video and the sound file together.', { ext: 'mp4', tag: '-with-audio', min: 2, need: 'Choose two files together: one video and one sound file.', button: 'Add sound', args: (v, i) => { const s = i.findIndex((n) => /\.(mp3|wav|m4a|ogg|aac|flac|opus)$/.test(n)); if (s < 0 || i.length !== 2) throw new Error('Choose one video and one sound file.'); return ['-map', 1 - s + ':v:0', '-map', s + ':a:0', ...H264, '-crf', '22', '-vf', EVEN, ...AAC, '-shortest', ...FAST]; } }),
  tool('trim-audio', 'Audio Trimmer', 'Cut a song or recording to the part you want, for ringtones and clips.', { ext: 'mp3', tag: '-cut', button: 'Cut', opts: 'a!text:Start (m:ss)=0:00;b!text:End (m:ss)=0:30;f:Fade in and out (seconds)=1', args: (v) => { const a = time(v.a), n = time(v.b) - a, f = Math.max(0, Math.min(v.f || 0, n / 2)); if (n <= 0) throw new Error('The end must be after the start.'); return ['-ss', String(a), '-t', String(n), '-vn', ...(f ? ['-af', `afade=t=in:d=${f},afade=t=out:st=${n - f}:d=${f}`] : []), '-c:a', 'libmp3lame', '-b:a', '192k']; } }),
  tool('increase-audio-volume', 'Volume Booster', 'Make a quiet recording or video sound louder.', { ext: 'mp3', tag: '-louder', button: 'Boost', opts: 'g:Volume=2[1.5|1.5 times,2|2 times,3|3 times,norm|Even out to normal loudness]', args: (v) => ['-vn', '-af', v.g === 'norm' ? 'loudnorm=I=-16:TP=-1.5' : `volume=${v.g},alimiter=limit=0.95`, '-ar', '44100', '-c:a', 'libmp3lame', '-b:a', '192k'] }),
].map((d) => ({ ...d, category: 'Audio & Video', mount: mountMedia(d) }));
export const tools = Object.fromEntries(defs.map((d) => [d.slug, d.mount]));
