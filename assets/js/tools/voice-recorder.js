/** Record the microphone, listen back, download. */
import { h, alertBox } from '../core/dom.js';
import { recorderUi } from './shared/recorder.js';

export function mount(root) {
  if (!navigator.mediaDevices || !window.MediaRecorder) { root.append(alertBox('error', 'This browser cannot record sound. Try a recent version of Chrome, Edge, Firefox or Safari.')); return null; }
  const fill = h('span', { class: 'meter-fill' });
  return recorderUi(root, {
    kind: 'audio', name: 'voice', types: ['audio/mp4', 'audio/webm;codecs=opus', 'audio/webm', 'audio/ogg'],
    meter: h('div', { class: 'meter mx-auto mt-4 max-w-sm', 'aria-hidden': 'true' }, fill),
    async start() {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      const ac = new (window.AudioContext || window.webkitAudioContext)();
      const an = ac.createAnalyser(); an.fftSize = 512;
      ac.createMediaStreamSource(stream).connect(an);
      const buf = new Uint8Array(an.fftSize);
      let raf = 0;
      (function draw() {
        an.getByteTimeDomainData(buf);
        let peak = 0; for (const x of buf) peak = Math.max(peak, Math.abs(x - 128));
        fill.style.width = Math.min(100, peak * 1.2) + '%';
        raf = requestAnimationFrame(draw);
      })();
      return { stream, stop() { cancelAnimationFrame(raf); fill.style.width = '0'; stream.getTracks().forEach((t) => t.stop()); ac.close(); } };
    },
  });
}
