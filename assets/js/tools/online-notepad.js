/**
 * assets/js/tools/online-notepad.js
 * A plain-text notepad that saves itself in this browser (localStorage):
 * several notes, word count, find, download as .txt, open .txt files.
 * Notes never leave the device.
 */
import { h, ghost, copy, download, toast } from '../core/dom.js';

const KEY = 'wus-notes';
const read = () => { try { const v = JSON.parse(localStorage.getItem(KEY) || 'null'); return Array.isArray(v) && v.length ? v : null; } catch (e) { return null; } };
const write = (notes) => { try { localStorage.setItem(KEY, JSON.stringify(notes)); return true; } catch (e) { return false; } };
const title = (n) => (n.text.split('\n').find((l) => l.trim()) || 'Untitled note').trim().slice(0, 40);

export function mount(root) {
  let notes = read() || [{ id: Date.now(), text: '', updated: Date.now() }];
  let current = notes[0].id;
  const area = h('textarea', { class: 'field notepad', id: 'note-text', spellcheck: 'true', placeholder: 'Start typing. Your note saves itself in this browser as you type.' });
  const list = h('div', { class: 'flex flex-wrap gap-2' });
  const stats = h('p', { class: 'hint' });
  const saved = h('span', { class: 'hint', 'aria-live': 'polite' });
  const fontSel = h('select', { class: 'field', 'aria-label': 'Font', style: { width: 'auto' } }, h('option', { value: 'sans', text: 'Sans' }), h('option', { value: 'mono', text: 'Monospace' }), h('option', { value: 'serif', text: 'Serif' }));
  const fileIn = h('input', { type: 'file', accept: '.txt,.md,.csv,.log,.json,text/*', class: 'sr-only', id: 'note-open' });

  const cur = () => notes.find((n) => n.id === current) || notes[0];
  function drawList() {
    list.textContent = '';
    notes.forEach((n) => list.append(h('button', { type: 'button', class: 'chip', 'aria-pressed': String(n.id === current), text: title(n), onclick: () => { current = n.id; load(); } })));
    list.append(h('button', { type: 'button', class: 'chip', text: '+ New note', onclick: () => { const n = { id: Date.now(), text: '', updated: Date.now() }; notes.unshift(n); current = n.id; persist(); load(); area.focus(); } }));
  }
  function load() { area.value = cur().text; count(); drawList(); }
  function count() {
    const t = area.value;
    const words = t.trim() ? t.trim().split(/\s+/).length : 0;
    stats.textContent = words.toLocaleString() + ' words · ' + t.length.toLocaleString() + ' characters · ' + (t ? t.split('\n').length : 0) + ' lines';
  }
  let timer = null;
  function persist() {
    if (!write(notes)) { saved.textContent = 'Could not save: this browser blocks storage (private mode?). Download your note to keep it.'; return; }
    saved.textContent = 'Saved in this browser · ' + new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
  }
  area.addEventListener('input', () => {
    const n = cur(); n.text = area.value; n.updated = Date.now();
    count();
    clearTimeout(timer); timer = setTimeout(() => { persist(); drawList(); }, 400);
  });
  area.addEventListener('keydown', (e) => { // Tab inserts a tab instead of leaving the box
    if (e.key === 'Tab' && !e.shiftKey) { e.preventDefault(); const s = area.selectionStart; area.setRangeText('\t', s, area.selectionEnd, 'end'); area.dispatchEvent(new Event('input')); }
  });
  fontSel.addEventListener('change', () => { area.dataset.font = fontSel.value; });
  fileIn.addEventListener('change', async () => {
    const f = fileIn.files[0]; fileIn.value = ''; if (!f) return;
    if (f.size > 5 * 1024 * 1024) { toast('That file is too big for the notepad (5 MB max)', 'error'); return; }
    const n = { id: Date.now(), text: await f.text(), updated: Date.now() };
    notes.unshift(n); current = n.id; persist(); load();
  });

  root.append(
    list,
    h('div', { class: 'mt-3' }, area),
    h('div', { class: 'mt-2 flex flex-wrap items-center justify-between gap-2' }, stats, saved),
    h('div', { class: 'mt-3 flex flex-wrap items-center gap-2' },
      ghost('Copy all', { onclick: () => copy(area.value) }),
      ghost('Download .txt', { onclick: () => download(title(cur()).replace(/[\\/:*?"<>|]+/g, '-') + '.txt', area.value, 'text/plain;charset=utf-8') }),
      h('label', { class: 'btn btn-ghost cursor-pointer', for: 'note-open', text: 'Open a .txt file' }), fileIn,
      fontSel,
      ghost('Delete this note', { onclick: () => {
        if (area.value.trim() && !window.confirm('Delete this note? This cannot be undone.')) return;
        notes = notes.filter((n) => n.id !== current);
        if (!notes.length) notes = [{ id: Date.now(), text: '', updated: Date.now() }];
        current = notes[0].id; persist(); load();
      } })),
    h('p', { class: 'hint mt-3', text: 'Notes are kept only in this browser on this device. They are not sent anywhere, and clearing your browser data deletes them, so download anything important.' }));
  load();
  if (read()) saved.textContent = 'Your notes from last time are back.';
  return () => { clearTimeout(timer); persist(); };
}
