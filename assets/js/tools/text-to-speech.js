/** Read text aloud with the voices already on the device. */
import { h, btn, ghost, select, alertBox } from '../core/dom.js';

export function mount(root) {
  const synth = window.speechSynthesis;
  if (!synth) { root.append(alertBox('error', 'This browser has no built-in voices. Try Chrome, Edge or Safari.')); return null; }
  let parts = [], at = 0, run = 0, playing = false;
  const text = h('textarea', { class: 'field', rows: 9, id: 'tts-text', placeholder: 'Paste or type the text you want to hear.' });
  const lang = select({ id: 'tts-lang' }, []), voice = select({ id: 'tts-voice' }, []);
  const rate = h('input', { type: 'range', min: 0.5, max: 2, step: 0.1, value: 1, class: 'field', id: 'tts-rate' });
  const pitch = h('input', { type: 'range', min: 0.5, max: 1.5, step: 0.1, value: 1, class: 'field', id: 'tts-pitch' });
  const status = h('p', { class: 'hint mt-3', role: 'status' });
  const now = h('p', { class: 'mt-2 text-base font-medium' });
  const play = btn('▶ Read aloud', { onclick: () => (playing ? pause() : speak()) });
  const lab = (t, n) => h('div', {}, h('label', { class: 'label', for: n.id, text: t }), n);
  const names = (() => { try { return new Intl.DisplayNames(['en'], { type: 'language' }); } catch (e) { return null; } })();
  const code = (v) => v.lang.replace('_', '-').split('-')[0];

  function fillVoices() {
    lang.value = lang.value || '';
    const pick = lang.value;
    voice.replaceChildren(...synth.getVoices().filter((v) => code(v) === pick).map((v) => h('option', { value: v.voiceURI, text: v.name + ' (' + v.lang + ')' })));
  }
  function fillLangs() {
    const all = [...new Set(synth.getVoices().map(code))];
    if (!all.length) { status.textContent = 'Looking for voices on this device...'; return; }
    status.textContent = '';
    const label = (c) => { try { return (names && names.of(c)) || c; } catch (e) { return c; } };
    const keep = lang.value || (all.includes('en') ? 'en' : all[0]);
    lang.replaceChildren(...all.sort((a, b) => label(a).localeCompare(label(b))).map((c) => h('option', { value: c, text: label(c) })));
    lang.value = keep; fillVoices();
  }
  /** Browsers cut off long speech, so read a sentence or two at a time. */
  function split(t) {
    const out = [];
    (t.match(/[^.!?؟。\n]+[.!?؟。]*\s*/g) || [t]).forEach((s) => { while (s.length > 220) { let c = s.lastIndexOf(' ', 220); if (c < 80) c = 220; out.push(s.slice(0, c)); s = s.slice(c); } if (s.trim()) out.push(s); });
    return out;
  }
  function next(id) {
    if (id !== run) return;
    if (at >= parts.length) { stop(); status.textContent = 'Finished.'; return; }
    const u = new SpeechSynthesisUtterance(parts[at]);
    const v = synth.getVoices().find((x) => x.voiceURI === voice.value);
    if (v) { u.voice = v; u.lang = v.lang; }
    u.rate = +rate.value; u.pitch = +pitch.value;
    u.onend = () => { if (id === run) { at++; next(id); } };
    u.onerror = (e) => { if (id === run && !/interrupted|canceled/.test(e.error)) { stop(); status.textContent = 'This voice could not read the text. Try another voice.'; } };
    now.textContent = parts[at].trim();
    status.textContent = 'Part ' + (at + 1) + ' of ' + parts.length;
    synth.speak(u);
  }
  function speak() {
    if (!text.value.trim()) { status.textContent = 'Type or paste some text first.'; return; }
    if (at === 0) parts = split(text.value);
    playing = true; play.textContent = '❚❚ Pause'; run++; synth.cancel(); next(run);
  }
  function pause() { run++; synth.cancel(); playing = false; play.textContent = '▶ Continue'; }
  function stop() { run++; synth.cancel(); playing = false; at = 0; now.textContent = ''; status.textContent = ''; play.textContent = '▶ Read aloud'; }
  lang.addEventListener('change', fillVoices);
  [lang, voice, rate, pitch].forEach((n) => n.addEventListener('change', () => { if (playing) speak(); }));
  text.addEventListener('input', () => { if (at || playing) stop(); });
  synth.addEventListener && synth.addEventListener('voiceschanged', fillLangs);
  root.append(lab('Text', text), h('div', { class: 'mt-4 grid gap-4 sm:grid-cols-2' }, lab('Language', lang), lab('Voice', voice), lab('Speed', rate), lab('Pitch', pitch)),
    h('div', { class: 'mt-4 flex flex-wrap gap-2' }, play, ghost('Stop', { onclick: stop })), status, now);
  fillLangs();
  return () => { run++; synth.cancel(); };
}
