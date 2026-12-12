/**
 * assets/js/chrome.js - shared page chrome for every page (tools, hubs, blog).
 * Plain script, no modules, so it also runs on article.php.
 *   - "All tools" mega menu / mobile menu
 *   - instant tool search in the header (window.__TOOLS__)
 *   - "/" focuses search, Escape closes things
 *   - dark mode toggle (initial theme is set in partials/head-common.php)
 *   - recently used tools (localStorage, shown on the homepage)
 *   - copy link / share buttons on tool pages
 */
(function () {
  'use strict';
  var d = document;
  var TOOLS = window.__TOOLS__ || [];
  var RECENT_KEY = 'wus-recent';

  function $(sel, root) { return (root || d).querySelector(sel); }
  function $$(sel, root) { return Array.prototype.slice.call((root || d).querySelectorAll(sel)); }
  function esc(s) { return String(s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }

  /* ------------------------------------------------------------ mega menu */
  var mega = $('[data-mega]');
  var backdrop = $('[data-mega-backdrop]');
  var toggles = $$('[data-mega-toggle]');

  function setMega(open) {
    if (!mega) return;
    mega.classList.toggle('hidden', !open);
    if (backdrop) backdrop.classList.toggle('hidden', !open);
    toggles.forEach(function (t) { t.setAttribute('aria-expanded', open ? 'true' : 'false'); });
    var caret = $('[data-mega-caret]');
    if (caret) caret.style.transform = open ? 'rotate(180deg)' : '';
    d.documentElement.classList.toggle('mega-open', open);
  }
  toggles.forEach(function (t) {
    t.addEventListener('click', function () { setMega(mega.classList.contains('hidden')); });
  });
  if (backdrop) backdrop.addEventListener('click', function () { setMega(false); });

  /* ---------------------------------------------------------------- search */
  function score(tool, words) {
    var name = tool.n.toLowerCase();
    var hay = name + ' ' + tool.c.toLowerCase() + ' ' + tool.k;
    var total = 0;
    for (var i = 0; i < words.length; i++) {
      var w = words[i];
      if (hay.indexOf(w) === -1) return 0;
      total += name.indexOf(w) === 0 ? 5 : name.indexOf(w) !== -1 ? 3 : 1;
    }
    return total;
  }

  function search(q) {
    var words = q.toLowerCase().trim().split(/\s+/).filter(Boolean);
    if (!words.length) return [];
    return TOOLS.map(function (t) { return { t: t, s: score(t, words) }; })
      .filter(function (x) { return x.s > 0; })
      .sort(function (a, b) { return b.s - a.s; })
      .slice(0, 8).map(function (x) { return x.t; });
  }

  $$('[data-search]').forEach(function (box) {
    var input = $('[data-search-input]', box);
    var list = $('[data-search-results]', box);
    if (!input || !list) return;
    var active = -1;
    var hits = [];

    function paint() {
      if (!input.value.trim()) { list.classList.add('hidden'); return; }
      hits = search(input.value);
      if (!hits.length) {
        list.innerHTML = '<p class="search-empty">No tool found. <a href="/contact">Suggest it</a></p>';
      } else {
        list.innerHTML = hits.map(function (t, i) {
          return '<a role="option" href="/' + esc(t.s) + '" class="search-hit' + (i === active ? ' is-active' : '') + '">' +
            '<span class="search-hit-name">' + esc(t.n) + '</span><span class="search-hit-cat">' + esc(t.c) + '</span></a>';
        }).join('');
      }
      list.classList.remove('hidden');
    }

    input.addEventListener('input', function () { active = -1; paint(); });
    input.addEventListener('focus', paint);
    input.addEventListener('keydown', function (e) {
      if (e.key === 'ArrowDown' || e.key === 'ArrowUp') {
        e.preventDefault();
        if (!hits.length) return;
        active = (active + (e.key === 'ArrowDown' ? 1 : -1) + hits.length) % hits.length;
        paint();
      } else if (e.key === 'Enter') {
        var pick = hits[active >= 0 ? active : 0];
        if (pick) { e.preventDefault(); location.href = '/' + pick.s; }
      } else if (e.key === 'Escape') {
        input.value = ''; list.classList.add('hidden'); input.blur();
      }
    });
    d.addEventListener('click', function (e) { if (!box.contains(e.target)) list.classList.add('hidden'); });
  });

  d.addEventListener('keydown', function (e) {
    if (e.key === 'Escape') setMega(false);
    var tag = (d.activeElement && d.activeElement.tagName) || '';
    if (e.key === '/' && !/^(INPUT|TEXTAREA|SELECT)$/.test(tag) && !(d.activeElement && d.activeElement.isContentEditable)) {
      var visible = $$('[data-search-input]').filter(function (i) { return i.offsetParent !== null; })[0];
      if (visible) { e.preventDefault(); visible.focus(); }
    }
  });

  /* ----------------------------------------------------------------- theme */
  $$('[data-theme-toggle]').forEach(function (btn) {
    btn.addEventListener('click', function () {
      var dark = d.documentElement.classList.toggle('dark');
      try { localStorage.setItem('wus-theme', dark ? 'dark' : 'light'); } catch (e) {}
    });
  });

  /* ---------------------------------------------------------- recent tools */
  function readRecent() {
    try { return JSON.parse(localStorage.getItem(RECENT_KEY) || '[]') || []; } catch (e) { return []; }
  }
  var current = d.body.getAttribute('data-tool');
  if (current) {
    var list = readRecent().filter(function (s) { return s !== current; });
    list.unshift(current);
    try { localStorage.setItem(RECENT_KEY, JSON.stringify(list.slice(0, 6))); } catch (e) {}
  }
  var recentBox = $('[data-recent]');
  if (recentBox) {
    var bySlug = {};
    TOOLS.forEach(function (t) { bySlug[t.s] = t; });
    var recent = readRecent().filter(function (s) { return bySlug[s]; });
    if (recent.length) {
      $('[data-recent-list]', recentBox).innerHTML = recent.map(function (s) {
        return '<a class="chip" href="/' + esc(s) + '">' + esc(bySlug[s].n) + '</a>';
      }).join('');
      recentBox.classList.remove('hidden');
    }
  }

  /* ----------------------------------------------------------------- share */
  $$('[data-share-copy]').forEach(function (btn) {
    btn.addEventListener('click', function () {
      var url = location.origin + location.pathname;
      var done = function () { var old = btn.textContent; btn.textContent = 'Link copied'; setTimeout(function () { btn.textContent = old; }, 1600); };
      if (navigator.clipboard) navigator.clipboard.writeText(url).then(done, done); else done();
    });
  });
  $$('[data-share-native]').forEach(function (btn) {
    if (!navigator.share) { btn.remove(); return; }
    btn.addEventListener('click', function () {
      navigator.share({ title: d.title, url: location.origin + location.pathname }).catch(function () {});
    });
  });
})();
