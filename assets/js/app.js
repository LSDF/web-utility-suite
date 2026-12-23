/**
 * assets/js/app.js
 * ---------------------------------------------------------------------------
 * SPA router for the Web Utility Suite.
 *
 * SEO contract
 *   1. index.php renders the correct <title>, description, canonical, OG tags,
 *      H1, intro copy and FAQ for the requested URL. A crawler that never runs
 *      JavaScript still gets a complete, unique document per tool.
 *   2. This router intercepts internal clicks, calls history.pushState() so the
 *      address bar shows /qr-generator, /pdf-to-word ... with no reload, and
 *      then rewrites the very same tags client side so social scrapers that DO
 *      execute JS, and users who share the URL, stay consistent.
 *   3. Every navigation target is a real <a href>, so ctrl-click, middle click
 *      and "copy link address" behave exactly like a classic multi page site.
 */

import { qs, qsa, h, alertBox } from './core/dom.js';

/* Version every tool module with app.js's own ?v= so a deploy is picked up
   at once, even with long browser caching of JavaScript. */
const V = new URL(import.meta.url).search;

const TOOLS = {
  'pdf-to-word':        () => import('./tools/pdf-to-word.js' + V),
  'word-to-pdf':        () => import('./tools/word-to-pdf.js' + V),
  'temp-mail':          () => import('./tools/temp-mail.js' + V),
  'base64':             () => import('./tools/base64.js' + V),
  'hash-generator':     () => import('./tools/hash-generator.js' + V),
  'ip-dns-lookup':      () => import('./tools/ip-dns-lookup.js' + V),
  'json-formatter':     () => import('./tools/json-formatter.js' + V),
  'url-encoder':        () => import('./tools/url-encoder.js' + V),
  'jwt-decoder':        () => import('./tools/jwt-decoder.js' + V),
  'qr-generator':       () => import('./tools/qr-generator.js' + V),
  'barcode-generator':  () => import('./tools/barcode-generator.js' + V),
  'word-counter':       () => import('./tools/word-counter.js' + V),
  'password-generator': () => import('./tools/password-generator.js' + V),
  'text-summarizer':    () => import('./tools/text-summarizer.js' + V),
  'code-explainer':     () => import('./tools/code-explainer.js' + V),
  'restaurant-caption-generator': () => import('./tools/restaurant-caption-generator.js' + V),
  'uae-vat-calculator': () => import('./tools/uae-vat-calculator.js' + V),
  'uae-gratuity-calculator': () => import('./tools/uae-gratuity-calculator.js' + V),
  'image-compressor':   () => import('./tools/image-compressor.js' + V),
  'image-resizer':      () => import('./tools/image-resizer.js' + V),
  'image-converter':    () => import('./tools/image-converter.js' + V),
  'percentage-calculator': () => import('./tools/percentage-calculator.js' + V),
  'age-calculator':     () => import('./tools/age-calculator.js' + V),
  'loan-calculator':    () => import('./tools/loan-calculator.js' + V),
  'uuid-generator':     () => import('./tools/uuid-generator.js' + V),
  'timestamp-converter': () => import('./tools/timestamp-converter.js' + V),
  'color-converter':    () => import('./tools/color-converter.js' + V),
  'case-converter':     () => import('./tools/case-converter.js' + V),
  'lorem-ipsum-generator': () => import('./tools/lorem-ipsum-generator.js' + V),
  'rar-to-zip':         () => import('./tools/rar-to-zip.js' + V),
  '7z-to-zip':          () => import('./tools/7z-to-zip.js' + V),
  'archive-converter':  () => import('./tools/archive-converter.js' + V),
  'zip-extractor':      () => import('./tools/zip-extractor.js' + V),
  'create-zip':         () => import('./tools/create-zip.js' + V),
  'heic-to-jpg':        () => import('./tools/heic-to-jpg.js' + V),
  'mac-keyboard-shortcuts': () => import('./tools/mac-keyboard-shortcuts.js' + V),
  'mac-special-characters': () => import('./tools/mac-special-characters.js' + V),
  'clean-mac-zip':      () => import('./tools/clean-mac-zip.js' + V),
  'png-to-icns':        () => import('./tools/png-to-icns.js' + V),
  'merge-pdf': () => import('./tools/merge-pdf.js' + V),
  'split-pdf': () => import('./tools/split-pdf.js' + V),
  'compress-pdf': () => import('./tools/compress-pdf.js' + V),
  'jpg-to-pdf': () => import('./tools/jpg-to-pdf.js' + V),
  'image-to-editable-pdf': () => import('./tools/image-to-editable-pdf.js' + V),
  'pdf-to-jpg': () => import('./tools/pdf-to-jpg.js' + V),
  'image-to-text': () => import('./tools/image-to-text.js' + V),
  'image-editor': () => import('./tools/image-editor.js' + V),
  'color-picker-from-image': () => import('./tools/color-picker-from-image.js' + V),
  'online-notepad': () => import('./tools/online-notepad.js' + V),
  'text-compare': () => import('./tools/text-compare.js' + V),
  'unit-converter': () => import('./tools/unit-converter.js' + V),
  'number-base-converter': () => import('./tools/number-base-converter.js' + V),
  'bulk-file-renamer': () => import('./tools/bulk-file-renamer.js' + V),
  'audio-converter': () => import('./tools/audio-converter.js' + V),
  'mov-to-mp4': () => import('./tools/mov-to-mp4.js' + V),
  'whatsapp-deleted-messages': () => import('./tools/whatsapp-deleted-messages.js' + V),
  'compound-interest-calculator': () => import('./tools/compound-interest-calculator.js' + V),
  'savings-goal-calculator': () => import('./tools/savings-goal-calculator.js' + V),
  'mortgage-calculator': () => import('./tools/mortgage-calculator.js' + V),
  'hourly-wage-calculator': () => import('./tools/hourly-wage-calculator.js' + V),
  'aed-usd-converter': () => import('./tools/aed-usd-converter.js' + V),
  'freelance-rate-calculator': () => import('./tools/freelance-rate-calculator.js' + V),
  'roi-calculator': () => import('./tools/roi-calculator.js' + V),
  'working-days-calculator': () => import('./tools/working-days-calculator.js' + V),
  'profit-margin-calculator': () => import('./tools/profit-margin-calculator.js' + V),
  'markup-calculator': () => import('./tools/markup-calculator.js' + V),
  'break-even-calculator': () => import('./tools/break-even-calculator.js' + V),
  'invoice-generator': () => import('./tools/invoice-generator.js' + V),
  'email-signature-generator': () => import('./tools/email-signature-generator.js' + V),
  'whatsapp-link-generator': () => import('./tools/whatsapp-link-generator.js' + V),
  'ai-prompt-builder': () => import('./tools/ai-prompt-builder.js' + V),
  'utm-builder': () => import('./tools/utm-builder.js' + V),
  'roas-calculator': () => import('./tools/roas-calculator.js' + V),
  'cpm-calculator': () => import('./tools/cpm-calculator.js' + V),
  'conversion-rate-calculator': () => import('./tools/conversion-rate-calculator.js' + V),
  'customer-lifetime-value-calculator': () => import('./tools/customer-lifetime-value-calculator.js' + V),
  'meta-tag-generator': () => import('./tools/meta-tag-generator.js' + V),
  'social-character-counter': () => import('./tools/social-character-counter.js' + V),
  'instagram-fonts': () => import('./tools/instagram-fonts.js' + V),
  'engagement-rate-calculator': () => import('./tools/engagement-rate-calculator.js' + V),
  'social-media-image-resizer': () => import('./tools/social-media-image-resizer.js' + V),
  'hashtag-generator': () => import('./tools/hashtag-generator.js' + V),
  'instagram-bio-generator': () => import('./tools/instagram-bio-generator.js' + V),
  'youtube-title-generator': () => import('./tools/youtube-title-generator.js' + V),
  'product-description-generator': () => import('./tools/product-description-generator.js' + V),
  'email-writer': () => import('./tools/email-writer.js' + V),
  'ad-copy-generator': () => import('./tools/ad-copy-generator.js' + V),
  'blog-outline-generator': () => import('./tools/blog-outline-generator.js' + V),
  'paraphrasing-tool': () => import('./tools/paraphrasing-tool.js' + V),
  'grammar-checker': () => import('./tools/grammar-checker.js' + V),
  'business-name-generator': () => import('./tools/business-name-generator.js' + V),
  'regex-tester': () => import('./tools/regex-tester.js' + V),
  'csv-json-converter': () => import('./tools/csv-json-converter.js' + V),
  'sql-formatter': () => import('./tools/sql-formatter.js' + V),
  'markdown-to-html': () => import('./tools/markdown-to-html.js' + V),
  'html-entity-encoder': () => import('./tools/html-entity-encoder.js' + V),
  'slug-generator': () => import('./tools/slug-generator.js' + V),
  'image-cropper': () => import('./tools/image-cropper.js' + V),
  'rotate-flip-image': () => import('./tools/rotate-flip-image.js' + V),
  'add-watermark': () => import('./tools/add-watermark.js' + V),
  'image-to-base64': () => import('./tools/image-to-base64.js' + V),
  'favicon-generator': () => import('./tools/favicon-generator.js' + V),
  'rotate-pdf': () => import('./tools/rotate-pdf.js' + V),
  'pdf-page-numbers': () => import('./tools/pdf-page-numbers.js' + V),
  'watermark-pdf': () => import('./tools/watermark-pdf.js' + V),
  'sign-pdf': () => import('./tools/sign-pdf.js' + V),
  'remove-photo-metadata': () => import('./tools/remove-photo-metadata.js' + V),
  'voice-recorder': () => import('./tools/voice-recorder.js' + V),
  'screen-recorder': () => import('./tools/screen-recorder.js' + V),
  'svg-to-png': () => import('./tools/svg-to-png.js' + V),
  'remove-duplicate-lines': () => import('./tools/remove-duplicate-lines.js' + V),
  'text-to-speech': () => import('./tools/text-to-speech.js' + V),
  'time-zone-converter': () => import('./tools/time-zone-converter.js' + V),
  'iban-validator': () => import('./tools/iban-validator.js' + V),
};

const ROUTES = window.__ROUTES__ || {};
const SITE   = window.__SITE__ || { name: 'Web Utility Suite', url: location.origin };

let currentSlug = window.__SLUG__ === undefined ? '' : window.__SLUG__;
let disposer    = null;

function setMeta(selector, attr, value) {
  const node = qs(selector);
  if (node) node.setAttribute(attr, value);
}

function updateSeo(route) {
  const url = SITE.url + (route.slug === '' ? '/' : '/' + route.slug);
  document.title = route.title;
  setMeta('meta[name="description"]', 'content', route.description);
  setMeta('link[rel="canonical"]', 'href', url);
  setMeta('meta[property="og:title"]', 'content', route.title);
  setMeta('meta[property="og:description"]', 'content', route.description);
  setMeta('meta[property="og:url"]', 'content', url);
  setMeta('meta[property="og:image"]', 'content', SITE.url + '/assets/img/og/' + (route.slug === '' ? 'home' : route.slug) + '.png');
  setMeta('meta[name="twitter:title"]', 'content', route.title);
  setMeta('meta[name="twitter:description"]', 'content', route.description);
  const robots = qs('meta[name="robots"]');
  if (robots) robots.setAttribute('content', 'index, follow, max-image-preview:large, max-snippet:-1');
  const cat   = qs('[data-seo="category"]');
  const head1 = qs('[data-seo="h1"]');
  const intro = qs('[data-seo="intro"]');
  if (cat)   cat.textContent   = route.category || 'All tools';
  if (head1) head1.textContent = route.h1;
  if (intro) intro.textContent = route.intro;
  renderBody(route);
  renderFaq(route);
  updateJsonLd(route, url);
}

function renderBody(route) {
  const section = qs('[data-seo="body"]');
  if (!section) return;
  const body = route.body || [];
  section.classList.toggle('hidden', body.length === 0);
  section.textContent = '';
  body.forEach((block) => {
    if (typeof block === 'string') {
      section.appendChild(h('p', { class: 'text-sm leading-relaxed text-slate-600 dark:text-slate-400', text: block }));
      return;
    }
    if (!block || typeof block !== 'object') return;
    if (block.h2) {
      section.appendChild(h('h2', { class: 'pt-2 text-xl font-semibold text-slate-900 dark:text-white', text: block.h2 }));
      return;
    }
    if (block.h3) {
      section.appendChild(h('h3', { class: 'pt-1 text-lg font-semibold text-slate-900 dark:text-white', text: block.h3 }));
      return;
    }
    if (Array.isArray(block.ul)) {
      const ul = h('ul', { class: 'list-disc space-y-1 pl-5 text-sm leading-relaxed text-slate-600 dark:text-slate-400' });
      block.ul.forEach((item) => ul.appendChild(h('li', { text: item })));
      section.appendChild(ul);
      return;
    }
    if (block.link && block.link.href) {
      const p = h('p', { class: 'text-sm' });
      p.appendChild(h('a', { href: block.link.href, class: 'font-medium text-brand-600 hover:underline', 'data-spa': '', text: block.link.text || block.link.href }));
      section.appendChild(p);
    }
  });
  if (route.slug === 'contact') {
    const p = h('p', { class: 'text-sm' });
    p.appendChild(h('a', { href: 'mailto:shehandinushan7@gmail.com', class: 'font-medium text-brand-600 hover:underline', text: 'shehandinushan7@gmail.com' }));
    section.appendChild(p);
  }
}

function renderFaq(route) {
  const section = qs('[data-seo="faq"]');
  if (!section) return;
  const faq = route.faq || [];
  section.classList.toggle('hidden', faq.length === 0);
  const list = qs('dl', section);
  if (!list) return;
  list.textContent = '';
  faq.forEach((qa) => {
    list.appendChild(h('div', { class: 'card' }, h('dt', { class: 'font-medium text-slate-900 dark:text-white', text: qa[0] }), h('dd', { class: 'mt-1 text-sm text-slate-600 dark:text-slate-400', text: qa[1] })));
  });
}

function updateJsonLd(route, url) {
  qsa('script[type="application/ld+json"][data-dynamic]').forEach((n) => n.remove());
  const app = {
    '@context': 'https://schema.org',
    '@type': route.slug === '' ? 'WebSite' : 'SoftwareApplication',
    name: route.slug === '' ? SITE.name : route.h1,
    url: url,
    description: route.description,
    applicationCategory: 'UtilitiesApplication',
    operatingSystem: 'Any (web browser)',
    offers: { '@type': 'Offer', price: '0', priceCurrency: 'USD' }
  };
  const blocks = [app];
  if ((route.faq || []).length) {
    blocks.push({ '@context': 'https://schema.org', '@type': 'FAQPage', mainEntity: route.faq.map((qa) => ({ '@type': 'Question', name: qa[0], acceptedAnswer: { '@type': 'Answer', text: qa[1] } })) });
  }
  blocks.forEach((block) => {
    const script = document.createElement('script');
    script.type = 'application/ld+json';
    script.setAttribute('data-dynamic', '');
    script.textContent = JSON.stringify(block);
    document.head.appendChild(script);
  });
}

function setActiveNav(slug) {
  qsa('[data-nav-slug]').forEach((link) => {
    const active = link.dataset.navSlug === slug;
    link.classList.toggle('nav-link-active', active);
    if (active) link.setAttribute('aria-current', 'page');
    else link.removeAttribute('aria-current');
  });
}

async function mountTool(slug) {
  const root = qs('#tool-root');
  if (!root) return;
  const route = ROUTES[slug] || {};
  const isPage = route.type === 'page';
  root.classList.toggle('hidden', isPage);
  if (isPage) {
    if (typeof disposer === 'function') { try { disposer(); } catch (e) {} disposer = null; }
    root.textContent = '';
    return;
  }
  if (typeof disposer === 'function') { try { disposer(); } catch (e) {} disposer = null; }
  root.textContent = '';
  root.dataset.slug = slug;
  // Tools made by the site's auto-builder (autobuild/) carry a JSON spec instead of a module.
  // Small tools share a file: config 'module' => 'pack-...' exports { tools: { slug: mount } }.
  const loader = TOOLS[slug] || (route.module
    ? () => import('./tools/' + route.module + '.js' + V).then((m) => ({ mount: m.tools[slug] }))
    : null) || (route.auto
    ? () => import('./tools/shared/auto-tool.js' + V).then((m) => ({
      mount: (r) => (route.auto.app ? m.mountApp(r, slug) : m.mountAuto(r, route.auto)),
    }))
    : null);
  if (!loader) {
    root.appendChild(h('p', { class: 'text-sm text-slate-600 dark:text-slate-400', text: 'Pick a tool from the menu to get started.' }));
    return;
  }
  root.classList.add('is-loading');
  root.appendChild(h('p', { class: 'flex items-center gap-2 text-sm text-slate-500' }, h('span', { class: 'spinner' }), 'Loading tool...'));
  try {
    let mod;
    try {
      mod = await loader();
    } catch (first) { // a dropped connection: wait a moment and try once more
      await new Promise((r) => setTimeout(r, 900));
      mod = await loader();
    }
    root.textContent = '';
    disposer = mod.mount(root) || null;
  } catch (err) {
    root.textContent = '';
    root.appendChild(alertBox('error', navigator.onLine === false
      ? 'You are offline and this tool is not saved on your device yet. Connect and try again.'
      : 'This tool did not load. This is usually a short connection problem.'));
    root.appendChild(h('button', { type: 'button', class: 'btn btn-primary mt-3', text: 'Try again', onclick: () => location.reload() }));
    console.error(err);
  } finally {
    root.classList.remove('is-loading');
  }
}

async function render(slug, opts) {
  const options = opts || {};
  const route = ROUTES[slug] || ROUTES[''];
  currentSlug = route.slug;
  // The server already rendered title, FAQ and JSON-LD for the first page;
  // rewriting them here duplicated structured data. Only update on pushState.
  if (!options.initial) updateSeo(route);
  setActiveNav(route.slug);
  await mountTool(route.slug);
  if (options.scroll !== false) {
    window.scrollTo({ top: 0, behavior: 'instant' in window ? 'instant' : 'auto' });
  }
  const heading = qs('[data-seo="h1"]');
  if (heading && options.focus !== false) {
    heading.setAttribute('tabindex', '-1');
    heading.focus({ preventScroll: true });
  }
  document.dispatchEvent(new CustomEvent('wus:navigated', { detail: { slug: route.slug } }));
}

function slugFromPath(pathname) {
  return pathname.replace(/^\/+|\/+$/g, '').toLowerCase();
}

export function navigate(href, opts) {
  const url  = new URL(href, location.origin);
  const slug = slugFromPath(url.pathname);
  if (!(slug in ROUTES)) { window.location.href = href; return; }
  if (slug === currentSlug && !(opts && opts.force)) return;
  history.pushState({ slug: slug }, '', url.pathname + url.search);
  render(slug);
}

function isInternalLink(anchor) {
  if (!anchor || anchor.target === '_blank' || anchor.hasAttribute('download')) return false;
  if (anchor.origin !== location.origin) return false;
  const rel = anchor.getAttribute('rel') || '';
  return rel.indexOf('external') === -1;
}

/* Internal links now do a normal full page load. Each tool page is already
   server rendered, and a real page view lets AdSense serve fresh ads and
   GA4 count the visit. Set window.WUS_SPA = true to bring back pushState. */
document.addEventListener('click', (event) => {
  if (!window.WUS_SPA) return;
  if (event.defaultPrevented || event.button !== 0) return;
  if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
  const anchor = event.target.closest ? event.target.closest('a') : null;
  if (!isInternalLink(anchor)) return;
  const slug = slugFromPath(new URL(anchor.href).pathname);
  if (!(slug in ROUTES)) return;
  event.preventDefault();
  navigate(anchor.href);
});

window.addEventListener('popstate', (event) => {
  const slug = (event.state && event.state.slug !== undefined) ? event.state.slug : slugFromPath(location.pathname);
  // Jump links ("On this page") also fire popstate. Re-rendering here reset the
  // tool and threw away the visitor's file, so stay put on the same page.
  if (slug === currentSlug) return;
  if (slug in ROUTES) render(slug, { focus: false });
  else location.reload();
});

/* Menu, search, theme and share buttons live in assets/js/chrome.js,
   which every page (tools and blog) loads. */

function boot() {
  history.replaceState({ slug: currentSlug }, '', location.pathname + location.search);
  render(currentSlug, { scroll: false, focus: false, initial: true });
}

if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', boot);
} else {
  boot();
}

window.WUS = { navigate: navigate, routes: ROUTES };
