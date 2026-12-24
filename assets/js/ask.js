/**
 * assets/js/ask.js - the box on the homepage.
 *   type   a sum, percentage, unit conversion, date question or city time: the answer appears at once
 *   paste  JSON, a link, a token, a colour...: the right tool is suggested
 *   drop   a file: pick what to do with it and the tool opens with the file already in it
 * Everything is worked out in the browser. Nothing typed or dropped here is sent anywhere,
 * except search words that match no tool (see reportMissing in chrome.js).
 */
(function () {
  'use strict';
  var d = document, W = window.WUS, box = d.querySelector('[data-ask]');
  if (!box || !W) return;
  var input = box.querySelector('[data-ask-input]'), out = box.querySelector('[data-ask-out]'), file = box.querySelector('[data-ask-file]'), tryRow = box.querySelector('[data-ask-try]');
  var bySlug = W.bySlug, esc = W.esc;
  var fmt = function (n) {
    if (!isFinite(n)) return null;
    var a = Math.abs(n);
    if (a !== 0 && (a >= 1e15 || a < 1e-6)) return n.toExponential(6).replace(/\.?0+e/, 'e');
    return Number(a >= 1000 ? n.toFixed(4) : n.toPrecision(10)).toLocaleString('en-US', { maximumFractionDigits: a >= 1000 ? 4 : 8 });
  };

  /* ---------------------------------------------------------------- sums */
  function sum(s) {
    var t = s.replace(/,(?=\d{3}(\D|$))/g, '').replace(/[×x](?=\s*[\d(.])/gi, '*').replace(/÷/g, '/').replace(/[−–]/g, '-').replace(/\s+/g, '');
    if (!/^[\d.+\-*/^()%]+$/.test(t) || !/\d/.test(t) || !/[+\-*/^%]/.test(t.slice(1))) return null;
    var i = 0;
    function num() {
      if (t[i] === '-') { i++; return -pow(); }
      if (t[i] === '+') { i++; return pow(); }
      var v;
      if (t[i] === '(') { i++; v = add(); if (t[i++] !== ')') throw 0; }
      else { var m = /^\d*\.?\d+|^\d+\.?/.exec(t.slice(i)); if (!m) throw 0; i += m[0].length; v = parseFloat(m[0]); }
      while (t[i] === '%') { i++; v = { p: v / 100 }; }
      return v;
    }
    var val = function (v) { return typeof v === 'object' ? v.p : v; };
    function pow() { var a = num(); if (t[i] === '^') { i++; return Math.pow(val(a), val(pow())); } return a; }
    function mul() { var a = pow(); while (t[i] === '*' || t[i] === '/') { var o = t[i++], b = val(pow()); a = o === '*' ? val(a) * b : val(a) / b; } return a; }
    // "200 + 15%" adds 15 percent of 200, like a pocket calculator
    function add() { var a = mul(); while (t[i] === '+' || t[i] === '-') { var o = t[i++], b = mul(), x = val(a), y = typeof b === 'object' ? x * b.p : b; a = o === '+' ? x + y : x - y; } return val(a); }
    try { var r = add(); return i === t.length && isFinite(r) ? r : null; } catch (e) { return null; }
  }

  /* --------------------------------------------------------------- units */
  var U = {};
  [['len', { m: 'm,metre,metres,meter,meters', cm: 'cm,centimetre,centimetres,centimeter,centimeters', mm: 'mm,millimetre,millimetres,millimeter,millimeters', km: 'km,kilometre,kilometres,kilometer,kilometers', 'in': 'in,inch,inches,"', ft: "ft,foot,feet,'", yd: 'yd,yard,yards', mi: 'mi,mile,miles' }, { m: 1, cm: 0.01, mm: 0.001, km: 1000, 'in': 0.0254, ft: 0.3048, yd: 0.9144, mi: 1609.344 }],
    ['mass', { kg: 'kg,kilo,kilos,kilogram,kilograms', g: 'g,gram,grams', mg: 'mg,milligram,milligrams', lb: 'lb,lbs,pound,pounds', oz: 'oz,ounce,ounces', st: 'st,stone,stones', t: 'tonne,tonnes' }, { kg: 1, g: 0.001, mg: 1e-6, lb: 0.45359237, oz: 0.028349523125, st: 6.35029318, t: 1000 }],
    ['vol', { L: 'l,litre,litres,liter,liters', ml: 'ml,millilitre,millilitres,milliliter,milliliters', 'US gal': 'gal,gallon,gallons', 'US cups': 'cup,cups', 'US fl oz': 'floz,fl oz', tbsp: 'tbsp,tablespoon,tablespoons', tsp: 'tsp,teaspoon,teaspoons' }, { L: 1, ml: 0.001, 'US gal': 3.785411784, 'US cups': 0.2365882365, 'US fl oz': 0.0295735295625, tbsp: 0.01478676478125, tsp: 0.00492892159375 }],
    ['speed', { 'km/h': 'km/h,kmh,kph', mph: 'mph', 'm/s': 'm/s', knots: 'knot,knots,kn' }, { 'km/h': 1 / 3.6, mph: 0.44704, 'm/s': 1, knots: 1852 / 3600 }],
    ['data', { MB: 'mb', GB: 'gb', KB: 'kb', TB: 'tb' }, { KB: 1, MB: 1e3, GB: 1e6, TB: 1e9 }],
    ['area', { m2: 'm2,sqm,sq m,m²', 'sq ft': 'sqft,sq ft,ft2,ft²', acres: 'acre,acres', hectares: 'ha,hectare,hectares', 'km²': 'km2,km²,sq km' }, { m2: 1, 'sq ft': 0.09290304, acres: 4046.8564224, hectares: 1e4, 'km²': 1e6 }],
    ['time', { seconds: 'sec,secs,second,seconds', minutes: 'min,mins,minute,minutes', hours: 'h,hr,hrs,hour,hours', days: 'day,days', weeks: 'week,weeks' }, { seconds: 1, minutes: 60, hours: 3600, days: 86400, weeks: 604800 }],
    ['temp', { '°C': 'c,°c,celsius', '°F': 'f,°f,fahrenheit', K: 'k,kelvin' }, {}]
  ].forEach(function (g) { Object.keys(g[1]).forEach(function (n) { g[1][n].split(',').forEach(function (a) { U[a] = { g: g[0], n: n, f: g[2][n] }; }); }); });
  function units(s) {
    var m = /^(-?[\d.,]+)\s*(ft|feet|foot|')\s*([\d.]+)\s*(in|inch|inches|")?\s*(?:in|to|=|into|as)\s+(.+)$/.exec(s), from, v;
    if (m && m[3] && U[m[5]] && U[m[5]].g === 'len') { v = (parseFloat(m[1]) * 12 + parseFloat(m[3])) * 0.0254 / U[m[5]].f; return { big: fmt(+v.toPrecision(8)) + ' ' + U[m[5]].n, small: m[1] + ' ft ' + m[3] + ' in', tools: ['unit-converter', 'cm-to-inches'] }; }
    m = /^(-?[\d.,]+)\s*(.+?)\s+(?:in|to|=|into|as)\s+(.+)$/.exec(s);
    if (!m) return null;
    from = U[m[2]]; var to = U[m[3]], n = parseFloat(m[1].replace(/,/g, ''));
    // "5 ft 8 in cm" without "in" twice
    var f2 = /^(ft|feet|foot|')\s*([\d.]+)$/.exec(m[2]);
    if (f2 && to && to.g === 'len') { v = (n * 12 + parseFloat(f2[2])) * 0.0254 / to.f; return { big: fmt(+v.toPrecision(8)) + ' ' + to.n, small: n + ' ft ' + f2[2] + ' in', tools: ['unit-converter', 'cm-to-inches'] }; }
    if (!from || !to || from.g !== to.g || !isFinite(n)) return null;
    if (from.g === 'temp') { var c = from.n === '°C' ? n : from.n === '°F' ? (n - 32) * 5 / 9 : n - 273.15; v = to.n === '°C' ? c : to.n === '°F' ? c * 9 / 5 + 32 : c + 273.15; }
    else v = n * from.f / to.f;
    return { big: fmt(+v.toPrecision(8)) + ' ' + to.n, small: fmt(n) + ' ' + from.n, tools: ['unit-converter'] };
  }

  /* --------------------------------------------------------------- dates */
  var MON = 'jan feb mar apr may jun jul aug sep oct nov dec'.split(' ');
  var today = function () { var n = new Date(); return Date.UTC(n.getFullYear(), n.getMonth(), n.getDate()); };
  function date(s, next) {
    s = s.trim().replace(/(\d)(st|nd|rd|th)\b/, '$1').replace(/,/g, ' ').replace(/\bof\b/, ' ').replace(/\s+/g, ' ');
    if (s === 'today') return today();
    if (s === 'tomorrow') return today() + 864e5;
    var y0 = new Date().getFullYear(), day, mo, y, m;
    if (/^(christmas|christmas day|xmas)$/.test(s)) { day = 25; mo = 11; } else if (/^new year'?s?( day)?$/.test(s)) { day = 1; mo = 0; }
    else if ((m = /^(\d{4})-(\d{1,2})-(\d{1,2})$/.exec(s))) { y = +m[1]; mo = m[2] - 1; day = +m[3]; }
    else if ((m = /^(\d{1,2}) ([a-z]{3,9})(?: (\d{4}))?$/.exec(s))) { day = +m[1]; mo = MON.indexOf(m[2].slice(0, 3)); y = m[3] && +m[3]; }
    else if ((m = /^([a-z]{3,9}) (\d{1,2})(?: (\d{4}))?$/.exec(s))) { day = +m[2]; mo = MON.indexOf(m[1].slice(0, 3)); y = m[3] && +m[3]; }
    else return null;
    if (mo < 0) return null;
    var t = Date.UTC(y || y0, mo, day), b = new Date(t);
    if (b.getUTCDate() !== day || b.getUTCMonth() !== mo) return null;
    if (!y && next && t < today()) t = Date.UTC(y0 + 1, mo, day);
    return t;
  }
  var long = function (t) { return new Date(t).toLocaleDateString('en-GB', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC' }); };
  function dates(s) {
    var m = /^(?:how many )?days (?:until|till|to|before) (.+)$/.exec(s), a, b, n;
    var pl = function (x, w) { return fmt(x) + ' ' + w + (Math.abs(x) === 1 ? '' : 's'); };
    if (m && (a = date(m[1], true)) !== null) { n = Math.round((a - today()) / 864e5); return { big: n < 0 ? pl(-n, 'day') + ' ago' : pl(n, 'day'), small: 'to ' + long(a), tools: ['countdown-to-date', 'date-difference-calculator'] }; }
    m = /^(?:how many )?days (?:between|from) (.+?) (?:and|to|until) (.+)$/.exec(s);
    if (m && (a = date(m[1])) !== null && (b = date(m[2])) !== null) return { big: pl(Math.abs(Math.round((b - a) / 864e5)), 'day'), small: 'between the two dates, not counting the first one', tools: ['date-difference-calculator', 'working-days-calculator'] };
    m = /^(?:(\d{1,4}) (day|week)s? from (today|now)|(today|now) (?:\+|plus) (\d{1,4}) (day|week)s?)$/.exec(s);
    if (m) { n = +(m[1] || m[5]) * ((m[2] || m[6]) === 'week' ? 7 : 1); return { big: long(today() + n * 864e5), small: pl(n, 'day') + ' from today', tools: ['add-days-to-date-calculator'] }; }
    return null;
  }
  var CITY = { dubai: 'Asia/Dubai', 'abu dhabi': 'Asia/Dubai', london: 'Europe/London', paris: 'Europe/Paris', berlin: 'Europe/Berlin', madrid: 'Europe/Madrid', rome: 'Europe/Rome', istanbul: 'Europe/Istanbul', moscow: 'Europe/Moscow', cairo: 'Africa/Cairo', lagos: 'Africa/Lagos', nairobi: 'Africa/Nairobi', johannesburg: 'Africa/Johannesburg', riyadh: 'Asia/Riyadh', doha: 'Asia/Qatar', kuwait: 'Asia/Kuwait', karachi: 'Asia/Karachi', delhi: 'Asia/Kolkata', mumbai: 'Asia/Kolkata', bangalore: 'Asia/Kolkata', india: 'Asia/Kolkata', colombo: 'Asia/Colombo', 'sri lanka': 'Asia/Colombo', dhaka: 'Asia/Dhaka', kathmandu: 'Asia/Kathmandu', bangkok: 'Asia/Bangkok', jakarta: 'Asia/Jakarta', singapore: 'Asia/Singapore', 'kuala lumpur': 'Asia/Kuala_Lumpur', manila: 'Asia/Manila', 'hong kong': 'Asia/Hong_Kong', beijing: 'Asia/Shanghai', shanghai: 'Asia/Shanghai', seoul: 'Asia/Seoul', tokyo: 'Asia/Tokyo', japan: 'Asia/Tokyo', sydney: 'Australia/Sydney', melbourne: 'Australia/Melbourne', auckland: 'Pacific/Auckland', 'new york': 'America/New_York', toronto: 'America/Toronto', chicago: 'America/Chicago', 'los angeles': 'America/Los_Angeles', 'san francisco': 'America/Los_Angeles', 'sao paulo': 'America/Sao_Paulo', 'mexico city': 'America/Mexico_City' };
  function clock(s) {
    var m = /^(?:what )?(?:is the )?(?:time|time now|current time) (?:is it )?in (.+)$/.exec(s);
    if (!m || !CITY[m[1]]) return null;
    try { return { big: new Date().toLocaleTimeString('en-GB', { hour: '2-digit', minute: '2-digit', timeZone: CITY[m[1]] }), small: new Date().toLocaleDateString('en-GB', { weekday: 'long', day: 'numeric', month: 'long', timeZone: CITY[m[1]] }), tools: ['world-clock', 'time-zone-converter'] }; } catch (e) { return null; }
  }
  function percent(s) {
    var n = '(-?[\\d.,]+)', f = function (x) { return parseFloat(x.replace(/,/g, '')); }, P = ['percentage-calculator'], m;
    if ((m = new RegExp('^' + n + ' ?(?:%|percent) of ' + n + '$').exec(s))) return { big: fmt(+(f(m[1]) * f(m[2]) / 100).toPrecision(12)), small: 'is ' + m[1] + '% of ' + m[2], tools: P };
    if ((m = new RegExp('^' + n + ' ?(?:%|percent) off ' + n + '$').exec(s))) return { big: fmt(+(f(m[2]) * (1 - f(m[1]) / 100)).toPrecision(12)), small: 'you save ' + fmt(+(f(m[2]) * f(m[1]) / 100).toPrecision(12)), tools: P };
    if ((m = new RegExp('^' + n + ' (?:as|is what) (?:a )?(?:%|percent|percentage) of ' + n + '$').exec(s)) || (m = new RegExp('^' + n + ' of ' + n + ' (?:in|as) (?:%|percent)$').exec(s))) return f(m[2]) ? { big: fmt(+(f(m[1]) / f(m[2]) * 100).toPrecision(8)) + '%', small: m[1] + ' of ' + m[2], tools: P } : null;
    if ((m = new RegExp('^(?:from )?' + n + ' to ' + n + ' (?:in |as )?(?:%|percent)(?: change)?$').exec(s))) return f(m[1]) ? { big: fmt(+((f(m[2]) - f(m[1])) / Math.abs(f(m[1])) * 100).toPrecision(8)) + '%', small: 'change from ' + m[1] + ' to ' + m[2], tools: P } : null;
    return null;
  }

  /* ------------------------------------------------- pasted text that has a tool */
  function spot(raw) {
    var t = raw.trim(), m;
    if (/^[\[{][\s\S]*[\]}]$/.test(t)) { try { JSON.parse(t); return ['That is JSON', ['json-formatter', 'csv-json-converter']]; } catch (e) { if (t.length > 20) return ['That looks like JSON with a mistake in it', ['json-formatter']]; } }
    if (/^eyJ[\w-]+\.[\w-]+\.[\w-]*$/.test(t)) return ['That is a JWT token. Keep it private', ['jwt-decoder']];
    if (/^https?:\/\/\S+$/i.test(t)) return ['That is a link', ['qr-generator', 'utm-builder', 'url-encoder', 'phishing-url-check-guide']];
    if ((m = /^#?([0-9a-f]{6}|[0-9a-f]{3})$/i.exec(t)) && (t[0] === '#' || /[a-f]/i.test(t) && /\d/.test(t))) { var h = m[1].length === 3 ? m[1].replace(/./g, '$&$&') : m[1]; return ['', ['color-converter'], { swatch: '#' + h, big: 'rgb(' + [0, 2, 4].map(function (i) { return parseInt(h.substr(i, 2), 16); }).join(', ') + ')', small: '#' + h.toUpperCase() }]; }
    if (/^1[0-9]{9}(\d{3})?$/.test(t)) { var ms = +t * (t.length === 10 ? 1000 : 1); return ['', ['timestamp-converter'], { big: new Date(ms).toISOString().replace('T', ' ').slice(0, 19), small: 'UTC, if this is a Unix time' }]; }
    if (t.length > 160) return [t.split(/\s+/).length + ' words, ' + t.length + ' characters', ['word-counter', 'grammar-checker', 'text-summarizer', 'paraphrasing-tool']];
    return null;
  }

  /* --------------------------------------------------------------- files */
  var KIND = [
    [/\.pdf$/i, 'compress-pdf merge-pdf split-pdf pdf-to-word pdf-to-jpg rotate-pdf sign-pdf pdf-page-numbers'], [/\.(heic|heif)$/i, 'heic-to-jpg'],
    [/\.(jpe?g|png|webp|bmp|avif)$/i, 'image-compressor image-resizer image-converter jpg-to-pdf image-to-text image-to-editable-pdf image-cropper remove-photo-metadata'],
    [/\.gif$/i, 'gif-to-mp4 gif-to-jpg'], [/\.svg$/i, 'svg-to-png'], [/\.docx$/i, 'word-to-pdf'], [/\.csv$/i, 'csv-json-converter'], [/\.zip$/i, 'zip-extractor clean-mac-zip'],
    [/\.rar$/i, 'rar-to-zip zip-extractor'], [/\.7z$/i, '7z-to-zip zip-extractor'], [/\.(tar|gz|tgz|iso)$/i, 'archive-converter'], [/\.mov$/i, 'mov-to-mp4 compress-video trim-video mov-to-gif'],
    [/\.(mp4|webm|mkv|avi|m4v)$/i, 'compress-video trim-video mp4-to-mp3 mp4-to-gif mute-video video-frame-extractor'], [/\.(mp3|wav|m4a|ogg|flac|aac|opus)$/i, 'audio-converter']
  ];
  function takeFile(f) {
    if (!f) return;
    var kind = KIND.filter(function (k) { return k[0].test(f.name); })[0];
    var slugs = (kind ? kind[1].split(' ') : ['hash-generator', 'create-zip']).filter(function (s) { return bySlug[s]; });
    var size = f.size >= 1e6 ? (f.size / 1e6).toFixed(1) + ' MB' : Math.max(1, Math.round(f.size / 1e3)) + ' KB';
    show('<h2>What should happen with ' + esc(f.name) + ' (' + size + ')?</h2><div class="ask-hits">' + slugs.map(function (s) { return '<button type="button" data-send="' + esc(s) + '"><span>' + esc(bySlug[s].n) + '</span><span>' + esc(bySlug[s].c) + '</span></button>'; }).join('') + '</div>');
    out.querySelectorAll('[data-send]').forEach(function (b) {
      b.addEventListener('click', function () {
        b.lastChild.textContent = 'Opening...';
        var go = function () { location.href = '/' + b.getAttribute('data-send') + '#tool'; };
        W.handoff.put(f).then(go, go);
      });
    });
    var first = out.querySelector('button'); if (first) first.focus({ preventScroll: true });
  }
  file.addEventListener('change', function () { takeFile(file.files[0]); file.value = ''; });
  var depth = 0, has = function (e) { return e.dataTransfer && [].indexOf.call(e.dataTransfer.types || [], 'Files') !== -1; };
  d.addEventListener('dragenter', function (e) { if (has(e)) { depth++; box.classList.add('is-over'); } });
  d.addEventListener('dragleave', function () { depth = Math.max(0, depth - 1); if (!depth) box.classList.remove('is-over'); });
  d.addEventListener('dragover', function (e) { if (has(e)) e.preventDefault(); });
  d.addEventListener('drop', function (e) { if (!has(e)) return; e.preventDefault(); depth = 0; box.classList.remove('is-over'); takeFile(e.dataTransfer.files[0]); box.scrollIntoView({ block: 'center' }); });
  d.addEventListener('paste', function (e) { var f = e.clipboardData && e.clipboardData.files; if (f && f.length) { e.preventDefault(); takeFile(f[0]); } });

  /* ---------------------------------------------------------------- draw */
  var hits = [], active = 0;
  function show(html) { out.innerHTML = html; out.classList.toggle('hidden', !html); tryRow.classList.toggle('hidden', !!html); }
  function rows(list) {
    hits = list;
    return list.length ? '<div class="ask-hits">' + list.map(function (t, i) { return '<a href="/' + esc(t.s) + '"' + (i === active ? ' class="is-active"' : '') + '><span>' + esc(t.n) + '</span><span>' + esc(t.c) + '</span></a>'; }).join('') + '</div>' : '';
  }
  var pick = function (s) { return s.map(function (x) { return bySlug[x]; }).filter(Boolean); };
  function answer(a) { return '<div class="ask-answer">' + (a.swatch ? '<i class="ask-swatch" style="background:' + a.swatch + '"></i>' : '') + '<strong>' + esc(a.big) + '</strong><span>' + esc(a.small || '') + '</span><button type="button" data-copy="' + esc(a.big) + '">Copy</button></div>'; }
  function run() {
    var raw = input.value, s = raw.trim().toLowerCase().replace(/^(what is|what's|whats|how much is|calculate|convert)\s+/, '').replace(/\s*[?=]+$/, '').replace(/\s+/g, ' ');
    if (!s) { hits = []; show(''); return; }
    var sp = spot(raw), a = !sp && (percent(s) || dates(s) || clock(s) || units(s)), n;
    if (!sp && !a && (n = sum(s)) !== null) a = { big: fmt(+n.toPrecision(12)), small: s, tools: ['percentage-calculator', 'scientific-calculator'] };
    if (sp) { show((sp[2] ? answer(sp[2]) : '<h2>' + esc(sp[0]) + '</h2>') + rows(pick(sp[1]))); return; }
    if (a) { show(answer(a) + rows(pick(a.tools))); return; }
    var found = W.search(s).slice(0, 6);
    if (found.length) { show(rows(found)); return; }
    hits = []; W.reportMissing(s);
    show('<h2>Nothing found for "' + esc(raw.slice(0, 60)) + '"</h2><p style="padding-bottom:.6rem">Try fewer words, or <a href="/contact" style="text-decoration:underline;font-weight:600">ask me to build it</a>.</p>');
  }
  input.addEventListener('input', function () { active = 0; run(); });
  input.addEventListener('keydown', function (e) {
    if ((e.key === 'ArrowDown' || e.key === 'ArrowUp') && hits.length) { e.preventDefault(); active = (active + (e.key === 'ArrowDown' ? 1 : -1) + hits.length) % hits.length; run(); }
    else if (e.key === 'Enter') { var c = out.querySelector('[data-copy]'); if (hits[active] && (!c || active > 0)) location.href = '/' + hits[active].s; else if (c) c.click(); }
    else if (e.key === 'Escape') { input.value = ''; run(); }
  });
  out.addEventListener('click', function (e) {
    var b = e.target.closest('[data-copy]'); if (!b || !navigator.clipboard) return;
    navigator.clipboard.writeText(b.getAttribute('data-copy')).then(function () { b.textContent = 'Copied'; setTimeout(function () { b.textContent = 'Copy'; }, 1500); });
  });
  box.querySelectorAll('[data-ask-eg]').forEach(function (b) { b.addEventListener('click', function () { input.value = b.textContent; run(); input.focus(); }); });
  if (input.value) run();

  /* On arrival the box shows what it can do, once: it types a few examples and stamps the answer.
     It only draws over the empty box, and stops for good as soon as the visitor touches anything. */
  var ghost = box.querySelector('[data-ask-ghost]'), hold = input.placeholder, demo = ['18% of 240', '5 ft 8 in cm', 'days until 1 June', 'time in Tokyo'], timer;
  function solve(q) { var s = q.toLowerCase(), a = percent(s) || dates(s) || clock(s) || units(s); return a && a.big; }
  function stopDemo() { clearTimeout(timer); if (!ghost || ghost.hidden) return; ghost.hidden = true; ghost.textContent = ''; input.placeholder = hold; }
  function play(n) {
    if (n >= demo.length) { stopDemo(); return; }
    var q = demo[n], i = 0, t = d.createElement('span');
    ghost.textContent = ''; ghost.appendChild(t); ghost.appendChild(d.createElement('i'));
    (function type() {
      t.textContent = q.slice(0, ++i);
      if (i < q.length) { timer = setTimeout(type, 55); return; }
      timer = setTimeout(function () {
        var b = d.createElement('b'); b.textContent = solve(q) || ''; ghost.replaceChild(b, ghost.lastChild);
        timer = setTimeout(function () { play(n + 1); }, 1900);
      }, 260);
    })();
  }
  var calm = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (ghost && !calm && !input.value && d.activeElement !== input) {
    var num = box.querySelector('[data-count]'), total = parseInt(num.textContent.replace(/\D/g, ''), 10), t0 = 0;
    box.classList.add('tape-in');
    requestAnimationFrame(function step(now) {
      t0 = t0 || now; var p = Math.min(1, (now - t0) / 950);
      num.textContent = Math.round(total * (1 - Math.pow(1 - p, 3))).toLocaleString('en-US');
      if (p < 1) requestAnimationFrame(step);
    });
    timer = setTimeout(function () { if (input.value) return; input.placeholder = ''; ghost.hidden = false; play(0); }, 1100);
    ['pointerdown', 'keydown', 'dragenter'].forEach(function (e) { box.addEventListener(e, stopDemo); });
    input.addEventListener('focus', stopDemo); input.addEventListener('input', stopDemo);
  }
  window.__ask = function (q) { input.value = q; run(); var x = out.querySelector('.ask-answer strong'); return x ? x.textContent : hits.map(function (h) { return h.s; }).join(','); };
})();
