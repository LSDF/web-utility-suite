/** assets/js/tools/shared/recorder.js - record / pause / stop / download for voice and screen. */
import { h, btn, ghost, bytes, download, alertBox } from '../../core/dom.js';

const clock = (ms) => { const s = Math.floor(ms / 1000); return (s >= 3600 ? Math.floor(s / 3600) + ':' : '') + String(Math.floor(s / 60) % 60).padStart(2, '0') + ':' + String(s % 60).padStart(2, '0'); };

/** cfg: { types, kind: 'audio'|'video', name, start: async () => ({ stream, stop }), controls } */
export function recorderUi(root, cfg) {
  let rec = null, src = null, chunks = [], ms = 0, tick = null, last = 0, gone = false;
  const time = h('p', { class: 'mono text-center text-4xl font-bold', text: '00:00', role: 'timer' });
  const msg = h('div', { class: 'mt-3' });
  const takes = h('div', { class: 'mt-4 space-y-3' });
  const bStart = btn('● Start recording', { onclick: start });
  const bPause = ghost('Pause', { class: 'btn btn-ghost hidden', onclick: () => {
    if (rec.state === 'recording') { rec.pause(); step(); clearInterval(tick); bPause.textContent = 'Resume'; }
    else { rec.resume(); last = Date.now(); tick = setInterval(step, 250); bPause.textContent = 'Pause'; }
  } });
  const bStop = btn('■ Stop', { class: 'btn btn-primary hidden', onclick: () => rec && rec.state !== 'inactive' && rec.stop() });
  function step() { const n = Date.now(); ms += n - last; last = n; time.textContent = clock(ms); }
  function ui(on) { bStart.classList.toggle('hidden', on); bPause.classList.toggle('hidden', !on); bStop.classList.toggle('hidden', !on); bPause.textContent = 'Pause'; }
  const warn = (e) => { e.preventDefault(); };

  async function start() {
    msg.textContent = '';
    bStart.disabled = true;
    try {
      src = await cfg.start();
      if (gone) { src.stop(); return; }
      const type = cfg.types.find((t) => MediaRecorder.isTypeSupported(t)) || '';
      rec = new MediaRecorder(src.stream, type ? { mimeType: type } : undefined);
      chunks = []; ms = 0; time.textContent = '00:00';
      rec.ondataavailable = (e) => { if (e.data.size) chunks.push(e.data); };
      rec.onstop = finish;
      rec.start(1000);
      last = Date.now(); tick = setInterval(step, 250);
      window.addEventListener('beforeunload', warn);
      ui(true);
    } catch (err) {
      if (src) src.stop();
      src = null;
      msg.append(alertBox('error', err.name === 'NotAllowedError' ? 'Permission was not given. Allow it in your browser (the icon next to the address) and try again.'
        : err.name === 'NotFoundError' ? 'No microphone was found on this device.' : err.message));
    } finally { bStart.disabled = false; }
  }
  function finish() {
    if (rec.state === 'recording') step();
    clearInterval(tick);
    window.removeEventListener('beforeunload', warn);
    const type = (rec.mimeType || cfg.kind + '/webm').split(';')[0];
    src.stop(); src = null;
    if (gone) return;
    ui(false);
    const blob = new Blob(chunks, { type });
    chunks = [];
    if (!blob.size) { msg.append(alertBox('error', 'Nothing was recorded. Try again for a little longer.')); return; }
    const ext = /mp4/.test(type) ? (cfg.kind === 'audio' ? 'm4a' : 'mp4') : /ogg/.test(type) ? 'ogg' : 'webm';
    const d = new Date(); const p = (n) => String(n).padStart(2, '0');
    const name = cfg.name + '-' + d.getFullYear() + '-' + p(d.getMonth() + 1) + '-' + p(d.getDate()) + '-' + p(d.getHours()) + p(d.getMinutes()) + p(d.getSeconds()) + '.' + ext;
    const url = URL.createObjectURL(blob);
    const card = h('div', { class: 'card' }, h(cfg.kind, { controls: true, src: url, class: 'w-full', playsinline: true }),
      h('div', { class: 'mt-3 flex flex-wrap items-center gap-2' }, btn('Download', { onclick: () => download(name, blob) }), ghost('Delete', { onclick: () => { card.remove(); URL.revokeObjectURL(url); } }), h('span', { class: 'hint', text: clock(ms) + ' · ' + bytes(blob.size) + ' · ' + ext.toUpperCase() })));
    takes.prepend(card);
  }
  root.append(cfg.controls || '', h('div', { class: 'card mt-3' }, time, cfg.meter || '', h('div', { class: 'mt-4 flex flex-wrap justify-center gap-2' }, bStart, bPause, bStop)), msg, takes,
    h('p', { class: 'hint mt-3', text: 'Recordings exist only in this tab. Download the ones you want before closing it.' }));
  return () => { gone = true; clearInterval(tick); window.removeEventListener('beforeunload', warn); if (rec && rec.state !== 'inactive') rec.stop(); };
}
