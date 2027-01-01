<?php
/**
 * index.php - SEO shell for every tool, category hub, the homepage and the
 * Company pages. (Blog posts and guides are rendered by article.php.)
 * ---------------------------------------------------------------------------
 * .htaccess routes every non-file request here. The requested slug is
 * resolved on the server and the page is emitted with its own <title>, meta
 * description, canonical URL, Open Graph / Twitter tags, JSON-LD and the full
 * crawlable content BEFORE any JavaScript runs. assets/js/app.js then mounts
 * the interactive tool into #tool-root.
 *
 * Page types
 *   home   the landing page: search, popular tools, one section per category
 *   tool   a tool page: tool, how-to, tips, uses, related tools, FAQ, rail
 *   hub    a category page such as /image-tools (config/categories.php)
 *   page   About, Contact, Privacy Policy, Terms, Disclaimer
 */

declare(strict_types=1);

require_once __DIR__ . '/config/bootstrap.php';
require_once __DIR__ . '/config/layout.php';

$routes = site_filter_routes(require __DIR__ . '/config/routes.php');
// Merged or retired pages leave the menus, hubs and search (they answer with a 301 below).
foreach (array_keys(wus_redirects()) as $gone) {
    unset($routes[$gone]);
}
$routes = array_replace($routes, wus_hub_routes());
$routes['home'] = wus_fill_tokens($routes['home'], wus_tool_counts($routes));

/* ---------------------------------------------------------------- routing */

$path = parse_url($_SERVER['REQUEST_URI'] ?? '/', PHP_URL_PATH) ?? '/';
$slug = trim((string) $path, '/');
$slug = strtolower(preg_replace('/[^a-z0-9\-]/i', '', $slug));
wus_redirect_if_merged($slug);

$isHome = ($slug === '');
$is404 = false;
$routeKey = $isHome ? 'home' : $slug;

if ($routeKey === 'home' && !$isHome) { $routeKey = 'not-found'; }
if (!isset($routes[$routeKey])) {
    $is404 = true;
    $routeKey = 'home';
    http_response_code(404);
}

$route = $routes[$routeKey];
$type = $isHome || $is404 ? 'home' : ($route['type'] ?? 'tool');
$isTool = $type === 'tool';
$isHub = $type === 'hub';
$isStaticPage = $type === 'page';

/* A missing file (image, script, old asset) gets a tiny 404, not a full page. */
if ($is404 && preg_match('/\.[a-z0-9]{2,5}$/i', (string) $path) && !preg_match('/\.(html?|php)$/i', (string) $path)) {
    header('Content-Type: text/plain; charset=utf-8');
    exit("404 Not Found\n");
}

/* ------------------------------------------------------------ SEO values */

$siteName = 'Shehanly';
$siteUrl = rtrim((string) env('SITE_URL', 'https://' . ($_SERVER['HTTP_HOST'] ?? 'localhost')), '/');
$canonical = $siteUrl . ($route['slug'] === '' ? '/' : '/' . $route['slug']);

$title = $is404 ? 'Page not found (404) | ' . $siteName : wus_title($route['title']);
$description = $is404
    ? 'That page does not exist. Browse the full catalogue of free PDF, image, calculator, developer and business tools instead.'
    : $route['description'];

$ogSlug = ($route['slug'] === '' || $is404) ? 'home' : $route['slug'];
if (!is_file(__DIR__ . '/assets/img/og/' . $ogSlug . '.png')) { $ogSlug = 'home'; }
$ogImage = $siteUrl . '/assets/img/og/' . $ogSlug . '.png';

/* ------------------------------------------------------- navigation data */

$allRoutes = wus_all_routes();
$toolGroups = wus_tool_groups($routes);
$cats = wus_categories();
$latestPosts = array_slice(array_values(array_filter(wus_posts($allRoutes), static fn ($p) => !wus_is_held($p))), 0, 6);
$popular = [];
foreach (wus_popular_slugs() as $p) {
    if (isset($routes[$p])) { $popular[] = $routes[$p]; }
}
$catMeta = $isTool ? ($cats[$route['category']] ?? null) : null;

require __DIR__ . '/partials/ad.php';
// No ads beside content we do not control: the temp-mail inbox shows
// unmoderated messages from third parties (AdSense: publisher-content rule).
$noAdSlugs = ['temp-mail'];
$isHeld = !$is404 && wus_is_held($route);
$showAds = !$is404 && !$isHeld && !$isStaticPage && !in_array($route['slug'] ?? '', $noAdSlugs, true);

/* Long-form tool content (how to, uses, tips, extra FAQ) */
$toolContent = [];
$explainer = null;
if ($isTool) {
    $allContent = array_replace(require __DIR__ . '/config/tool-content.php', require __DIR__ . '/config/tool-content-more.php', require __DIR__ . '/config/tool-content-archive.php', require __DIR__ . '/config/tool-content-mac.php', require __DIR__ . '/config/tool-content-pro.php', require __DIR__ . '/config/tool-content-growth.php', require __DIR__ . '/config/tool-content-dec22.php', require __DIR__ . '/config/tool-content-auto.php', require __DIR__ . '/config/tool-content-prompt.php', require __DIR__ . '/config/tool-content-editable-pdf.php', require __DIR__ . '/config/tool-content-top.php', require __DIR__ . '/config/tool-content-work.php', require __DIR__ . '/config/tool-content-uae.php');
    $toolContent = $allContent[$route['slug']] ?? [];
    $explainer = (require __DIR__ . '/config/tool-explainers.php')[$route['slug']] ?? null;
    if (!empty($toolContent['faq'])) {
        $route['faq'] = array_merge($route['faq'] ?? [], $toolContent['faq']);
    }
}

/* Hub page tools */
$hubTools = [];
if ($isHub) {
    $hubTools = $toolGroups[$route['hub']] ?? [];
    foreach ($route['extra'] ?? [] as $x) {
        if (isset($routes[$x])) { $hubTools[] = $routes[$x]; }
    }
}

/* Visible breadcrumb + BreadcrumbList */
$crumbs = [];
if ($isTool) {
    $crumbs = [[$catMeta['nav'] ?? $route['category'], wus_category_url($route['category'])], [$route['nav'], null]];
} elseif (!$isHome && !$is404) {
    $crumbs = [[$route['nav'], null]];
}

/* ------------------------------------------------------------- structured */

$breadcrumb = ['@context' => 'https://schema.org', '@type' => 'BreadcrumbList', 'itemListElement' => [
    ['@type' => 'ListItem', 'position' => 1, 'name' => 'Home', 'item' => $siteUrl . '/'],
]];
foreach ($crumbs as $i => [$label, $href]) {
    $breadcrumb['itemListElement'][] = ['@type' => 'ListItem', 'position' => $i + 2, 'name' => $label, 'item' => $href ? $siteUrl . $href : $canonical];
}

$schemas = [];
if ($isHome && !$is404) {
    $allTools = array_values(array_filter(array_merge(...array_values($toolGroups)), static fn ($t) => !wus_is_held($t)));
    $schemas[] = [
        '@context' => 'https://schema.org',
        '@graph' => [
            ['@type' => 'Organization', '@id' => $siteUrl . '/#org', 'name' => $siteName, 'url' => $siteUrl . '/',
             'logo' => $siteUrl . '/assets/img/icon-512.png', 'email' => 'shehandinushan7@gmail.com',
             'founder' => ['@type' => 'Person', '@id' => $siteUrl . '/shehan-dinushan#person', 'name' => 'Shehan Dinushan', 'url' => $siteUrl . '/shehan-dinushan']],
            ['@type' => 'WebSite', '@id' => $siteUrl . '/#website', 'name' => $siteName, 'url' => $siteUrl . '/',
             'publisher' => ['@id' => $siteUrl . '/#org'], 'inLanguage' => 'en'],
            ['@type' => 'ItemList', 'name' => 'Free online tools', 'itemListElement' => array_map(
                static fn ($t, $i) => ['@type' => 'ListItem', 'position' => $i + 1, 'url' => $siteUrl . '/' . $t['slug'], 'name' => $t['nav']],
                $allTools, array_keys($allTools)
            )],
        ],
    ];
} elseif ($isTool) {
    $app = [
        '@context' => 'https://schema.org',
        '@type' => 'SoftwareApplication',
        'name' => $route['h1'],
        'url' => $canonical,
        'description' => $description,
        'applicationCategory' => 'UtilitiesApplication',
        'operatingSystem' => 'Any (web browser)',
        'offers' => ['@type' => 'Offer', 'price' => '0', 'priceCurrency' => 'USD'],
        'author' => ['@type' => 'Person', '@id' => $siteUrl . '/shehan-dinushan#person', 'name' => 'Shehan Dinushan', 'url' => $siteUrl . '/shehan-dinushan'],
        'publisher' => ['@type' => 'Organization', 'name' => $siteName, 'url' => $siteUrl . '/'],
    ];
    if (!empty($route['updated'])) { $app['dateModified'] = $route['updated']; }
    $schemas[] = $app;
} elseif ($isHub) {
    $schemas[] = [
        '@context' => 'https://schema.org',
        '@type' => 'CollectionPage',
        'name' => $route['h1'],
        'url' => $canonical,
        'description' => $description,
        'isPartOf' => ['@type' => 'WebSite', 'name' => $siteName, 'url' => $siteUrl . '/'],
        'mainEntity' => ['@type' => 'ItemList', 'itemListElement' => array_map(
            static fn ($t, $i) => ['@type' => 'ListItem', 'position' => $i + 1, 'url' => $siteUrl . '/' . $t['slug'], 'name' => $t['nav']],
            array_slice($hubTools, 0, 60), array_keys(array_slice($hubTools, 0, 60))
        )],
    ];
}
if (!empty($route['person']) && !$is404) {
    $schemas[] = ['@context' => 'https://schema.org', '@type' => 'ProfilePage', 'url' => $canonical, 'name' => $route['h1'],
        'mainEntity' => ['@type' => 'Person', '@id' => $canonical . '#person', 'url' => $canonical] + $route['person']];
}
if (!$isHome && !$is404) { $schemas[] = $breadcrumb; }
if (!empty($route['faq']) && !$is404) {
    $schemas[] = ['@context' => 'https://schema.org', '@type' => 'FAQPage', 'mainEntity' => array_map(
        static fn ($qa) => ['@type' => 'Question', 'name' => $qa[0], 'acceptedAnswer' => ['@type' => 'Answer', 'text' => $qa[1]]],
        $route['faq']
    )];
}

/* ------------------------------------------------ right rail + contents */

$showRail = $isTool;
$toc = [];
if ($showRail) {
    $toc[] = ['tool', $route['nav']];
    if (!empty($toolContent['steps'])) { $toc[] = ['how-to', 'How to use it']; }
    if (!empty($toolContent['tips']))  { $toc[] = ['tips', 'Tips']; }
    if (!empty($toolContent['uses']))  { $toc[] = ['uses', 'What people use it for']; }
    if (!empty($explainer))            { $toc[] = ['explained', $explainer['title']]; }
    $toc[] = ['related', 'What next'];
    if (!empty($route['faq']))         { $toc[] = ['faq', 'FAQ']; }
}

/* Related tools: same category first, then popular ones */
$relatedTools = [];
if ($isTool) {
    foreach ($toolGroups[$route['category']] ?? [] as $r) {
        if ($r['slug'] !== $route['slug']) { $relatedTools[] = $r; }
    }
    foreach ($popular as $p) {
        if (count($relatedTools) >= 6) { break; }
        if ($p['slug'] !== $route['slug'] && !in_array($p, $relatedTools, true)) { $relatedTools[] = $p; }
    }
    $relatedTools = array_slice($relatedTools, 0, 6);
}

/* Guides written for this tool (slug starts with the tool slug) */
$toolGuides = [];
if ($isTool) {
    foreach (wus_guides_for_tool((string) $route['slug']) as $gs) {
        if (isset($allRoutes[$gs])) { $toolGuides[] = $allRoutes[$gs]; }
    }
}

/* ---------------------------------------------- metadata handed to the SPA */

/* Only the tool on this page: sending every route added ~100 KB to each page. */
$clientRoutes = [];
foreach ($isTool ? [$route] : [] as $item) {
    $clientRoutes[$item['slug']] = [
        'slug' => $item['slug'],
        'type' => $item['type'] ?? 'tool',
        'nav' => $item['nav'],
        'category' => $item['category'],
        'title' => $item['title'],
        'h1' => $item['h1'],
        'description' => $item['description'],
        'intro' => $item['intro'],
        'faq' => $route['faq'] ?? [],
    ];
    if (!empty($item['module'])) {
        $clientRoutes[$item['slug']]['module'] = $item['module'];
    }
    if (!empty($item['auto'])) {
        $clientRoutes[$item['slug']]['auto'] = $item['auto'];
    }
}

/** FAQ block shared by every page type. */
function wus_faq(array $faq): void
{
    if (!$faq) { return; }
    ?>
<section id="faq" data-seo="faq" class="section scroll-mt-24">
  <h2 class="section-title">Frequently asked questions</h2>
  <div class="mt-4 space-y-3">
    <?php foreach ($faq as $i => $qa): ?>
    <details class="faq-item"<?= $i < 2 ? ' open' : '' ?>>
      <summary><?= e($qa[0]) ?></summary>
      <p><?= e($qa[1]) ?></p>
    </details>
    <?php endforeach; ?>
  </div>
</section>
    <?php
}
?>
<!DOCTYPE html>
<html lang="en" class="h-full scroll-smooth">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<meta name="theme-color" content="#0b4241">

<title><?= e($title) ?></title>
<meta name="description" content="<?= e(wus_meta_description($description)) ?>">
<?php if (!empty($route['keywords'])): ?>
<meta name="keywords" content="<?= e($route['keywords']) ?>">
<?php endif; ?>
<meta name="robots" content="<?= $is404 || $isHeld ? 'noindex, follow' : 'index, follow, max-image-preview:large, max-snippet:-1' ?>">
<link rel="canonical" href="<?= e($canonical) ?>">

<!-- Open Graph -->
<meta property="og:type" content="website">
<meta property="og:site_name" content="<?= e($siteName) ?>">
<meta property="og:title" content="<?= e($title) ?>">
<meta property="og:description" content="<?= e($description) ?>">
<meta property="og:url" content="<?= e($canonical) ?>">
<meta property="og:image" content="<?= e($ogImage) ?>">
<meta property="og:image:width" content="1200">
<meta property="og:image:height" content="630">
<meta property="og:image:alt" content="<?= e($is404 ? $siteName : $route['h1']) ?>">
<meta property="og:locale" content="en_US">

<!-- Twitter / X -->
<meta name="twitter:card" content="summary_large_image">
<meta name="twitter:title" content="<?= e($title) ?>">
<meta name="twitter:description" content="<?= e($description) ?>">
<meta name="twitter:image" content="<?= e($ogImage) ?>">

<link rel="alternate" type="application/xml" href="/sitemap.xml">
<link rel="alternate" type="application/rss+xml" title="Shehanly - new tools and guides" href="/feed.xml">
<?php foreach ($schemas as $schema): ?>
<script type="application/ld+json"><?= json_encode($schema, JSON_UNESCAPED_SLASHES | JSON_UNESCAPED_UNICODE) ?></script>
<?php endforeach; ?>

<?php if ($is404 || $isHeld || !$showAds && in_array($route['slug'] ?? '', $noAdSlugs, true)) { $GLOBALS['WUS_NO_ADS'] = true; } include __DIR__ . '/partials/head-common.php'; ?>
<?php if ($isTool): /* fetch the tool's own scripts early instead of one after another */ ?>
<link rel="modulepreload" href="/assets/js/app.js?v=<?= wus_js_version() ?>">
<link rel="modulepreload" href="/assets/js/core/dom.js">
<?php $toolFile = $route['module'] ?? $route['slug']; if (is_file(__DIR__ . '/assets/js/tools/' . $toolFile . '.js')): ?>
<link rel="modulepreload" href="/assets/js/tools/<?= e($toolFile) ?>.js?v=<?= wus_js_version() ?>">
<?php endif; ?>
<?php endif; ?>
</head>

<body class="min-h-full bg-slate-50 text-slate-800 antialiased dark:bg-slate-950 dark:text-slate-200<?= $isTool || $isHub ? ' has-tone tone-' . wus_tone($cats[$isHub ? $route['hub'] : $route['category']]['icon'] ?? '') : (!$isHome && !$is404 ? ' has-tone tone-1' : '') ?>"<?= $isTool ? ' data-tool="' . e($route['slug']) . '"' : '' ?>>

<a href="#main" class="sr-only focus:not-sr-only focus:absolute focus:z-50 focus:m-3 focus:rounded focus:bg-brand-600 focus:px-4 focus:py-2 focus:text-white">Skip to content</a>

<?php include __DIR__ . '/partials/topbar.php'; ?>

<main id="main" class="mx-auto w-full max-w-7xl flex-1 px-4 pb-12 pt-5 sm:px-6 lg:px-8">

<?php include __DIR__ . '/partials/breadcrumb.php'; ?>

<?php if ($isHome || $is404): /* ================================================ HOME */ ?>
<?php $siteHero = site_settings()['hero']; site_parts_begin('hero'); ?>

<?php if (!$is404): /* Business banner: Shehanly Digital. Prices must match /hire/. */ ?>
<section class="biz" aria-labelledby="biz-title">
  <div class="biz-in">
    <div class="biz-text">
      <p class="biz-name">Shehanly Digital</p>
      <h2 id="biz-title">We build your business website, from $100</h2>
      <p class="biz-intro">Websites, online shops, mobile apps and social media pages for businesses worldwide. A first website takes about 1 week. Pay half to start and half when it is ready to go live.</p>
      <div class="biz-acts">
        <a class="biz-btn" href="/hire/#brief">Tell us about your project</a>
        <a class="biz-btn biz-btn-line" href="/hire/#prices">See prices</a>
      </div>
      <p class="biz-note">Rs 30,000 in Sri Lanka. Includes 30 days of free fixes after launch.</p>
    </div>
    <div class="biz-side">
      <ul class="biz-shots">
        <?php foreach ([['restaurant', 'Restaurant'], ['guest-house', 'Guest house'], ['shop', 'Online shop'], ['salon', 'Hair salon']] as [$bz, $bn]): ?>
        <li><a href="/hire/<?= $bz ?>/"><img src="/hire/<?= $bz ?>.jpg" width="1000" height="625" alt=""><span><?= $bn ?> sample</span></a></li>
        <?php endforeach; ?>
      </ul>
    </div>
  </div>
</section>
<?php endif; ?>

<section class="desk<?= $is404 ? '' : ' desk-second' ?>">
  <div class="desk-in">
    <div class="desk-main">
      <?php if ($siteHero['badge'] !== ''): ?><p class="desk-badge"><?= e($siteHero['badge']) ?></p><?php endif; ?>
      <h1 data-seo="h1" class="desk-title"><?= e($is404 ? 'Page not found' : ($siteHero['headline'] !== '' ? $siteHero['headline'] : $route['h1'])) ?></h1>
      <p data-seo="intro" class="desk-intro"><?= e($is404 ? 'The link you followed does not match any page on this site. Search for a tool below or pick one from the list.' : ($siteHero['intro'] !== '' ? $siteHero['intro'] : $route['intro'])) ?></p>
      <?php if ($is404): ?>
      <div class="site-search site-search-lg" data-search>
        <label for="home-search" class="sr-only">Search tools</label>
        <?= wus_icon('search', 'pointer-events-none absolute left-4 top-1/2 h-5 w-5 -translate-y-1/2 text-slate-400') ?>
        <input id="home-search" type="search" autocomplete="off" placeholder="Search <?= e(wus_tool_counts($routes)['{n}']) ?> free tools" class="site-search-input" data-search-input>
        <div class="search-results hidden" data-search-results role="listbox"></div>
      </div>
      <?php else: ?>
      <div class="ask" data-ask>
        <div class="ask-row">
          <span class="ask-ghost" data-ask-ghost aria-hidden="true" hidden></span>
          <label for="ask" class="sr-only">Type a sum, a conversion, a date question or the name of a tool</label>
          <input id="ask" type="text" autocomplete="off" autocapitalize="off" spellcheck="false" placeholder="Try 18% of 240 or compress pdf" data-ask-input>
          <label class="ask-file"><?= wus_icon('file', 'h-5 w-5') ?><span>Choose a file</span><input type="file" class="sr-only" data-ask-file></label>
        </div>
        <a class="tape tape-link" href="#tools"><strong data-count><?= number_format((int) wus_tool_counts($routes)['{n}']) ?></strong> <span style="position:relative">free tools</span></a>
        <div class="ask-out hidden" data-ask-out aria-live="polite"></div>
        <p class="ask-try" data-ask-try>Try <?php foreach (['18% of 240', '5 ft 8 in cm', 'days until 1 June', '30% off 84', 'time in Tokyo'] as $t): ?><button type="button" data-ask-eg><?= e($t) ?></button><?php endforeach; ?></p>
      </div>
      <?php endif; ?>
    </div>
    <div class="desk-side" data-desk>
      <h2 data-desk-title>Good first picks</h2>
      <ul data-desk-list>
        <?php foreach (array_slice($popular, 0, 6) as $p): $ic = $cats[$p['category']]['icon'] ?? 'spark'; ?>
        <li class="tone-<?= wus_tone($ic) ?>"><a href="/<?= e($p['slug']) ?>"><?= wus_icon($ic, 'h-5 w-5') ?><span><?= e($p['nav']) ?></span></a></li>
        <?php endforeach; ?>
      </ul>
      <p data-desk-note>Tools you open or keep show up here, on this device only.</p>
    </div>
  </div>
</section>
<?php site_part('new'); ?>
<?php
  // Newest pages the site built by itself (autobuild/), newest first.
  $newItems = [];
  foreach (array_merge(glob(__DIR__ . '/storage/autobuild/tools/*.json') ?: [], glob(__DIR__ . '/storage/autobuild/guides/*.json') ?: []) as $nf) {
      $ns = json_decode((string) file_get_contents($nf), true);
      if (is_array($ns) && !empty($ns['slug']) && empty($ns['disabled'])) {
          if (wus_is_held(['slug' => $ns['slug'], 'auto' => true])) { continue; }
          $newItems[] = ['slug' => $ns['slug'], 'h1' => $ns['h1'], 'description' => $ns['description'], 'guide' => isset($ns['body']), 't' => filemtime($nf)];
      }
  }
  usort($newItems, static fn ($a, $b) => $b['t'] <=> $a['t']);
  $newItems = array_slice($newItems, 0, 6);
?>
<?php if ($newItems): ?>
<section class="section" aria-labelledby="new-title">
  <div class="section-head">
    <h2 id="new-title" class="section-title">New on Shehanly</h2>
    <a href="/feed.xml" class="text-sm font-semibold text-brand-600 hover:underline dark:text-brand-400">Follow new tools (RSS)</a>
  </div>
  <div class="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
    <?php foreach ($newItems as $ni): ?>
    <a href="/<?= e($ni['slug']) ?>" class="post-card"><p class="text-xs font-semibold uppercase tracking-wide text-brand-600 dark:text-brand-400"><?= $ni['guide'] ? 'New guide' : 'New tool' ?></p><h3><?= e($ni['h1']) ?></h3><p><?= e($ni['description']) ?></p></a>
    <?php endforeach; ?>
  </div>
</section>
<?php endif; ?>

<?php site_part('popular'); ?>
<section class="section" aria-labelledby="popular-title">
  <div class="section-head">
    <h2 id="popular-title" class="section-title">Popular tools</h2>
  </div>
  <div class="tool-list mt-4">
    <?php foreach (array_slice($popular, count($popular) >= 12 ? 6 : 0, 9) as $p) { wus_tool_card($p); } ?>
  </div>
</section>

<?php if ($showAds) { wus_ad('top'); } ?>

<?php site_part('categories'); ?>
<?php
  // The tool wall: what people come to do, and the categories that belong to it.
  $wall = [
      ['Files and documents', 'Convert, shrink, join and sign.', ['Document Converters', 'File Converters', 'Mac Tools'], 8],
      ['Photos, video and sound', 'Resize, trim and change formats.', ['Image Tools', 'Audio & Video'], 8],
      ['Work and business', 'Quotes, invoices, plans and marketing.', ['Business & Daily Tools', 'Marketing Tools', 'Social Media Tools', 'AI Tools', 'UAE Tools'], 8],
      ['Money and numbers', 'Loans, tax, margins and maths.', ['Finance Calculators', 'Calculators', 'Math Calculators', 'Unit Converters'], 8],
      ['Study', 'Flashcards, citations and grades.', ['Student Tools', 'Science Calculators', 'Text Tools'], 6],
      ['Code and websites', 'Format, decode, test and check.', ['Developer Utilities', 'InfoSec Tools', 'Privacy & Communication', 'Device Tests'], 6],
      ['Everyday life', 'Time, health, home and a coin to flip.', ['Time & Date', 'Health Calculators', 'Home & DIY', 'Generators & Pickers'], 6],
  ];
  $placed = array_merge(...array_column($wall, 2));
  foreach (array_keys($toolGroups) as $k) { if (!in_array($k, $placed, true)) { $wall[6][2][] = $k; } }
?>
<section id="tools" class="section scroll-mt-24" aria-labelledby="all-tools-title">
  <div class="section-head"><h2 id="all-tools-title" class="section-title">What are you working on?</h2><p class="wall-count"><strong><?= number_format((int) wus_tool_counts($routes)['{n}']) ?></strong> free tools in <?= count($toolGroups) ?> categories</p></div>
  <div class="wall">
    <?php foreach ($wall as $wi => [$wh, $wp, $wc, $wn]): $wc = array_values(array_filter($wc, static fn ($c) => isset($toolGroups[$c]))); if (!$wc) { continue; }
      $lists = array_map(static fn ($c) => array_values(wus_top_tools($toolGroups[$c], $wn)), $wc); $show = [];
      for ($n = 0; $n < $wn && count($show) < $wn; $n++) { foreach ($lists as $l) { if (isset($l[$n]) && count($show) < $wn) { $show[$l[$n]['slug']] = $l[$n]; } } } ?>
    <section class="bay bay-<?= $wi + 1 ?> tone-<?= $wi + 1 ?>" aria-labelledby="bay-<?= $wi ?>">
      <span class="bay-art" aria-hidden="true"><?= wus_icon(['file', 'image', 'case', 'coin', 'cap', 'code', 'clock'][$wi], '') ?></span>
      <h3 id="bay-<?= $wi ?>"><?= e($wh) ?></h3>
      <p class="bay-text"><?= e($wp) ?></p>
      <ul class="bay-tools">
        <?php foreach ($show as $t): ?><li><a href="/<?= e($t['slug']) ?>"><?= wus_icon($cats[$t['category']]['icon'] ?? 'spark', 'h-5 w-5') ?><span><?= e($t['nav']) ?></span></a></li><?php endforeach; ?>
      </ul>
      <p class="bay-cats"><?php foreach ($wc as $c): ?><a href="/<?= e($cats[$c]['slug']) ?>"><?= e($cats[$c]['nav']) ?> <span><?= count($toolGroups[$c]) ?></span></a><?php endforeach; ?></p>
    </section>
    <?php endforeach; ?>
  </div>
</section>
<?php if ($showAds) { wus_ad('after_tool'); } ?>

<?php if (!$is404 && in_array(env('SHOP_ENABLED', false), [true, 1, '1', 'true'], true)): ?>
<section class="promo" aria-labelledby="promo-title">
  <div class="promo-text">
    <h2 id="promo-title">Skip the blank spreadsheet</h2>
    <p>Ready-made workbooks for money, stock, staff, projects and menus. Type your numbers and the charts draw themselves.</p>
    <a class="promo-btn" href="/shop">See the templates</a>
  </div>
  <svg viewBox="0 0 520 300" aria-hidden="true"><path fill="#fff" d="M30 34h490v266H30z"/><path fill="#e9efed" d="M30 34h490v34H30z"/><path stroke="#d5dfdc" d="M30 102h490M30 136h490M30 170h490M30 204h490M30 238h490M30 272h490M112 68v232M194 68v232M276 68v232M358 68v232M440 68v232"/><path fill="#ffcb1f" d="M56 190h34v110H56z"/><path fill="#ff8f63" d="M138 160h34v140h-34z"/><path fill="#56d3aa" d="M220 176h34v124h-34z"/><path fill="#7cc6ff" d="M302 128h34v172h-34z"/><path fill="#ff9cc6" d="M384 112h34v188h-34z"/><path fill="#b9a7ff" d="M466 82h34v218h-34z"/><path fill="none" stroke="#10201e" stroke-width="5" stroke-linejoin="round" d="M73 172l82-30 82 14 82-46 82-16 82-30"/></svg>
</section>
<?php endif; ?>

<?php if (!$is404): ?>
<?php site_part('why'); ?>
<section class="section why" aria-labelledby="why-title">
  <h2 id="why-title" class="section-title">What you can count on</h2>
  <dl>
    <?php foreach ([
        ['No account', 'Every tool works as soon as the page opens. You are never asked for an email or a card.'],
        ['Your files stay with you', wus_tool_counts($routes)['{client}'] . ' of ' . wus_tool_counts($routes)['{n}'] . ' tools run inside your browser. The few that need a server say so on their page.'],
        ['No tricks', 'No watermark, no waiting page and no download button that turns out to be an advert.'],
        ['Phone, tablet or computer', 'Each tool is a normal web page with its own link, so you can save it or send it to someone.'],
    ] as [$h, $p]): ?>
    <div><dt><?= e($h) ?></dt><dd><?= e($p) ?></dd></div>
    <?php endforeach; ?>
  </dl>
</section>

<?php site_part('about'); ?>
<?php if (!empty($route['body'])): ?>
<section class="section prose-block">
  <h2 class="section-title">About Shehanly</h2>
  <?php foreach ($route['body'] as $para): ?><p><?= e($para) ?></p><?php endforeach; ?>
</section>
<?php endif; ?>

<?php site_part('guides'); ?>
<?php if ($latestPosts): ?>
<section class="section">
  <div class="section-head">
    <h2 class="section-title">Latest guides</h2>
    <a href="/blog" class="see-all">All guides <?= wus_icon('arrow', 'h-4 w-4') ?></a>
  </div>
  <div class="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
    <?php foreach ($latestPosts as $post): ?>
    <a href="/<?= e($post['slug']) ?>" class="post-card">
      <time datetime="<?= e($post['published']) ?>"><?= e(date('j M Y', strtotime((string) $post['published']))) ?></time>
      <h3><?= e($post['h1']) ?></h3>
      <p><?= e($post['description']) ?></p>
    </a>
    <?php endforeach; ?>
  </div>
</section>
<?php endif; ?>

<?php site_part('faq'); ?>
<div class="mx-auto max-w-3xl"><?php wus_faq($route['faq'] ?? []); ?></div>
<?php endif; ?>
<?php site_parts_end(); ?>

<?php if ($showAds) { wus_ad('bottom'); } ?>

<?php elseif ($isHub): /* ============================================= HUB */ ?>

<header class="page-head">
  <div class="flex items-start gap-4">
    <span class="tool-icon tool-icon-lg tool-icon-<?= e($cats[$route['hub']]['icon']) ?>"><?= wus_icon($cats[$route['hub']]['icon'], 'h-7 w-7') ?></span>
    <div>
      <h1 data-seo="h1" class="page-title"><?= e($route['h1']) ?></h1>
      <p data-seo="intro" class="page-intro"><?= e($route['intro']) ?></p>
    </div>
  </div>
</header>

<section class="section" aria-label="<?= e($route['nav']) ?>" data-filter-area>
  <?php if (count($hubTools) > 8): ?>
  <div class="hub-filter"><label for="hub-q">Find one of <?= count($hubTools) ?> tools</label><input id="hub-q" type="search" class="field" autocomplete="off" data-filter placeholder="Start typing a name"><p class="hint" data-filter-note role="status"></p></div>
  <?php endif; ?>
  <div class="tool-list<?= count($hubTools) > 100 ? ' tool-list-names' : '' ?>" data-filter-list>
    <?php foreach ($hubTools as $t): if (count($hubTools) > 100): /* long lists: names only, so the page stays light */ ?>
    <a href="/<?= e($t['slug']) ?>" class="tool-card"><span class="tool-card-title"><?= e($t['nav']) ?></span></a>
    <?php else: wus_tool_card($t); endif; endforeach; ?>
  </div>
</section>

<?php if ($showAds) { wus_ad('top'); } ?>

<?php if (!empty($route['body'])): ?>
<section class="section prose-block max-w-3xl">
  <?php foreach ($route['body'] as $para): ?><p><?= e($para) ?></p><?php endforeach; ?>
</section>
<?php endif; ?>

<section class="section">
  <h2 class="section-title">More free tools</h2>
  <div class="tool-list mt-4">
    <?php foreach ($toolGroups as $category => $items): if ($category === $route['hub']) continue; $c = $cats[$category]; ?>
    <a href="/<?= e($c['slug']) ?>" class="tool-card">
      <span class="tool-icon tool-icon-<?= e($c['icon']) ?>"><?= wus_icon($c['icon']) ?></span>
      <span class="min-w-0"><span class="tool-card-title"><?= e($c['nav']) ?></span><span class="tool-card-desc"><?= e(implode(', ', array_map(static fn ($i) => $i['nav'], array_slice($items, 0, 8)))) ?></span></span>
    </a>
    <?php endforeach; ?>
  </div>
</section>

<div class="max-w-3xl"><?php wus_faq($route['faq'] ?? []); ?></div>
<?php if ($showAds) { wus_ad('bottom'); } ?>

<?php elseif ($isStaticPage): /* ===================================== PAGE */ ?>

<div class="mx-auto max-w-3xl">
  <header class="page-head">
    <h1 data-seo="h1" class="page-title"><?= e($route['h1']) ?></h1>
    <p data-seo="intro" class="page-intro"><?= e($route['intro']) ?></p>
  </header>
  <?php if (!empty($route['body'])): ?>
  <section class="section prose-block" data-seo="body">
    <?php foreach ($route['body'] as $para): ?>
      <?php if (is_string($para)): ?><p><?= e($para) ?></p>
      <?php elseif (!empty($para['h2'])): ?><h2><?= e($para['h2']) ?></h2>
      <?php elseif (!empty($para['h3'])): ?><h3><?= e($para['h3']) ?></h3>
      <?php elseif (!empty($para['ul'])): ?><ul><?php foreach ($para['ul'] as $li): ?><li><?= e($li) ?></li><?php endforeach; ?></ul>
      <?php elseif (!empty($para['link']['href'])): ?><p><a class="font-semibold text-brand-600 hover:underline" href="<?= e($para['link']['href']) ?>"><?= e($para['link']['text'] ?? $para['link']['href']) ?></a></p>
      <?php endif; ?>
    <?php endforeach; ?>
    <?php if ($route['slug'] === 'contact'): ?>
    <p><a href="mailto:shehandinushan7@gmail.com" class="font-semibold text-brand-600 hover:underline">shehandinushan7@gmail.com</a></p>
    <?php endif; ?>
  </section>
  <?php endif; ?>
  <?php wus_faq($route['faq'] ?? []); ?>
</div>

<?php else: /* ========================================================= TOOL */ ?>

<div class="page-grid">
<div class="page-content">

<header class="page-head">
  <a href="<?= e(wus_category_url($route['category'])) ?>" class="cat-pill">
    <?= wus_icon($catMeta['icon'] ?? 'spark', 'h-3.5 w-3.5') ?> <?= e($catMeta['nav'] ?? $route['category']) ?>
  </a>
  <h1 data-seo="h1" class="page-title"><?= e($route['h1']) ?></h1>
  <p data-seo="intro" class="page-intro" data-clamp><?= e($route['intro']) ?></p>
  <button type="button" class="read-more" data-clamp-toggle hidden>Read more</button>
  <div class="byline">
    <span>By <a href="/shehan-dinushan">Shehan Dinushan</a><?php if (!empty($route['updated'])): ?> &middot; Updated <time datetime="<?= e($route['updated']) ?>"><?= e(date('j M Y', strtotime((string) $route['updated']))) ?></time><?php endif; ?></span>
    <span class="byline-badge"><?= in_array($route['slug'], WUS_SERVER_TOOLS, true) ? 'Secure server proxy' : 'Runs in your browser' ?></span>
  </div>
</header>

<div id="tool" class="scroll-mt-24"></div>
<section id="tool-root" data-slug="<?= e($route['slug']) ?>" class="tool-panel" aria-label="<?= e($route['nav']) ?>">
  <noscript><p class="text-sm text-amber-700 dark:text-amber-400">This tool needs JavaScript. The description above is served without it so the page stays readable.</p></noscript>
</section>

<div class="share-row no-print">
  <button type="button" class="btn btn-sm btn-pin" data-fav-toggle="<?= e($route['slug']) ?>" aria-pressed="false"><?= wus_icon('pin', 'h-4 w-4') ?> <span data-fav-label>Keep in My tools</span></button>
    <button type="button" class="btn btn-ghost btn-sm" data-share-copy><?= wus_icon('link', 'h-4 w-4') ?> Copy link</button>
  <a class="btn btn-ghost btn-sm" rel="nofollow noopener" target="_blank" href="https://wa.me/?text=<?= rawurlencode($route['nav'] . ' - free on Shehanly: ' . $canonical) ?>">WhatsApp</a>
  <button type="button" class="btn btn-ghost btn-sm" data-share-native><?= wus_icon('share', 'h-4 w-4') ?> Share</button>
</div>

<!-- "Did this tool work?" -> api/feedback.php + a GA4 event. Answers help decide what to fix next. -->
<section class="feedback no-print" data-feedback="<?= e($route['slug']) ?>" aria-labelledby="fb-title">
  <div data-fb-step="ask" class="flex flex-wrap items-center gap-3">
    <h2 id="fb-title" class="text-sm font-semibold text-slate-900 dark:text-white">Did this tool do what you needed?</h2>
    <div class="flex gap-2">
      <button type="button" class="btn btn-ghost btn-sm" data-fb-vote="up">&#128077; Yes</button>
      <button type="button" class="btn btn-ghost btn-sm" data-fb-vote="down">&#128078; Not really</button>
    </div>
  </div>
  <form data-fb-step="why" class="hidden" novalidate>
    <p class="text-sm font-semibold text-slate-900 dark:text-white">Sorry about that. What went wrong?</p>
    <div class="mt-2 flex flex-wrap gap-2" role="group" aria-label="What went wrong">
      <?php foreach (['It showed an error', 'The result was wrong', 'Too slow', 'Hard to use', 'Missing a feature', 'Something else'] as $why): ?>
      <button type="button" class="chip" data-fb-reason="<?= e($why) ?>" aria-pressed="false"><?= e($why) ?></button>
      <?php endforeach; ?>
    </div>
    <label class="label mt-3" for="fb-comment">Tell us more (optional, no personal details please)</label>
    <textarea id="fb-comment" class="field" rows="3" maxlength="600" placeholder="What were you trying to do? What happened?" style="min-height:5rem"></textarea>
    <div class="mt-2 flex gap-2"><button type="submit" class="btn btn-primary btn-sm">Send feedback</button><button type="button" class="btn btn-ghost btn-sm" data-fb-cancel>Cancel</button></div>
  </form>
  <p data-fb-step="thanks" class="hidden text-sm text-slate-600 dark:text-slate-400"></p>
</section>

<section id="related" class="next-tools scroll-mt-24">
  <div class="section-head">
    <h2 class="section-title">Next, you might need</h2>
    <a href="<?= e(wus_category_url($route['category'])) ?>" class="see-all">All <?= e($catMeta['nav'] ?? $route['category']) ?> <?= wus_icon('arrow', 'h-4 w-4') ?></a>
  </div>
  <div class="tool-list tool-list-2 mt-4">
    <?php foreach ($relatedTools as $rt) { wus_tool_card($rt); } ?>
  </div>
</section>

<?php if ($showAds) { wus_ad('after_tool'); } ?>

<?php if ($toolContent): ?>
<div class="section grid gap-8 lg:grid-cols-5">
  <section id="how-to" class="scroll-mt-24 lg:col-span-3">
    <?php
      // "PDF to Word converter", "image compressor", "UAE VAT calculator"
      $howName = preg_replace('/\s*\(.*\)\s*$/', '', (string) $route['h1']);
      if (!empty($route['kit'])) { // kit names are in Title Case: "BMI Calculator" -> "BMI calculator"
          $howName = preg_replace_callback('/\b(?!Celsius|Fahrenheit|Pomodoro)[A-Z][a-z]+\b/', static fn ($m) => strtolower($m[0]), $howName);
      } elseif (!preg_match('/^[A-Z0-9]{2,}\b/', $howName)) { $howName = lcfirst($howName); }
    ?>
    <h2 class="section-title"><?= e(preg_match('/^(add|build|check|compress|convert|create|crop|edit|extract|find|make|merge|remove|resize|rotate|sign|split|trim|turn|unlock|write)\b/i', $howName) ? 'How to ' . lcfirst($howName) : 'How to use the ' . $howName) ?></h2>
    <ol class="mt-4 space-y-3">
      <?php foreach ($toolContent['steps'] as $n => $step): ?>
      <li class="flex gap-3"><span class="step-num"><?= $n + 1 ?></span><span class="text-sm leading-relaxed text-slate-700 dark:text-slate-300"><?= e($step) ?></span></li>
      <?php endforeach; ?>
    </ol>
  </section>
  <section id="tips" class="scroll-mt-24 lg:col-span-2">
    <h2 class="section-title">Tips</h2>
    <ul class="mt-4 space-y-3">
      <?php foreach ($toolContent['tips'] as $tip): ?>
      <li class="tip text-sm leading-relaxed text-slate-700 dark:text-slate-300"><?= e($tip) ?></li>
      <?php endforeach; ?>
    </ul>
  </section>
</div>

<?php if ($showAds) { wus_ad('in_article'); } ?>

<section id="uses" class="section scroll-mt-24">
  <h2 class="section-title">What people use it for</h2>
  <ul class="mt-4 grid gap-3 sm:grid-cols-2">
    <?php foreach ($toolContent['uses'] as $use): ?>
    <li class="use-item"><?= wus_icon('check', 'h-5 w-5 flex-none text-brand-600 dark:text-brand-400') ?><span><?= e($use) ?></span></li>
    <?php endforeach; ?>
  </ul>
</section>
<?php endif; ?>

<?php if (!empty($explainer)): ?>
<section id="explained" class="section scroll-mt-24">
  <h2 class="section-title"><?= e($explainer['title']) ?></h2>
  <div class="mt-4 space-y-4 text-sm leading-relaxed text-slate-700 dark:text-slate-300">
    <?php foreach ($explainer['paragraphs'] as $para): ?>
    <p><?= e($para) ?></p>
    <?php endforeach; ?>
  </div>
  <?php if (!empty($explainer['example'])): ?>
  <h3 class="mt-6 font-semibold text-slate-900 dark:text-white"><?= e($explainer['example']['title']) ?></h3>
  <ul class="mt-3 space-y-2 text-sm leading-relaxed text-slate-700 dark:text-slate-300">
    <?php foreach ($explainer['example']['lines'] as $line): ?>
    <li class="tip"><?= e($line) ?></li>
    <?php endforeach; ?>
  </ul>
  <?php endif; ?>
</section>
<?php endif; ?>

<?php if ($toolGuides): ?>
<section class="section">
  <h2 class="section-title">Guides for this tool</h2>
  <div class="mt-4 grid gap-3 sm:grid-cols-2">
    <?php foreach ($toolGuides as $g): ?>
    <a href="/<?= e($g['slug']) ?>" class="post-card"><h3><?= e($g['h1']) ?></h3><p><?= e($g['description']) ?></p></a>
    <?php endforeach; ?>
  </div>
</section>
<?php endif; ?>

<?php wus_faq($route['faq'] ?? []); ?>

<?php if ($showAds) { wus_ad('bottom'); } ?>

</div>
<?php include __DIR__ . '/partials/rail.php'; ?>
</div>

<?php endif; ?>
</main>

<button type="button" class="to-top no-print" data-to-top aria-label="Back to top" hidden><svg class="h-5 w-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><path d="M12 19V5M5 12l7-7 7 7"/></svg></button>

<?php include __DIR__ . '/partials/footer.php'; ?>

<?php if ($isHome): $ics = $tns = []; foreach ($cats as $c) { $ics[$c['icon']] = wus_icon($c['icon'], 'h-5 w-5'); $tns[$c['icon']] = wus_tone($c['icon']); } ?>
<script>window.WUS_ICONS = <?= json_encode($ics, JSON_UNESCAPED_SLASHES | JSON_HEX_TAG) ?>; window.WUS_TONES = <?= json_encode($tns) ?>;</script>
<?php endif; ?>
<?php if ($isTool): ?>
<script>
  window.__SITE__ = <?= json_encode(['name' => $siteName, 'url' => $siteUrl], JSON_UNESCAPED_SLASHES) ?>;
  window.__ROUTES__ = <?= json_encode($clientRoutes, JSON_UNESCAPED_SLASHES | JSON_UNESCAPED_UNICODE) ?>;
  window.__SLUG__ = <?= json_encode($route['slug']) ?>;
</script>
<?php endif; ?>
<?php include __DIR__ . '/partials/scripts.php'; ?>
<?php if ($isTool): ?>
<?php if (in_array($route['slug'], ['qr-generator'], true)): ?>
<script src="/assets/vendor/qrcode.min.js" defer></script>
<?php endif; ?>
<?php if (in_array($route['slug'], ['barcode-generator'], true)): ?>
<script src="/assets/vendor/jsbarcode.min.js" defer></script>
<?php endif; ?>
<script type="module" src="/assets/js/app.js?v=<?= wus_js_version() ?>"></script>
<?php endif; ?>
</body>
</html>
