/** Record a tab, window or the whole screen, with optional microphone. */
import { checkbox, alertBox } from '../core/dom.js';
import { recorderUi } from './shared/recorder.js';

export function mount(root) {
  if (!navigator.mediaDevices || !navigator.mediaDevices.getDisplayMedia || !window.MediaRecorder) {
    root.append(alertBox('info', 'Phones and tablets do not let websites record the screen. Open this page on a computer, or use the screen recorder built into your phone.'));
    return null;
  }
  const mic = checkbox('sr-mic', 'Record my microphone too', false);
  return recorderUi(root, {
    kind: 'video', name: 'screen', controls: mic,
    types: ['video/mp4;codecs=avc1.42E01E,mp4a.40.2', 'video/webm;codecs=vp9,opus', 'video/webm;codecs=vp8,opus', 'video/webm', 'video/mp4'],
    async start() {
      const screen = await navigator.mediaDevices.getDisplayMedia({ video: { frameRate: 30 }, audio: true });
      let voice = null, ac = null;
      const stop = () => { [screen, voice].forEach((s) => s && s.getTracks().forEach((t) => t.stop())); if (ac) ac.close(); };
      try {
        if (mic.input.checked) voice = await navigator.mediaDevices.getUserMedia({ audio: true });
      } catch (e) { stop(); throw e; }
      let audio = screen.getAudioTracks();
      if (voice) { // mix computer sound and voice into one track
        ac = new AudioContext();
        const out = ac.createMediaStreamDestination();
        [screen, voice].forEach((s) => { if (s.getAudioTracks().length) ac.createMediaStreamSource(new MediaStream(s.getAudioTracks())).connect(out); });
        audio = out.stream.getAudioTracks();
      }
      // "Stop sharing" in the browser bar ends every track, which ends the recording
      const stream = new MediaStream([...screen.getVideoTracks(), ...audio]);
      screen.getVideoTracks()[0].addEventListener('ended', () => stream.getTracks().forEach((t) => t.stop()));
      return { stream, stop };
    },
  });
}
