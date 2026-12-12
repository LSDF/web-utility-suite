/**
 * assets/js/tools/mac-keyboard-shortcuts.js
 * Searchable macOS keyboard shortcuts with their Windows equivalents, and a
 * "type a Windows shortcut, get the Mac one" translator. Offline.
 */
import { h, copy } from '../core/dom.js';

// [group, action, mac, windows]
const S = [
  ['Everyday', 'Copy', '⌘ C', 'Ctrl+C'],
  ['Everyday', 'Paste', '⌘ V', 'Ctrl+V'],
  ['Everyday', 'Cut', '⌘ X', 'Ctrl+X'],
  ['Everyday', 'Paste without formatting', '⌥ ⇧ ⌘ V', 'Ctrl+Shift+V'],
  ['Everyday', 'Undo', '⌘ Z', 'Ctrl+Z'],
  ['Everyday', 'Redo', '⇧ ⌘ Z', 'Ctrl+Y'],
  ['Everyday', 'Select all', '⌘ A', 'Ctrl+A'],
  ['Everyday', 'Find', '⌘ F', 'Ctrl+F'],
  ['Everyday', 'Save', '⌘ S', 'Ctrl+S'],
  ['Everyday', 'Print', '⌘ P', 'Ctrl+P'],
  ['Everyday', 'Open a file', '⌘ O', 'Ctrl+O'],
  ['Everyday', 'New document or window', '⌘ N', 'Ctrl+N'],
  ['Everyday', 'Close window', '⌘ W', 'Ctrl+W'],
  ['Everyday', 'Quit the app', '⌘ Q', 'Alt+F4'],
  ['Everyday', 'Switch between open apps', '⌘ Tab', 'Alt+Tab'],
  ['Everyday', 'Switch between windows of the same app', '⌘ `', 'Ctrl+Tab'],
  ['Everyday', 'Hide the current app', '⌘ H', '(no exact match)'],
  ['Everyday', 'Minimise window', '⌘ M', 'Win+Down'],
  ['Everyday', 'App settings / preferences', '⌘ ,', 'Ctrl+,'],
  ['Everyday', 'Spotlight search (find apps and files)', '⌘ Space', 'Win+S'],
  ['Everyday', 'Emoji and symbols', '⌃ ⌘ Space', 'Win+.'],
  ['Everyday', 'Force quit a frozen app', '⌥ ⌘ Esc', 'Ctrl+Shift+Esc'],
  ['Everyday', 'Lock the screen', '⌃ ⌘ Q', 'Win+L'],
  ['Everyday', 'Show the desktop', 'F11 (or fn F11)', 'Win+D'],
  ['Everyday', 'Mission Control (all windows)', '⌃ ↑', 'Win+Tab'],
  ['Everyday', 'Open System Settings', '⌘ Space, type "settings"', 'Win+I'],

  ['Screenshots', 'Screenshot of the whole screen', '⇧ ⌘ 3', 'PrtScn'],
  ['Screenshots', 'Screenshot of a selected area', '⇧ ⌘ 4', 'Win+Shift+S'],
  ['Screenshots', 'Screenshot of one window', '⇧ ⌘ 4, then Space', 'Alt+PrtScn'],
  ['Screenshots', 'Screenshot and screen recording toolbar', '⇧ ⌘ 5', 'Win+Shift+R (Snipping Tool)'],
  ['Screenshots', 'Copy screenshot to clipboard instead of a file', 'add ⌃ (e.g. ⌃ ⇧ ⌘ 4)', 'Win+Shift+S'],

  ['Text editing', 'Delete the character to the right', 'fn ⌫', 'Delete'],
  ['Text editing', 'Delete the previous word', '⌥ ⌫', 'Ctrl+Backspace'],
  ['Text editing', 'Move to the start of the line', '⌘ ←', 'Home'],
  ['Text editing', 'Move to the end of the line', '⌘ →', 'End'],
  ['Text editing', 'Move to the top of the document', '⌘ ↑', 'Ctrl+Home'],
  ['Text editing', 'Move to the end of the document', '⌘ ↓', 'Ctrl+End'],
  ['Text editing', 'Move one word left / right', '⌥ ← / ⌥ →', 'Ctrl+Left / Ctrl+Right'],
  ['Text editing', 'Select to the start / end of the line', '⇧ ⌘ ← / ⇧ ⌘ →', 'Shift+Home / Shift+End'],
  ['Text editing', 'Page up / page down', 'fn ↑ / fn ↓', 'Page Up / Page Down'],
  ['Text editing', 'Bold / italic / underline', '⌘ B / ⌘ I / ⌘ U', 'Ctrl+B / Ctrl+I / Ctrl+U'],
  ['Text editing', 'Find next', '⌘ G', 'F3'],
  ['Text editing', 'Find and replace (many apps, e.g. Pages, VS Code)', '⌥ ⌘ F', 'Ctrl+H'],

  ['Finder (files)', 'Open a new Finder window', '⌘ N (in Finder)', 'Win+E'],
  ['Finder (files)', 'New folder', '⇧ ⌘ N', 'Ctrl+Shift+N'],
  ['Finder (files)', 'Rename the selected file', 'Return', 'F2'],
  ['Finder (files)', 'Open the selected file', '⌘ O or ⌘ ↓', 'Enter'],
  ['Finder (files)', 'Move to Trash (delete)', '⌘ ⌫', 'Delete'],
  ['Finder (files)', 'Delete immediately (skip Trash)', '⌥ ⌘ ⌫', 'Shift+Delete'],
  ['Finder (files)', 'Empty the Trash', '⇧ ⌘ ⌫', '(right-click Recycle Bin)'],
  ['Finder (files)', 'Quick Look preview', 'Space', 'Alt+P (preview pane)'],
  ['Finder (files)', 'Get Info / properties', '⌘ I', 'Alt+Enter'],
  ['Finder (files)', 'Duplicate a file', '⌘ D', 'Ctrl+C, Ctrl+V'],
  ['Finder (files)', 'Go to the parent folder', '⌘ ↑', 'Alt+Up'],
  ['Finder (files)', 'Show or hide hidden files', '⇧ ⌘ .', 'View > Hidden items'],
  ['Finder (files)', 'Go to a folder by typing its path', '⇧ ⌘ G', 'Ctrl+L'],
  ['Finder (files)', 'Cut and move a file (paste moves it)', '⌘ C, then ⌥ ⌘ V', 'Ctrl+X, Ctrl+V'],
  ['Finder (files)', 'Open the Downloads folder', '⌥ ⌘ L', '(Quick access > Downloads)'],

  ['Browser (Safari, Chrome)', 'New tab', '⌘ T', 'Ctrl+T'],
  ['Browser (Safari, Chrome)', 'Reopen the last closed tab', '⇧ ⌘ T', 'Ctrl+Shift+T'],
  ['Browser (Safari, Chrome)', 'Close tab', '⌘ W', 'Ctrl+W'],
  ['Browser (Safari, Chrome)', 'Go to the address bar', '⌘ L', 'Ctrl+L'],
  ['Browser (Safari, Chrome)', 'Reload the page', '⌘ R', 'F5'],
  ['Browser (Safari, Chrome)', 'Hard reload (skip the cache)', '⇧ ⌘ R', 'Ctrl+F5'],
  ['Browser (Safari, Chrome)', 'Next / previous tab', '⌃ Tab / ⌃ ⇧ Tab', 'Ctrl+Tab / Ctrl+Shift+Tab'],
  ['Browser (Safari, Chrome)', 'Zoom in / out / reset', '⌘ + / ⌘ - / ⌘ 0', 'Ctrl++ / Ctrl+- / Ctrl+0'],
  ['Browser (Safari, Chrome)', 'Private window', '⇧ ⌘ N', 'Ctrl+Shift+N'],
  ['Browser (Safari, Chrome)', 'Bookmark this page', '⌘ D', 'Ctrl+D'],
  ['Browser (Safari, Chrome)', 'Developer tools (Chrome)', '⌥ ⌘ I', 'F12'],
  ['Browser (Safari, Chrome)', 'Full screen', '⌃ ⌘ F', 'F11'],

  ['Power', 'Sleep', '⌥ ⌘ Power button', '(Start > Power > Sleep)'],
  ['Power', 'Log out', '⇧ ⌘ Q', 'Ctrl+Alt+Delete, then Sign out'],
  ['Power', 'Turn off the display', '⌃ ⇧ Power button', '(no default shortcut)'],
];

const KEYS = [['⌘', 'Command (cmd)'], ['⌥', 'Option (alt)'], ['⌃', 'Control (ctrl)'], ['⇧', 'Shift'], ['⌫', 'Delete (backspace)'], ['fn', 'Function / globe key'], ['Esc', 'Escape'], ['↑ ↓ ← →', 'Arrow keys']];

/** "ctrl+shift+esc" / "Ctrl + Shift + Esc" -> "ctrl+shift+esc" */
const norm = (s) => s.toLowerCase().replace(/\s*\+\s*/g, '+').replace(/control/g, 'ctrl').replace(/windows|win key|winkey/g, 'win').replace(/escape/g, 'esc').replace(/return/g, 'enter').replace(/\s+/g, ' ').trim();

export function mount(root) {
  const search = h('input', { class: 'field', type: 'search', placeholder: 'Search: screenshot, copy, rename, force quit...', id: 'ks-search', autocomplete: 'off' });
  const winIn = h('input', { class: 'field mono', type: 'text', placeholder: 'e.g. Ctrl+Shift+Esc', id: 'ks-win', autocomplete: 'off' });
  const winOut = h('div', { class: 'mt-3' });
  const tableBox = h('div', { class: 'mt-5' });

  function kbd(text) {
    const wrap = h('span', { class: 'inline-flex flex-wrap items-center gap-1' });
    text.split(/(\s+|\/|,)/).forEach((part) => {
      if (!part.trim()) { wrap.appendChild(document.createTextNode(' ')); return; }
      if (part === '/' || part === ',' || /^(then|or|add|in|e\.g\.|type|\(|\))/i.test(part) || /^["(]/.test(part)) wrap.appendChild(h('span', { class: 'text-xs text-slate-500', text: part }));
      else wrap.appendChild(h('kbd', { class: 'kbd', text: part }));
    });
    return wrap;
  }

  function render() {
    const q = search.value.trim().toLowerCase();
    const words = q.split(/\s+/).filter(Boolean);
    const rows = S.filter((r) => words.every((w) => (r[0] + ' ' + r[1] + ' ' + r[2] + ' ' + r[3]).toLowerCase().includes(w)));
    tableBox.textContent = '';
    if (!rows.length) { tableBox.append(h('p', { class: 'hint', text: 'No shortcut matches "' + search.value + '". Try a simpler word, like "tab" or "delete".' })); return; }
    const groups = [...new Set(rows.map((r) => r[0]))];
    groups.forEach((g) => {
      tableBox.append(
        h('h3', { class: 'mb-2 mt-5 text-sm font-semibold uppercase tracking-wide text-slate-500', text: g }),
        h('div', { class: 'overflow-x-auto' }, h('table', { class: 'table' },
          h('thead', {}, h('tr', {}, h('th', { text: 'What it does' }), h('th', { text: 'Mac' }), h('th', { text: 'Windows' }))),
          h('tbody', {}, rows.filter((r) => r[0] === g).map((r) => h('tr', {},
            h('td', { text: r[1] }),
            h('td', { class: 'whitespace-nowrap' }, kbd(r[2])),
            h('td', { class: 'whitespace-nowrap text-slate-500', text: r[3] })))))));
    });
  }

  function translate() {
    winOut.textContent = '';
    const v = norm(winIn.value);
    if (!v) return;
    const hits = S.filter((r) => r[3].split(' / ').some((w) => norm(w) === v));
    if (!hits.length) {
      const guess = v.split('+').map((k) => ({ ctrl: '⌘', alt: '⌥', shift: '⇧', win: '⌘' }[k] || k.toUpperCase())).join(' ');
      winOut.append(h('div', { class: 'alert alert-info', text: 'Not in the list. As a rule of thumb, Ctrl becomes ⌘ Command and Alt becomes ⌥ Option on a Mac, so try: ' + guess }));
      return;
    }
    hits.forEach((r) => winOut.append(h('div', { class: 'stat mb-2 flex flex-wrap items-center justify-between gap-3' },
      h('div', {}, h('p', { class: 'stat-label', text: r[1] }), h('div', { class: 'mt-1 text-lg' }, kbd(r[2]))),
      h('button', { type: 'button', class: 'btn btn-ghost btn-sm', text: 'Copy', onclick: () => copy(r[2]) }))));
  }

  search.addEventListener('input', render);
  winIn.addEventListener('input', translate);

  root.append(
    h('div', { class: 'grid gap-5 md:grid-cols-2' },
      h('div', {}, h('label', { class: 'label', for: 'ks-win', text: 'Windows shortcut you know' }), winIn, winOut),
      h('div', {}, h('span', { class: 'label', text: 'Mac key symbols' }),
        h('div', { class: 'grid grid-cols-2 gap-x-4 gap-y-1 text-sm' }, KEYS.map(([k, n]) => h('div', { class: 'flex items-center gap-2' }, h('kbd', { class: 'kbd', text: k }), h('span', { text: n })))))),
    h('div', { class: 'mt-6' }, h('label', { class: 'label', for: 'ks-search', text: 'Find a shortcut' }), search),
    tableBox);
  render();
  return () => {};
}
