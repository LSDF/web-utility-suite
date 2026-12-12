/**
 * assets/js/tools/whatsapp-deleted-messages.js
 * Find deleted messages in WhatsApp chat exports (.txt or .zip, Android or
 * iPhone). Lists every "This message was deleted" with who, when and the
 * message before it. Given an OLDER export too, it matches each deleted
 * message to its original text, if the older export still had it.
 * Runs in the browser: chats are never uploaded.
 */
import { h, btn, ghost, download, alertBox, toast, copy } from '../core/dom.js';
import { seg } from './shared/pdf-common.js';

const INVIS = /[‎‏‪-‮⁦-⁩﻿]/g;
const DELETED = [
  /^this message was deleted\.?$/i, /^you deleted this message\.?$/i, /^this message was deleted by (an )?admin/i,
  /^تم حذف هذه الرسالة/, /^لقد حذفت هذه الرسالة/, /^حذفت هذه الرسالة/,
  /^se eliminó este mensaje/i, /^eliminaste este mensaje/i, /^ce message a été supprimé/i, /^vous avez supprimé ce message/i,
  /^diese nachricht wurde gelöscht/i, /^du hast diese nachricht gelöscht/i, /^(essa|esta) mensagem foi apagada/i, /^você apagou esta mensagem/i,
  /^bu mesaj silindi/i, /^bu mesajı sildiniz/i, /^यह मैसेज हटा दिया गया/, /^आपने यह मैसेज हटा दिया/,
];
const YOU = /^you deleted|^لقد حذفت|^eliminaste|^vous avez|^du hast|^você apagou|^bu mesajı sildiniz|^आपने/i;
const ANDROID = /^(\d{1,4}[./-]\d{1,2}[./-]\d{1,4}),?\s+(\d{1,2}[:.]\d{2}(?:[:.]\d{2})?(?:\s?[APap]\.?\s?[Mm]\.?)?)\s+[-–]\s+([\s\S]*)$/;
const IOS = /^\[(\d{1,4}[./-]\d{1,2}[./-]\d{1,4}),?\s+(\d{1,2}[:.]\d{2}(?:[:.]\d{2})?(?:\s?[APap]\.?\s?[Mm]\.?)?)\]\s+([\s\S]*)$/;

/** Parse an exported chat into [{date, time, sender, text, deleted, you}]. */
export function parseChat(raw) {
  const lines = raw.replace(/\r\n?/g, '\n').replace(/[  ]/g, ' ').split('\n');
  const msgs = [];
  for (const line0 of lines) {
    const line = line0.replace(INVIS, '');
    const m = line.match(IOS) || line.match(ANDROID);
    if (m) {
      const rest = m[3];
      const c = rest.indexOf(': ');
      // System lines ("Messages are end-to-end encrypted", "X added Y") have no "Name: "
      const sender = c > 0 && c < 60 ? rest.slice(0, c) : '';
      const text = sender ? rest.slice(c + 2) : rest;
      msgs.push({ date: m[1], time: m[2].replace(/\s+/g, ' ').toUpperCase(), sender, text, system: !sender });
    } else if (msgs.length) {
      msgs[msgs.length - 1].text += '\n' + line;
    }
  }
  msgs.forEach((x) => {
    x.text = x.text.replace(/\s+$/, '');
    const t = x.text.trim().replace(/^<|>$/g, '').trim();
    x.deleted = !x.system && DELETED.some((re) => re.test(t));
    x.you = x.deleted && YOU.test(t);
  });
  return msgs;
}

/** For each deleted message in `now`, find the same message (same date, time, sender) in `old`. */
export function recover(now, old) {
  const pool = new Map();
  old.forEach((m) => { if (m.system || m.deleted) return; const k = m.date + '|' + m.time + '|' + m.sender; if (!pool.has(k)) pool.set(k, []); pool.get(k).push(m.text); });
  // Messages that still exist in the new export use up their slot first, so the right one is matched
  now.forEach((m) => { if (m.deleted || m.system) return; const k = m.date + '|' + m.time + '|' + m.sender; const a = pool.get(k); if (a) { const i = a.indexOf(m.text); if (i >= 0) a.splice(i, 1); } });
  now.forEach((m) => { if (!m.deleted) return; const a = pool.get(m.date + '|' + m.time + '|' + m.sender); if (a && a.length) m.original = a.shift(); });
}

async function readChat(file) {
  if (/\.zip$/i.test(file.name) || file.type === 'application/zip') {
    const { readArchive } = await import('./shared/archive-tool.js');
    const entries = await readArchive(file, null, () => {});
    const txt = entries.filter((e) => /\.txt$/i.test(e.path) && !/__MACOSX/.test(e.path)).sort((a, b) => b.file.size - a.file.size)[0];
    if (!txt) throw new Error('There is no chat text file in this ZIP. Export the chat again from WhatsApp.');
    return txt.file.text();
  }
  return file.text();
}

export function mount(root) {
  const state = { now: null, old: null, nowName: '', oldName: '', filter: '', who: 'all' };
  const out = h('div', { class: 'mt-5' });
  const status = h('div', { class: 'mt-3' });

  function zone(id, title, hint, key) {
    const input = h('input', { type: 'file', id, class: 'sr-only', accept: '.txt,.zip,text/plain,application/zip' });
    const label = h('p', { class: 'text-base font-semibold text-slate-900 dark:text-white', text: title });
    const z = h('label', { class: 'dropzone block cursor-pointer', for: id }, label, h('p', { class: 'hint mt-1', text: hint }), input);
    const load = async (f) => {
      if (!f) return;
      if (f.size > 300 * 1024 * 1024) { toast('That file is too big (300 MB max). Export the chat "Without media".', 'error'); return; }
      status.textContent = ''; status.append(alertBox('info', 'Reading ' + f.name + '…'));
      try {
        const msgs = parseChat(await readChat(f));
        status.textContent = '';
        if (!msgs.length) { status.append(alertBox('error', f.name + ' does not look like a WhatsApp chat export. In WhatsApp, open the chat, tap ⋮ or the name > Export chat, and use that file.')); return; }
        state[key] = msgs; state[key + 'Name'] = f.name;
        label.textContent = '✓ ' + f.name + ' · ' + msgs.filter((m) => !m.system).length.toLocaleString() + ' messages';
        z.classList.add('is-done');
        render();
      } catch (e) { status.textContent = ''; status.append(alertBox('error', (e && e.message) || 'Could not read this file.')); }
    };
    input.addEventListener('change', () => { load(input.files[0]); input.value = ''; });
    ['dragenter', 'dragover'].forEach((ev) => z.addEventListener(ev, (e) => { e.preventDefault(); z.classList.add('is-dragging'); }));
    ['dragleave', 'drop'].forEach((ev) => z.addEventListener(ev, (e) => { e.preventDefault(); z.classList.remove('is-dragging'); }));
    z.addEventListener('drop', (e) => load(e.dataTransfer && e.dataTransfer.files[0]));
    return z;
  }

  function render() {
    out.textContent = '';
    if (!state.now) return;
    const now = state.now.map((m) => Object.assign({}, m));
    if (state.old) recover(now, state.old);
    const del = now.filter((m) => m.deleted);
    const real = now.filter((m) => !m.system);
    const recovered = del.filter((m) => m.original).length;
    const bySender = {};
    del.forEach((m) => { bySender[m.sender] = (bySender[m.sender] || 0) + 1; });
    const stat = (label, value, accent) => h('div', { class: 'stat' }, h('p', { class: 'stat-label', text: label }), h('p', { class: 'stat-value' + (accent ? ' is-accent' : ''), text: value }));
    out.append(h('div', { class: 'grid gap-3 sm:grid-cols-3' },
      stat('Messages in chat', real.length.toLocaleString()),
      stat('Deleted messages', del.length.toLocaleString(), true),
      stat(state.old ? 'Original text found' : 'Original text found', state.old ? recovered + ' of ' + del.length : 'Add an older export')));

    if (!del.length) {
      out.append(h('div', { class: 'mt-4' }, alertBox('success', 'No deleted messages in this export. Nobody used "Delete for everyone" in the period it covers.')));
      return;
    }
    const senders = Object.keys(bySender).sort((a, b) => bySender[b] - bySender[a]);
    const whoSeg = seg([['all', 'Everyone (' + del.length + ')']].concat(senders.map((s) => [s, s + ' (' + bySender[s] + ')'])), state.who, (v) => { state.who = v; draw(); });
    const search = h('input', { class: 'field', type: 'search', placeholder: 'Search the messages around deletions', 'aria-label': 'Search', value: state.filter });
    search.addEventListener('input', () => { state.filter = search.value.toLowerCase(); draw(); });
    const list = h('div', { class: 'wa-list mt-3' });
    out.append(h('div', { class: 'mt-5' }, h('span', { class: 'label', text: 'Who deleted' }), whoSeg), h('div', { class: 'mt-3' }, search), list,
      h('div', { class: 'mt-4 flex flex-wrap gap-2' },
        btn('Download report (.txt)', { onclick: () => download('whatsapp-deleted-messages.txt', report(now, del), 'text/plain;charset=utf-8') }),
        ghost('Copy report', { onclick: () => copy(report(now, del)) })));

    function draw() {
      list.textContent = '';
      let shown = 0;
      now.forEach((m, i) => {
        if (!m.deleted || (state.who !== 'all' && m.sender !== state.who)) return;
        const before = now.slice(Math.max(0, i - 2), i).filter((x) => !x.system);
        const after = now.slice(i + 1, i + 2).filter((x) => !x.system);
        const hay = (before.concat(after).map((x) => x.text).join(' ') + ' ' + (m.original || '') + ' ' + m.sender).toLowerCase();
        if (state.filter && !hay.includes(state.filter)) return;
        if (++shown > 500) return;
        const line = (x, cls) => h('div', { class: 'wa-msg ' + (cls || '') }, h('span', { class: 'wa-meta', text: x.date + ' ' + x.time + ' · ' + x.sender }), h('span', { class: 'wa-text', text: x.text.length > 300 ? x.text.slice(0, 300) + '…' : x.text }));
        const card = h('div', { class: 'wa-card' }, before.map((x) => line(x, 'is-context')),
          h('div', { class: 'wa-msg is-deleted' },
            h('span', { class: 'wa-meta', text: m.date + ' ' + m.time + ' · ' + m.sender + (m.you ? ' (you)' : '') }),
            h('span', { class: 'wa-text', text: '🚫 ' + m.text.trim() }),
            m.original ? h('span', { class: 'wa-original' }, h('strong', { text: 'Original message: ' }), m.original) : null),
          after.map((x) => line(x, 'is-context')));
        list.append(card);
      });
      if (!shown) list.append(h('p', { class: 'hint', text: 'Nothing matches that search.' }));
      if (shown > 500) list.append(h('p', { class: 'hint', text: 'Showing the first 500. The downloaded report has all of them.' }));
    }
    draw();
    if (!state.old) out.append(h('div', { class: 'mt-4' }, alertBox('info', 'Want to see what the deleted messages said? Add an older export of the same chat, made before they were deleted (for example one you saved earlier, or from a second phone). Matching messages appear here as "Original message".')));
  }

  function report(now, del) {
    const lines = ['WhatsApp deleted messages report', 'Chat file: ' + state.nowName + (state.oldName ? ' (compared with ' + state.oldName + ')' : ''), 'Deleted messages: ' + del.length, ''];
    del.forEach((m) => { lines.push(m.date + ' ' + m.time + ' - ' + m.sender + ': ' + m.text.trim()); if (m.original) lines.push('    Original: ' + m.original.replace(/\n/g, '\n    ')); });
    return lines.join('\n');
  }

  root.append(
    h('div', { class: 'grid gap-4 md:grid-cols-2' },
      zone('wa-now', 'Drop your WhatsApp chat export', 'The .txt or .zip from Export chat. Shows every deleted message.', 'now'),
      zone('wa-old', 'Optional: an older export of the same chat', 'Made before the messages were deleted. Reveals what they said.', 'old')),
    status, out,
    h('details', { class: 'faq-item mt-6' }, h('summary', { text: 'How do I export a WhatsApp chat?' }),
      h('div', { class: 'mt-2 text-sm leading-relaxed' },
        h('p', { text: 'Android: open the chat > ⋮ > More > Export chat > Without media, then save or share the file to yourself.' }),
        h('p', { class: 'mt-1', text: 'iPhone: open the chat > tap the contact or group name > Export Chat > Without Media > Save to Files.' }))),
    h('p', { class: 'hint mt-3', text: 'Your chats are read inside your browser and never uploaded. Only use this on chats you are part of.' }));
  return () => {};
}
