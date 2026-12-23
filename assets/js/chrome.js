/**
 * assets/js/chrome.js - shared page chrome for every page (tools, hubs, blog).
 * Plain script, no modules, so it also runs on article.php.
 *   - "All tools" mega menu / mobile menu
 *   - instant tool search in the header (window.__TOOLS__)
 *   - "/" focuses search, Escape closes things
 *   - dark mode toggle (initial theme is set in partials/head-common.php)
 *   - recently used tools (localStorage, shown on the homepage)
 *   - copy link / share buttons on tool pages
 *   - favourite tools (star on tool pages, list on the homepage)
 *   - "Did this tool work?" feedback (api/feedback.php + GA4 event)
 *   - drop a file anywhere on a file tool's page, or paste an image (Ctrl+V)
 *   - back-to-top button on long pages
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

  // Phones and tablets: categories start folded (except the one you are in), so the menu is short.
  var cats = $$('.mega-cat');
  function foldMenu() {
    var small = window.innerWidth < 1024;
    cats.forEach(function (c) { c.open = !small || c.hasAttribute('data-active'); });
  }
  foldMenu();
  var lastWide = window.innerWidth >= 1024;
  window.addEventListener('resize', function () {
    var wide = window.innerWidth >= 1024;
    if (wide !== lastWide) { lastWide = wide; foldMenu(); }
  });

  // Search button in the phone header: open the menu straight into its search box.
  $$('[data-search-open]').forEach(function (b) {
    b.addEventListener('click', function () {
      setMega(true);
      var input = $('#site-search-m');
      if (input) setTimeout(function () { input.focus(); }, 30);
    });
  });

  /* ---------------------------------------------------------------- search */
  function score(tool, words) {
    var name = tool.n.toLowerCase();
    var hay = name + ' ' + tool.c.toLowerCase() + ' ' + tool.k;
    var total = 0;
    for (var i = 0; i < words.length; i++) {
      var w = words[i];
      // short words (pdf, rar, zip, qr) must start a word, so "rar" does not find "tempo-rar-y"
      var re = new RegExp((w.length <= 3 ? '(^|[^a-z0-9])' : '') + w.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'));
      if (!re.test(hay)) return 0;
      total += name.indexOf(w) === 0 ? 5 : re.test(name) ? 3 : 1;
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

  /* Searches that find no tool tell the site's auto-builder what to make next.
     Only the anonymous search words are sent, after the visitor stops typing. */
  var missTimer = null;
  function reportMissing(q) {
    clearTimeout(missTimer);
    missTimer = setTimeout(function () {
      var t = String(q || '').trim().toLowerCase();
      if (t.length < 3 || t.length > 60 || !navigator.sendBeacon) return;
      try { navigator.sendBeacon('/api/insight.php', new Blob([JSON.stringify({ q: t })], { type: 'application/json' })); } catch (e) {}
    }, 1500);
  }

  /* Counts one open per tool page for the owner's dashboard: the tool's name only. */
  if (d.body.dataset.tool && navigator.sendBeacon) {
    setTimeout(function () {
      if (d.visibilityState !== 'visible') return;
      try { navigator.sendBeacon('/api/insight.php', new Blob([JSON.stringify({ seen: d.body.dataset.tool })], { type: 'application/json' })); } catch (e) {}
    }, 4000);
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
        reportMissing(input.value);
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
  /* ------------------------------------------------------------ favourites */
  var FAV_KEY = 'wus-favs';
  function readFavs() { try { return JSON.parse(localStorage.getItem(FAV_KEY) || '[]') || []; } catch (e) { return []; } }
  function writeFavs(list) { try { localStorage.setItem(FAV_KEY, JSON.stringify(list.slice(0, 24))); } catch (e) {} }
  $$('[data-fav-toggle]').forEach(function (btn) {
    var slug = btn.getAttribute('data-fav-toggle');
    function paint() {
      var on = readFavs().indexOf(slug) !== -1;
      btn.setAttribute('aria-pressed', on ? 'true' : 'false');
      $('[data-fav-icon]', btn).innerHTML = on ? '&#9733;' : '&#9734;';
      $('[data-fav-label]', btn).textContent = on ? 'In your favourites' : 'Add to favourites';
    }
    btn.addEventListener('click', function () {
      var list = readFavs();
      var i = list.indexOf(slug);
      if (i === -1) list.unshift(slug); else list.splice(i, 1);
      writeFavs(list);
      paint();
      if (window.gtag) window.gtag('event', i === -1 ? 'favourite_add' : 'favourite_remove', { tool: slug });
    });
    paint();
  });
  var favBox = $('[data-favs]');
  if (favBox) {
    var bySlugF = {};
    TOOLS.forEach(function (t) { bySlugF[t.s] = t; });
    var favs = readFavs().filter(function (s) { return bySlugF[s]; });
    if (favs.length) {
      $('[data-favs-list]', favBox).innerHTML = favs.map(function (s) {
        return '<a class="chip" href="/' + esc(s) + '">&#9733; ' + esc(bySlugF[s].n) + '</a>';
      }).join('');
      favBox.classList.remove('hidden');
    }
  }

  /* -------------------------------------------------------------- feedback */
  $$('[data-feedback]').forEach(function (box) {
    var tool = box.getAttribute('data-feedback');
    var doneKey = 'wus-fb-' + tool;
    var ask = $('[data-fb-step="ask"]', box), why = $('[data-fb-step="why"]', box), thanks = $('[data-fb-step="thanks"]', box);
    var reason = '';
    function show(step, text) {
      [ask, why, thanks].forEach(function (el) { el.classList.add('hidden'); });
      step.classList.remove('hidden');
      if (text) thanks.textContent = text;
    }
    function send(rating, extra) {
      var payload = { tool: tool, rating: rating, reason: (extra && extra.reason) || '', comment: (extra && extra.comment) || '' };
      if (window.gtag) window.gtag('event', 'tool_feedback', { tool: tool, rating: rating, reason: payload.reason });
      try { localStorage.setItem(doneKey, rating); } catch (e) {}
      return fetch('/api/feedback.php', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(payload) }).catch(function () {});
    }
    var already = null;
    try { already = localStorage.getItem(doneKey); } catch (e) {}
    if (already) { show(thanks, 'Thanks, you already told us how this tool worked for you.'); return; }
    $$('[data-fb-vote]', box).forEach(function (b) {
      b.addEventListener('click', function () {
        if (b.getAttribute('data-fb-vote') === 'up') {
          send('up');
          var fav = $('[data-fav-toggle]');
          show(thanks, 'Great, thanks for telling us! ' + (fav && fav.getAttribute('aria-pressed') !== 'true' ? 'Tip: add it to your favourites (the star button above) to find it faster next time.' : ''));
        } else {
          show(why);
          var first = $('[data-fb-reason]', why);
          if (first) first.focus();
        }
      });
    });
    $$('[data-fb-reason]', why).forEach(function (chip) {
      chip.addEventListener('click', function () {
        reason = chip.getAttribute('data-fb-reason');
        $$('[data-fb-reason]', why).forEach(function (c) { c.setAttribute('aria-pressed', c === chip ? 'true' : 'false'); });
      });
    });
    $('[data-fb-cancel]', why).addEventListener('click', function () { show(ask); });
    why.addEventListener('submit', function (e) {
      e.preventDefault();
      send('down', { reason: reason, comment: $('textarea', why).value });
      show(thanks, 'Thank you. Your feedback goes straight to the person who builds these tools, and problems people report get fixed first.');
    });
  });

  /* ----------------------------------- drop anywhere / paste on file tools */
  var toolRoot = $('#tool-root');
  function fileInput() {
    if (!toolRoot) return null;
    return $$('input[type="file"]', toolRoot).filter(function (i) { return !i.hasAttribute('webkitdirectory'); })[0] || null;
  }
  function feed(files) {
    var input = fileInput();
    if (!input || !files || !files.length) return false;
    var dt = new DataTransfer();
    var list = input.multiple ? Array.prototype.slice.call(files) : [files[0]];
    list.forEach(function (f) { dt.items.add(f); });
    input.files = dt.files;
    input.dispatchEvent(new Event('change', { bubbles: true }));
    toolRoot.scrollIntoView({ behavior: 'smooth', block: 'start' });
    return true;
  }
  if (toolRoot) {
    var overlay = null, depth = 0;
    var hasFiles = function (e) { return e.dataTransfer && Array.prototype.indexOf.call(e.dataTransfer.types || [], 'Files') !== -1; };
    var inZone = function (e) { return e.target && e.target.closest && e.target.closest('.dropzone'); };
    d.addEventListener('dragenter', function (e) {
      if (!hasFiles(e) || !fileInput()) return;
      depth++;
      if (!overlay) {
        overlay = document.createElement('div');
        overlay.className = 'drop-overlay';
        overlay.innerHTML = '<div>Drop your file to start</div>';
        d.body.appendChild(overlay);
      }
    });
    d.addEventListener('dragleave', function () { depth = Math.max(0, depth - 1); if (!depth && overlay) { overlay.remove(); overlay = null; } });
    d.addEventListener('dragover', function (e) { if (hasFiles(e) && fileInput()) e.preventDefault(); });
    d.addEventListener('drop', function (e) {
      depth = 0;
      if (overlay) { overlay.remove(); overlay = null; }
      if (!hasFiles(e) || inZone(e)) return; // the tool's own drop area handles its drops
      e.preventDefault();
      feed(e.dataTransfer.files);
    });
    d.addEventListener('paste', function (e) {
      var tag = (d.activeElement && d.activeElement.tagName) || '';
      if (/^(INPUT|TEXTAREA)$/.test(tag)) return;
      var files = e.clipboardData && e.clipboardData.files;
      if (files && files.length && feed(files)) e.preventDefault();
    });
  }

  /* --------------------------------------------- "Read more" on phone intros */
  $$('[data-clamp]').forEach(function (p) {
    var btn = p.nextElementSibling && p.nextElementSibling.hasAttribute('data-clamp-toggle') ? p.nextElementSibling : null;
    if (!btn || window.innerWidth >= 640) return;
    p.classList.add('is-clamped');
    if (p.scrollHeight <= p.clientHeight + 2) { p.classList.remove('is-clamped'); return; }
    btn.hidden = false;
    btn.addEventListener('click', function () {
      var open = p.classList.toggle('is-clamped');
      btn.textContent = open ? 'Read more' : 'Show less';
    });
  });

  /* ----------------------------------------------------------- back to top */
  var topBtn = $('[data-to-top]');
  if (topBtn) {
    var onScroll = function () { topBtn.hidden = window.scrollY < 1400; };
    window.addEventListener('scroll', onScroll, { passive: true });
    topBtn.addEventListener('click', function () { window.scrollTo({ top: 0, behavior: 'smooth' }); });
    onScroll();
  }

  /* ------------------------------------- offline copy of pages and tools (sw.js) */
  if ('serviceWorker' in navigator && !/^\/(admin|account|sell|shop)(\/|$)/.test(location.pathname)) {
    window.addEventListener('load', function () { navigator.serviceWorker.register('/sw.js').catch(function () {}); });
  }
})();
