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
 *   - "My tools" menu (kept and recent tools) on every page, and the list on the homepage
 *   - filter box on category pages, reading progress on guides
 *   - opens a tool with the file chosen on the homepage (ask.js)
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

  var bySlug = {};
  TOOLS.forEach(function (t) { bySlug[t.s] = t; });

  /* One file handed from the homepage box to a tool page. Kept in the browser (IndexedDB) and deleted on arrival. */
  var handoff = (function () {
    function store(mode, fn) {
      return new Promise(function (ok, no) {
        var o = indexedDB.open('shehanly', 1);
        o.onupgradeneeded = function () { o.result.createObjectStore('handoff'); };
        o.onerror = no;
        o.onsuccess = function () {
          var tx = o.result.transaction('handoff', mode), r = fn(tx.objectStore('handoff'));
          tx.oncomplete = function () { ok(r.result); o.result.close(); };
          tx.onerror = tx.onabort = no;
        };
      });
    }
    return {
      put: function (file) { return store('readwrite', function (s) { return s.put({ file: file, t: Date.now() }, 'one'); }).then(function () { try { sessionStorage.setItem('wus-handoff', '1'); } catch (e) {} }); },
      take: function () {
        return store('readonly', function (s) { return s.get('one'); }).then(function (x) {
          return store('readwrite', function (s) { return s.delete('one'); }).then(function () { return x && Date.now() - x.t < 60000 ? x.file : null; });
        });
      }
    };
  })();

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

  /* Menu links that do not fit in the header are cut off by the CSS; hide them from the keyboard too. */
  var nav = $('.topnav');
  function fitNav() {
    if (!nav || !nav.firstElementChild) return;
    var top = nav.firstElementChild.offsetTop;
    $$('.topnav-link', nav).forEach(function (a) { a.style.visibility = a.offsetTop > top + 8 ? 'hidden' : ''; });
  }
  fitNav();
  window.addEventListener('resize', fitNav);
  if (d.fonts && d.fonts.ready) d.fonts.ready.then(fitNav);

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

  window.WUS = { search: search, reportMissing: reportMissing, bySlug: bySlug, esc: esc, handoff: handoff };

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
    if (e.key === 'Escape') { setMega(false); setMine(false); }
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
    try { localStorage.setItem(RECENT_KEY, JSON.stringify(list.slice(0, 8))); } catch (e) {}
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
      $('[data-fav-label]', btn).textContent = on ? 'In My tools' : 'Keep in My tools';
    }
    btn.addEventListener('click', function () {
      var list = readFavs();
      var i = list.indexOf(slug);
      if (i === -1) list.unshift(slug); else list.splice(i, 1);
      writeFavs(list);
      paint();
      paintMine();
      if (window.gtag) window.gtag('event', i === -1 ? 'favourite_add' : 'favourite_remove', { tool: slug });
    });
    paint();
  });
  d.addEventListener('wus-favs', function () { $$('[data-fav-toggle]').forEach(function (b) { var on = readFavs().indexOf(b.getAttribute('data-fav-toggle')) !== -1; b.setAttribute('aria-pressed', on ? 'true' : 'false'); $('[data-fav-label]', b).textContent = on ? 'In My tools' : 'Keep in My tools'; }); });

  /* -------------------------------------------------- "My tools" on every page */
  var mine = $('[data-mytools]'), minePanel = $('[data-mytools-panel]'), mineBtn = $('[data-mytools-toggle]');
  function known(list) { return list.filter(function (s) { return bySlug[s]; }); }
  function paintMine() {
    if (!minePanel) return;
    var favs = known(readFavs()), recent = known(readRecent()).filter(function (s) { return s !== current && favs.indexOf(s) === -1; });
    var row = function (s, kept) { return '<li><a href="/' + esc(s) + '">' + esc(bySlug[s].n) + '</a><button type="button" data-mine="' + esc(s) + '" aria-label="' + (kept ? 'Remove ' : 'Keep ') + esc(bySlug[s].n) + '">' + (kept ? 'Remove' : 'Keep') + '</button></li>'; };
    minePanel.innerHTML = '<h2>Kept</h2>' + (favs.length ? '<ul>' + favs.map(function (s) { return row(s, true); }).join('') + '</ul>' : '<p>Press "Keep in My tools" under any tool and it stays here.</p>') +
      (recent.length ? '<h2>Used lately</h2><ul>' + recent.map(function (s) { return row(s, false); }).join('') + '</ul>' : '') + '<p style="margin-top:.8rem">Saved in this browser only.</p>';
  }
  function setMine(open) {
    if (!minePanel) return;
    if (open) paintMine();
    minePanel.classList.toggle('hidden', !open);
    mineBtn.setAttribute('aria-expanded', open ? 'true' : 'false');
  }
  if (mine) {
    mineBtn.addEventListener('click', function () { var open = minePanel.classList.contains('hidden'); if (open) setMega(false); setMine(open); });
    minePanel.addEventListener('click', function (e) {
      var b = e.target.closest('[data-mine]'); if (!b) return;
      e.stopPropagation();
      var s = b.getAttribute('data-mine'), l = readFavs(), i = l.indexOf(s);
      if (i === -1) l.unshift(s); else l.splice(i, 1);
      writeFavs(l); paintMine(); d.dispatchEvent(new Event('wus-favs'));
    });
    d.addEventListener('click', function (e) { if (!mine.contains(e.target) && d.contains(e.target)) setMine(false); });
  }
  var desk = $('[data-desk]');
  if (desk) {
    var kept = known(readFavs()), used = known(readRecent()).filter(function (s) { return kept.indexOf(s) === -1; });
    var own = kept.concat(used).slice(0, 6);
    if (own.length) {
      var ul = $('[data-desk-list]', desk), first = $$('li', ul);
      $('[data-desk-title]', desk).textContent = 'Pick up where you left off';
      $('[data-desk-note]', desk).textContent = 'Saved in this browser only. "My tools" at the top has the full list.';
      var icon = $('svg', ul).outerHTML;
      var rest = first.filter(function (li) { return own.indexOf($('a', li).getAttribute('href').slice(1)) === -1; });
      ul.innerHTML = own.map(function (s) { var had = first.filter(function (li) { return $('a', li).getAttribute('href') === '/' + s; })[0]; return had ? had.outerHTML : '<li class="tone-' + (window.WUS_TONES && window.WUS_TONES[bySlug[s].i] || 1) + '"><a href="/' + esc(s) + '">' + (window.WUS_ICONS && window.WUS_ICONS[bySlug[s].i] || icon) + '<span>' + esc(bySlug[s].n) + '</span></a></li>'; }).join('') + rest.slice(0, 6 - own.length).map(function (li) { return li.outerHTML; }).join('');
    }
  }

  /* ------------------------------------------------ filter on category pages */
  var filter = $('[data-filter]');
  if (filter) {
    var cards = $$('[data-filter-list] > *'), note = $('[data-filter-note]');
    var text = cards.map(function (c) { return c.textContent.toLowerCase(); });
    filter.addEventListener('input', function () {
      var w = filter.value.toLowerCase().trim().split(/\s+/).filter(Boolean), n = 0;
      cards.forEach(function (c, i) { var ok = w.every(function (x) { return text[i].indexOf(x) !== -1; }); c.style.display = ok ? '' : 'none'; if (ok) n++; });
      note.textContent = !w.length ? '' : n ? n + ' found' : 'Nothing here with that name. Try the search at the top, it covers every tool.';
    });
  }

  /* ----------------------------------------------- reading progress on guides */
  var read = $('[data-read]');
  if (read && read.offsetHeight > window.innerHeight) {
    var tape = d.createElement('div'); tape.className = 'read-tape'; tape.setAttribute('aria-hidden', 'true'); d.body.appendChild(tape);
    var links = $$('.page-rail a[href^="#"]'), heads = links.map(function (a) { return d.getElementById(a.getAttribute('href').slice(1)); }), busy = false;
    var move = function () {
      busy = false;
      var r = read.getBoundingClientRect(), p = (window.innerHeight * 0.75 - r.top) / r.height * 100;
      tape.style.setProperty('--read', window.scrollY < 40 ? 0 : Math.max(0, Math.min(100, p)).toFixed(1));
      var now = -1; heads.forEach(function (h, i) { if (h && h.getBoundingClientRect().top < 160) now = i; });
      links.forEach(function (a, i) { if (i === now) a.setAttribute('aria-current', 'true'); else a.removeAttribute('aria-current'); });
    };
    window.addEventListener('scroll', function () { if (!busy) { busy = true; requestAnimationFrame(move); } }, { passive: true });
    move();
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
          show(thanks, 'Great, thanks for telling us! ' + (fav && fav.getAttribute('aria-pressed') !== 'true' ? 'Tip: press "Keep in My tools" above to find it faster next time.' : ''));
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
  var waiting = false;
  try { waiting = sessionStorage.getItem('wus-handoff') === '1'; sessionStorage.removeItem('wus-handoff'); } catch (e) {}
  if (toolRoot && waiting) {
    handoff.take().then(function (f) {
      if (!f) return;
      var tries = 0, timer = setInterval(function () { // the tool's own script may still be loading
        if (fileInput()) { clearInterval(timer); setTimeout(function () { feed([f]); }, 60); } else if (++tries > 80) clearInterval(timer);
      }, 100);
    }).catch(function () {});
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
