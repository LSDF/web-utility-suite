/** pack-device.js - test your own microphone, camera, keyboard, screen... slug -> mount(root). */
import { h, lab, select, range, cols, alertBox, runner, download } from './shared/ui.js';
import { btn, ghost } from '../core/dom.js';

const denied = (e, what) => new Error(e.name === 'NotAllowedError' ? 'Permission was not given. Click the icon next to the address, allow the ' + what + ', and try again.'
  : e.name === 'NotFoundError' ? 'No ' + what + ' was found. Check that it is plugged in.'
  : e.name === 'NotReadableError' ? 'Another program is using the ' + what + '. Close it (Zoom, Teams...) and try again.' : 'This did not work: ' + e.message);
const stat = (l, first) => { const v = h('p', { class: 'stat-value', text: first || '—' }), el = h('div', { class: 'stat' }, h('p', { class: 'stat-label', text: l }), v); el.set = (t) => { v.textContent = t; }; return el; };
const full = (el) => { const f = el.requestFullscreen || el.webkitRequestFullscreen; if (f) Promise.resolve(f.call(el)).catch(() => {}); };
const audio = () => new (window.AudioContext || window.webkitAudioContext)();
const media = () => { if (!navigator.mediaDevices) throw new Error('This browser does not let websites use the camera or microphone.'); return navigator.mediaDevices; };
const fillDevices = async (sel, kind, track, word) => {
  const list = (await media().enumerateDevices()).filter((d) => d.kind === kind), id = track.getSettings().deviceId;
  sel.replaceChildren(...list.map((d, i) => h('option', { value: d.deviceId, text: d.label || word + ' ' + (i + 1) })));
  if (id) sel.value = id;
};
const stats = (n, ...c) => h('div', { class: 'mt-3 grid gap-3 sm:grid-cols-' + n }, c);
const buttons = (...c) => h('div', { class: 'mt-4 flex flex-wrap gap-2' }, c);

export const tools = {
  'microphone-test': (root) => {
    let st = null, ac = null, raf = 0;
    const r = runner(), fill = h('span', { class: 'meter-fill' }), cv = h('canvas', { width: 900, height: 160, class: 'mt-3 w-full rounded border', 'aria-hidden': 'true' }), dev = select({}, [['', 'Default microphone']]);
    const s1 = stat('Loudness'), s2 = stat('Loudest so far'), s3 = stat('Verdict'), play = h('audio', { controls: true, class: 'mt-3 hidden w-full' });
    const stop = () => { cancelAnimationFrame(raf); if (st) st.getTracks().forEach((t) => t.stop()); if (ac) ac.close(); st = ac = null; };
    const start = () => r.run(async () => {
      stop();
      const md = media();
      try { st = await md.getUserMedia({ audio: dev.value ? { deviceId: { exact: dev.value } } : true }); } catch (e) { throw denied(e, 'microphone'); }
      await fillDevices(dev, 'audioinput', st.getAudioTracks()[0], 'Microphone');
      ac = audio();
      const an = ac.createAnalyser(), b = new Float32Array(2048), x = cv.getContext('2d'), t0 = Date.now();
      an.fftSize = 2048; ac.createMediaStreamSource(st).connect(an);
      let top = -90;
      (function draw() {
        an.getFloatTimeDomainData(b);
        const db = Math.max(-90, 20 * Math.log10(Math.sqrt(b.reduce((s, v) => s + v * v, 0) / b.length) || 1e-5));
        top = Math.max(top, db);
        fill.style.width = Math.max(0, (db + 70) / 70 * 100) + '%';
        s1.set(db.toFixed(0) + ' dB'); s2.set(top.toFixed(0) + ' dB');
        s3.set(top > -6 ? 'Too loud: turn it down' : top > -45 ? 'Works well' : Date.now() - t0 < 4000 ? 'Say something...' : top > -65 ? 'Very quiet: turn it up' : 'No sound: is it muted?');
        x.clearRect(0, 0, 900, 160); x.strokeStyle = '#2c56c9'; x.lineWidth = 2; x.beginPath();
        for (let i = 0; i < 900; i++) x.lineTo(i, 80 - b[Math.floor(i * 2.27)] * 150);
        x.stroke();
        raf = requestAnimationFrame(draw);
      })();
      return 'Listening. Say a few words.';
    });
    async function sample() {
      if (!st) await start();
      if (!st) return;
      const m = new MediaRecorder(st), c = [];
      m.ondataavailable = (e) => c.push(e.data);
      m.onstop = () => { play.src = URL.createObjectURL(new Blob(c, { type: m.mimeType })); play.classList.remove('hidden'); play.play().catch(() => {}); };
      m.start();
      r.run(async () => { await new Promise((q) => setTimeout(q, 5000)); if (m.state !== 'inactive') m.stop(); return 'This is what other people would hear.'; });
    }
    dev.addEventListener('change', () => st && start());
    root.append(cols(lab('Microphone', dev)), buttons(btn('Start test', { onclick: start }), ghost('Record 5 seconds and play it back', { onclick: sample }), ghost('Stop', { onclick: () => { stop(); r.clear(); } })),
      h('div', { class: 'meter mt-4' }, fill), cv, stats(3, s1, s2, s3), play, r.el);
    return stop;
  },

  'webcam-test': (root) => {
    let st = null;
    const r = runner(), v = h('video', { autoplay: true, playsinline: true, class: 'mt-4 w-full rounded bg-black', style: { maxHeight: '460px', transform: 'scaleX(-1)' } }), dev = select({}, [['', 'Default camera']]), [s1, s2, s3] = ['Resolution', 'Frames per second', 'Megapixels'].map((x) => stat(x));
    v.muted = true;
    const stop = () => { if (st) st.getTracks().forEach((t) => t.stop()); st = null; v.srcObject = null; };
    const start = () => r.run(async () => {
      stop();
      const md = media();
      try { st = await md.getUserMedia({ video: Object.assign({ width: { ideal: 3840 }, height: { ideal: 2160 } }, dev.value ? { deviceId: { exact: dev.value } } : {}) }); } catch (e) { throw denied(e, 'camera'); }
      const mine = st;
      v.srcObject = st; await v.play();
      await fillDevices(dev, 'videoinput', st.getVideoTracks()[0], 'Camera');
      s1.set(v.videoWidth + ' x ' + v.videoHeight); s3.set((v.videoWidth * v.videoHeight / 1e6).toFixed(1));
      s2.set(Math.round(st.getVideoTracks()[0].getSettings().frameRate || 0) || '—');
      if (v.requestVideoFrameCallback) {
        let n = 0, t = performance.now();
        const f = () => { n++; const d = performance.now() - t; if (d > 1500) { s2.set(Math.round(n / d * 1000)); n = 0; t = performance.now(); } if (st === mine) v.requestVideoFrameCallback(f); };
        v.requestVideoFrameCallback(f);
      }
      return 'Your camera works. The picture stays on this device.';
    });
    dev.addEventListener('change', () => st && start());
    root.append(cols(lab('Camera', dev)), buttons(btn('Start camera', { onclick: start }), ghost('Mirror on / off', { onclick: () => { v.style.transform = v.style.transform ? '' : 'scaleX(-1)'; } }),
      ghost('Take a photo', { onclick: () => { if (!st) return; const c = h('canvas', { width: v.videoWidth, height: v.videoHeight }); c.getContext('2d').drawImage(v, 0, 0); c.toBlob((b) => download('webcam.jpg', b), 'image/jpeg', 0.93); } }),
      ghost('Stop', { onclick: () => { stop(); r.clear(); } })), v, stats(3, s1, s2, s3), r.el);
    return stop;
  },

  'keyboard-tester': (root) => {
    const L = (s, p) => s.split('').map((c) => p + c + ':' + c);
    const ROWS = [['Escape:Esc', ...Array.from({ length: 12 }, (_, i) => 'F' + (i + 1)), 'Delete:Del'], ['Backquote:`', ...L('1234567890', 'Digit'), 'Minus:-', 'Equal:=', 'Backspace:⌫:2'],
      ['Tab:Tab:1.5', ...L('QWERTYUIOP', 'Key'), 'BracketLeft:[', 'BracketRight:]', 'Backslash:\\:1.5'], ['CapsLock:Caps:1.8', ...L('ASDFGHJKL', 'Key'), 'Semicolon:;', "Quote:'", 'Enter:Enter:2.2'],
      ['ShiftLeft:Shift:2.3', ...L('ZXCVBNM', 'Key'), 'Comma:,', 'Period:.', 'Slash:/', 'ShiftRight:Shift:2.7'], ['ControlLeft:Ctrl:1.4', 'MetaLeft:Win/⌘:1.4', 'AltLeft:Alt:1.4', 'Space:Space:6', 'AltRight:Alt:1.4', 'ControlRight:Ctrl:1.4', 'ArrowLeft:←', 'ArrowUp:↑', 'ArrowDown:↓', 'ArrowRight:→']];
    const keys = {}, last = {}, done = new Set(), down = new Set(), info = h('p', { class: 'mono mt-3 text-sm', role: 'status', text: 'Press any key. Keys are blue while held and green once they have worked.' }), extra = h('div', { class: 'mt-3 flex flex-wrap gap-1' }), s1 = stat('Keys that worked', '0'), s2 = stat('Held at the same time', '0'), warn = h('div', { class: 'mt-3' });
    let max = 0;
    const cell = (c, t, w) => (keys[c] = h('span', { text: t, style: { flex: w ? w + ' 1 0' : 'none', minWidth: '0', padding: w ? '.7rem .15rem' : '.5rem', textAlign: 'center', borderRadius: '6px', border: '1px solid #94a3b8', fontSize: '.75rem', fontWeight: '600', overflow: 'hidden' } }));
    const board = h('div', { class: 'space-y-1' }, ROWS.map((r) => h('div', { class: 'flex gap-1' }, r.map((x) => { const [c, t, w] = x.split(':'); return cell(c, t || c, w || 1); }))));
    const paint = (c) => { const k = keys[c]; if (!k) return; k.style.background = down.has(c) ? '#2c56c9' : done.has(c) ? '#86efac' : ''; k.style.color = down.has(c) ? '#fff' : done.has(c) ? '#052e16' : ''; };
    const release = () => { const o = [...down]; down.clear(); o.forEach(paint); };
    const on = (e) => {
      const c = e.code || e.key;
      if (!c || /^(INPUT|TEXTAREA|SELECT)$/.test(e.target.tagName || '') || (e.metaKey && !/^Meta/.test(c))) return;
      e.preventDefault(); e.stopPropagation();
      if (!keys[c]) extra.append(cell(c, c.replace('Numpad', 'Num '), 0));
      done.add(c);
      if (e.type === 'keydown') {
        if (!e.repeat) {
          const t = performance.now(), gap = t - (last[c] || -1e4); last[c] = t;
          info.textContent = 'key: ' + (e.key === ' ' ? 'Space' : e.key) + '   code: ' + e.code + '   keyCode: ' + e.keyCode;
          if (gap < 50) warn.replaceChildren(alertBox('error', keys[c].textContent + ' was registered twice within ' + Math.round(gap) + ' ms. If you pressed it once, this key is double-typing.'));
        }
        down.add(c); max = Math.max(max, down.size);
      } else if (/^Meta/.test(c)) release(); else down.delete(c);
      paint(c); s1.set(done.size); s2.set(max);
    };
    window.addEventListener('keydown', on, true); window.addEventListener('keyup', on, true); window.addEventListener('blur', release);
    root.append(board, extra, info, warn, stats(2, s1, s2), buttons(ghost('Reset', { onclick: (e) => { done.clear(); down.clear(); max = 0; Object.keys(keys).forEach(paint); s1.set(0); s2.set(0); warn.textContent = ''; e.currentTarget.blur(); } })));
    return () => { window.removeEventListener('keydown', on, true); window.removeEventListener('keyup', on, true); window.removeEventListener('blur', release); };
  },

  'dead-pixel-test': (root) => {
    const C = ['#ff0000', '#00ff00', '#0000ff', '#ffffff', '#000000', '#ffff00', '#00ffff', '#ff00ff', '#808080'];
    let i = 0, fix = 0;
    const s = h('div', { class: 'mt-4 rounded-xl border', style: { height: '220px', background: C[0], cursor: 'pointer' }, title: 'Click for the next colour' });
    const next = (d) => { i = (i + d + C.length) % C.length; s.style.background = C[i]; }, isFull = () => (document.fullscreenElement || document.webkitFullscreenElement) === s;
    s.addEventListener('click', () => next(1));
    const k = (e) => { if (!isFull()) return; if (e.key === 'ArrowRight' || e.key === ' ') { e.preventDefault(); next(1); } if (e.key === 'ArrowLeft') next(-1); }, ch = () => { s.style.cursor = isFull() ? 'none' : 'pointer'; };
    window.addEventListener('keydown', k); document.addEventListener('fullscreenchange', ch);
    const cv = h('canvas', { width: 128, height: 128, class: 'mt-3 hidden rounded border', style: { width: '128px', height: '128px', imageRendering: 'pixelated' } });
    const fixer = ghost('Start pixel fixer', { onclick: () => {
      cv.classList.toggle('hidden', !!fix);
      if (fix) { cancelAnimationFrame(fix); fix = 0; fixer.textContent = 'Start pixel fixer'; return; }
      fixer.textContent = 'Stop pixel fixer';
      const x = cv.getContext('2d'), im = x.createImageData(128, 128);
      (function f() { for (let p = 0; p < im.data.length; p += 4) { const v = Math.random() * 8 | 0; im.data[p] = v & 1 ? 255 : 0; im.data[p + 1] = v & 2 ? 255 : 0; im.data[p + 2] = v & 4 ? 255 : 0; im.data[p + 3] = 255; } x.putImageData(im, 0, 0); fix = requestAnimationFrame(f); })();
    } });
    root.append(btn('Start full screen test', { onclick: () => { i = 0; next(0); full(s); } }), h('p', { class: 'hint mt-3', text: 'Click, tap or press the right arrow for the next colour. Press Esc to finish. If full screen does not open, use the box below.' }), s,
      h('div', { class: 'card mt-4' }, h('p', { class: 'font-semibold', text: 'Found a stuck pixel (always one colour)?' }), alertBox('error', 'Warning: the pixel fixer flashes very fast. Do not use it if you or anyone near you is sensitive to flashing light or has epilepsy.'), h('p', { class: 'mt-2 text-sm', text: 'Move this browser window so the flashing square covers the pixel, look away, and leave it for 10 to 30 minutes. It sometimes helps stuck pixels, but not black dead ones.' }), h('div', { class: 'mt-3' }, fixer), cv));
    return () => { window.removeEventListener('keydown', k); document.removeEventListener('fullscreenchange', ch); cancelAnimationFrame(fix); };
  },

  'speaker-test': (root) => {
    let ac = null, osc = null;
    const vol = range(30, 1, 100), msg = h('p', { class: 'mt-4 text-center text-lg font-semibold', role: 'status', text: 'Set your volume low first, then press a button.' });
    const stop = () => { if (osc) { osc.onended = null; try { osc.stop(); } catch (e) { /* already ended */ } osc = null; } };
    const tone = (pan, f1, f2, sec, text) => () => {
      ac = ac || audio(); ac.resume(); stop();
      const o = ac.createOscillator(), g = ac.createGain(), p = ac.createStereoPanner(), t = ac.currentTime, v = (vol.value / 100) ** 2 * 0.6;
      o.frequency.setValueAtTime(f1, t);
      if (f2 !== f1) o.frequency.exponentialRampToValueAtTime(f2, t + sec);
      g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(v, t + 0.05); g.gain.setValueAtTime(v, t + sec - 0.08); g.gain.linearRampToValueAtTime(0, t + sec);
      p.pan.value = pan; o.connect(g).connect(p).connect(ac.destination);
      o.start(t); o.stop(t + sec); osc = o; msg.textContent = text;
      o.onended = () => { osc = null; msg.textContent = 'Finished.'; };
    };
    root.append(lab('Volume of the test sounds', vol), h('div', { class: 'mt-4 grid grid-cols-3 gap-3' }, btn('◀ Left', { onclick: tone(-1, 440, 440, 2, 'Playing: LEFT only') }), btn('Both', { onclick: tone(0, 440, 440, 2, 'Playing: both sides') }), btn('Right ▶', { onclick: tone(1, 440, 440, 2, 'Playing: RIGHT only') })),
      buttons(ghost('Bass sweep (20 to 200 Hz)', { onclick: tone(0, 20, 200, 8, 'Low sounds. Rattling means a loose or damaged speaker.') }), ghost('Full sweep (20 Hz to 20 kHz)', { onclick: tone(0, 20, 20000, 15, 'From lowest to highest. Listen for gaps or buzzing.') }), ghost('Stop', { onclick: () => { stop(); msg.textContent = 'Stopped.'; } })), msg);
    return () => { stop(); if (ac) ac.close(); };
  },

  'refresh-rate-test': (root) => {
    const STD = [30, 48, 50, 60, 72, 75, 90, 100, 120, 144, 165, 180, 200, 240, 280, 300, 360, 480, 540];
    let raf = 0, last = 0, d = [], skip = 0, shown = 0;
    const a = stat('Your screen runs at', 'Measuring...'), b = stat('Time per frame'), c = stat('Skipped frames'), g = stat('Closest standard'), bx = h('div', { class: 'relative mt-4 overflow-hidden rounded-xl border', style: { height: '140px' } });
    const rows = [1, 2, 4].map((k, i) => { const top = 12 + i * 42, e = h('div', { style: { position: 'absolute', top: top + 'px', left: '0', width: '34px', height: '30px', borderRadius: '6px', background: '#2c56c9' } }), t = h('span', { class: 'hint', style: { position: 'absolute', right: '8px', top: top + 4 + 'px' } }); bx.append(e, t); return { e, t, k, n: 0, x: 0 }; });
    (function f(t) {
      const dt = t - last;
      if (last && dt > 0 && dt < 250) {
        d.push(dt); if (d.length > 240) d.shift();
        const W = Math.max(1, bx.clientWidth);
        rows.forEach((r) => { r.x += dt * 0.35; if (++r.n % r.k === 0) r.e.style.transform = 'translateX(' + r.x % W + 'px)'; });
        if (d.length > 30) {
          const m = d.slice().sort((x, y) => x - y)[d.length >> 1], hz = 1000 / m;
          if (dt > m * 1.6) skip++;
          if (t - shown > 400) { shown = t; a.set(hz.toFixed(1) + ' Hz'); b.set(m.toFixed(2) + ' ms'); c.set(skip); g.set(STD.reduce((p, q) => (Math.abs(q - hz) < Math.abs(p - hz) ? q : p)) + ' Hz'); rows.forEach((r) => { r.t.textContent = Math.round(hz / r.k) + ' fps'; }); }
        }
      }
      last = t; raf = requestAnimationFrame(f);
    })(0);
    root.append(stats(2, a, g, b, c), bx, buttons(ghost('Measure again', { onclick: () => { d = []; skip = 0; a.set('Measuring...'); } })), h('p', { class: 'hint mt-3', text: 'Wait about 5 seconds and keep this tab in front. Battery saver can halve the result.' }));
    return () => cancelAnimationFrame(raf);
  },

  'gamepad-tester': (root) => {
    let raf = 0;
    const box = h('div', {}), wait = alertBox('info', 'Connect your controller by USB or Bluetooth, then press any button on it.'), ui = {};
    const build = (p) => {
      const bt = p.buttons.map((_, i) => h('span', { text: String(i), style: { display: 'inline-grid', placeItems: 'center', width: '2.6rem', height: '2.6rem', border: '1px solid #94a3b8', borderRadius: '8px', fontWeight: '600', fontSize: '.8rem' } })), st = [], tx = h('p', { class: 'mono mt-2 text-sm' });
      for (let i = 0; i + 1 < p.axes.length && i < 4; i += 2) st.push(h('canvas', { width: 150, height: 150 }));
      const el = h('div', { class: 'card mt-3' }, h('p', { class: 'font-semibold', text: p.id }), h('div', { class: 'mt-3 flex flex-wrap gap-2' }, bt), h('div', { class: 'mt-3 flex flex-wrap gap-4' }, st), tx);
      if (p.vibrationActuator && p.vibrationActuator.playEffect) el.append(h('div', { class: 'mt-3' }, ghost('Test vibration', { onclick: () => { const q = navigator.getGamepads()[p.index]; if (q) q.vibrationActuator.playEffect('dual-rumble', { duration: 800, strongMagnitude: 1, weakMagnitude: 1 }).catch(() => {}); } })));
      box.append(el);
      return { el, bt, st, tx, id: p.id };
    };
    const stick = (c, a, b) => {
      const x = c.getContext('2d');
      x.clearRect(0, 0, 150, 150); x.strokeStyle = '#94a3b8'; x.beginPath(); x.arc(75, 75, 65, 0, 7); x.moveTo(10, 75); x.lineTo(140, 75); x.moveTo(75, 10); x.lineTo(75, 140); x.stroke();
      x.fillStyle = '#2c56c9'; x.beginPath(); x.arc(75 + a * 65, 75 + b * 65, 9, 0, 7); x.fill();
    };
    (function f() {
      const list = [...(navigator.getGamepads ? navigator.getGamepads() : [])].filter(Boolean);
      wait.style.display = list.length ? 'none' : '';
      Object.keys(ui).forEach((k) => { if (!list.some((p) => p.index === +k && p.id === ui[k].id)) { ui[k].el.remove(); delete ui[k]; } });
      list.forEach((p) => {
        const u = ui[p.index] || (ui[p.index] = build(p));
        p.buttons.forEach((b, i) => { if (u.bt[i]) { u.bt[i].style.background = b.value > 0.02 ? 'rgba(44,86,201,' + (0.25 + b.value * 0.75) + ')' : ''; u.bt[i].style.color = b.value > 0.5 ? '#fff' : ''; } });
        u.st.forEach((c, i) => stick(c, p.axes[i * 2], p.axes[i * 2 + 1]));
        u.tx.textContent = u.st.map((_, i) => 'Stick ' + (i + 1) + ': ' + (Math.hypot(p.axes[i * 2], p.axes[i * 2 + 1]) * 100).toFixed(1) + '% off centre').join('   ');
      });
      raf = requestAnimationFrame(f);
    })();
    root.append(wait, box, h('p', { class: 'hint mt-3', text: 'Checking for stick drift: let go of both sticks. A few percent off centre is normal; if the dot keeps moving or stays over 10%, the stick drifts.' }));
    return () => cancelAnimationFrame(raf);
  },

  'touch-screen-test': (root) => {
    const g = h('div', { class: 'mt-3 rounded-xl', style: { height: '420px', background: '#0b1220', display: 'grid', touchAction: 'none', userSelect: 'none', overflow: 'hidden' } }), a = stat('Screen covered'), b = stat('Fingers now', '0'), c = stat('Most fingers at once', '0'), P = new Set();
    let hit = 0, cells = [], W = 0, H = 0, max = 0;
    const build = () => {
      const r = g.getBoundingClientRect();
      W = Math.max(6, Math.round(r.width / 36)); H = Math.max(6, Math.round(r.height / 36));
      g.style.gridTemplate = 'repeat(' + H + ',1fr) / repeat(' + W + ',1fr)';
      cells = Array.from({ length: W * H }, () => h('i', { style: { border: '1px solid #1e293b' } })); g.replaceChildren(...cells);
      hit = 0; max = 0; P.clear(); a.set('0%'); b.set('0'); c.set('0');
    };
    const mark = (e) => {
      const r = g.getBoundingClientRect(), x = Math.floor((e.clientX - r.left) / r.width * W), y = Math.floor((e.clientY - r.top) / r.height * H), q = x >= 0 && x < W && y >= 0 && cells[y * W + x];
      if (q && !q.dataset.on) { q.dataset.on = '1'; q.style.background = '#22c55e'; hit++; a.set(Math.floor(hit / cells.length * 100) + '%'); }
    };
    g.addEventListener('pointerdown', (e) => { e.preventDefault(); P.add(e.pointerId); max = Math.max(max, P.size); b.set(P.size); c.set(max); mark(e); });
    g.addEventListener('pointermove', (e) => { if (P.has(e.pointerId)) { const l = e.getCoalescedEvents ? e.getCoalescedEvents() : []; (l.length ? l : [e]).forEach(mark); } });
    const up = (e) => { if (P.delete(e.pointerId)) b.set(P.size); }, ch = () => setTimeout(build, 150);
    window.addEventListener('pointerup', up); window.addEventListener('pointercancel', up); document.addEventListener('fullscreenchange', ch);
    root.append(buttons(btn('Full screen', { onclick: () => full(g) }), ghost('Reset', { onclick: build })), g, stats(3, a, b, c), h('p', { class: 'hint mt-3', text: 'Rub your finger over the whole area. Squares that stay dark do not feel your touch.' }));
    setTimeout(build, 30);
    return () => { window.removeEventListener('pointerup', up); window.removeEventListener('pointercancel', up); document.removeEventListener('fullscreenchange', ch); };
  },

  'mouse-tester': (root) => {
    const s = h('div', { class: 'mt-3 grid place-items-center rounded-xl border-2 border-dashed text-center', style: { minHeight: '220px' } }, h('p', { class: 'p-6', text: 'Click, scroll and move the mouse here' })), N = ['Left', 'Middle', 'Right', 'Back', 'Forward'], tile = N.map((n) => ({ e: stat(n + ' button', '0'), n: 0, t: -1e4 }));
    const wh = stat('Wheel'), dc = stat('Fastest double click'), rate = stat('Mouse reports per second'), warn = h('div', { class: 'mt-3' });
    let up = 0, dn = 0, best = 1e9, mv = [], bad = 0;
    ['contextmenu', 'auxclick'].forEach((n) => s.addEventListener(n, (e) => e.preventDefault()));
    s.addEventListener('mousedown', (e) => {
      e.preventDefault();
      const t = tile[e.button]; if (!t) return;
      const q = performance.now(), gap = q - t.t; t.t = q; t.e.set(++t.n); t.e.style.outline = '3px solid #2c56c9';
      if (e.button === 0 && gap < 1000) { best = Math.min(best, gap); dc.set(Math.round(best) + ' ms'); }
      if (gap < 60) warn.replaceChildren(alertBox('error', N[e.button] + ' button registered two clicks only ' + Math.round(gap) + ' ms apart (' + ++bad + ' so far). If you clicked once, the switch is worn out.'));
    });
    const off = (e) => { if (tile[e.button]) tile[e.button].e.style.outline = ''; if (e.button > 2 && s.contains(e.target)) e.preventDefault(); };
    window.addEventListener('mouseup', off);
    s.addEventListener('wheel', (e) => { e.preventDefault(); if (e.deltaY < 0) up++; else dn++; wh.set('↑ ' + up + '  ↓ ' + dn); }, { passive: false });
    s.addEventListener('pointermove', (e) => { const n = (e.getCoalescedEvents ? e.getCoalescedEvents().length : 1) || 1, t = performance.now(); mv.push([t, n]); mv = mv.filter((x) => t - x[0] < 1000); if (mv.length > 20) rate.set('~' + Math.round(mv.reduce((q, x) => q + x[1], 0) / Math.max(0.2, (t - mv[0][0]) / 1000))); });
    root.append(s, warn, h('div', { class: 'mt-3 grid gap-3 sm:grid-cols-3 lg:grid-cols-4' }, tile.map((t) => t.e), wh, dc, rate));
    return () => window.removeEventListener('mouseup', off);
  },

  'tone-generator': (root) => {
    let ac = null, o = null, g = null;
    const NOTE = ['C', 'C#', 'D', 'D#', 'E', 'F', 'F#', 'G', 'G#', 'A', 'A#', 'B'], f = range(Math.round(Math.log2(22) * 1000), 0, 9966), fi = h('input', { type: 'number', class: 'field', value: 440, min: 1, max: 22000 }), w = select({}, [['sine', 'Sine (pure)'], ['square', 'Square'], ['triangle', 'Triangle'], ['sawtooth', 'Sawtooth']]), v = range(15, 1, 100), note = h('p', { class: 'hint mt-2 text-center' });
    const set = () => {
      const hz = Math.min(22000, Math.max(1, +fi.value || 440)), m = Math.round(12 * Math.log2(hz / 440)) + 69;
      if (o) { o.frequency.setTargetAtTime(hz, ac.currentTime, 0.015); o.type = w.value; g.gain.setTargetAtTime((v.value / 100) ** 2 * 0.7, ac.currentTime, 0.02); }
      note.textContent = 'Nearest note: ' + NOTE[((m % 12) + 12) % 12] + (Math.floor(m / 12) - 1);
    };
    const b = btn('▶ Play', { onclick: () => (o ? stop() : play()) });
    function play() { ac = ac || audio(); ac.resume(); o = ac.createOscillator(); g = ac.createGain(); g.gain.value = 0; o.connect(g).connect(ac.destination); set(); o.start(); b.textContent = '■ Stop'; }
    function stop() { if (!o) return; const x = o; o = null; g.gain.setTargetAtTime(0, ac.currentTime, 0.02); setTimeout(() => x.stop(), 150); b.textContent = '▶ Play'; }
    f.addEventListener('input', () => { fi.value = Math.round(20 * 2 ** (f.value / 1000)); set(); });
    fi.addEventListener('input', () => { f.value = Math.log2(Math.max(20, +fi.value || 20) / 20) * 1000; set(); });
    [w, v].forEach((x) => x.addEventListener('input', set));
    root.append(cols(lab('Frequency (Hz)', fi), lab('Sound', w), lab('Volume', v)), h('div', { class: 'mt-4' }, lab('Slide from 20 Hz to 20,000 Hz', f)), note,
      buttons([50, 100, 432, 440, 528, 1000, 8000, 12000, 15000, 17000].map((x) => h('button', { type: 'button', class: 'chip', text: x + ' Hz', onclick: () => { fi.value = x; fi.dispatchEvent(new Event('input')); } }))), h('div', { class: 'mt-4' }, b),
      h('p', { class: 'hint mt-3', text: 'Start with a low volume, above all with headphones. Very high sounds you cannot hear can still be loud.' }));
    set();
    return () => { stop(); if (ac) setTimeout(() => ac.close(), 200); };
  },
};
