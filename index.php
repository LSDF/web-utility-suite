<?php
/**
 * index.php - SEO shell for the Web Utility Suite SPA
 * ---------------------------------------------------------------------------
 * .htaccess routes every non-file request here. We resolve the requested slug
 * server side and emit the correct <title>, meta description, canonical URL,
 * Open Graph / Twitter tags and JSON-LD BEFORE a single byte of JavaScript
 * runs, so Googlebot, Bingbot, Slack, WhatsApp and X all read real metadata.
 *
 * The browser then boots assets/js/app.js which takes over navigation with
 * history.pushState() - no reloads, but every tool keeps its own indexable URL.
 */

declare(strict_types=1);

require_once __DIR__ . '/config/bootstrap.php';

$routes = require __DIR__ . '/config/routes.php';

/* ---------------------------------------------------------------- routing */

$path = parse_url($_SERVER['REQUEST_URI'] ?? '/', PHP_URL_PATH) ?? '/';
$slug = trim((string) $path, '/');
$slug = strtolower(preg_replace('/[^a-z0-9\-]/i', '', $slug));

$isHome = ($slug === '');
$is404 = false;
$routeKey = $isHome ? 'home' : $slug;

if (!isset($routes[$routeKey])) {
    $is404 = true;
    $routeKey = 'home';
    http_response_code(404);
}

$route = $routes[$routeKey];
$isStaticPage = ($route['type'] ?? 'tool') === 'page';

/* ------------------------------------------------------------ SEO values */

$siteName = 'Shehanly';
$siteUrl = rtrim((string) env('SITE_URL', 'https://' . ($_SERVER['HTTP_HOST'] ?? 'localhost')), '/');
$canonical = $siteUrl . ($route['slug'] === '' ? '/' : '/' . $route['slug']);

$title = $is404
    ? 'Page not found (404) | ' . $siteName
    : $route['title'];

$description = $is404
    ? 'That tool does not exist. Browse the full catalogue of free developer, security and business utilities instead.'
    : $route['description'];

$ogImage = $siteUrl . '/assets/img/og/' . ($route['slug'] === '' ? 'home' : $route['slug']) . '.png';

if (!function_exists('e')) {
    function e(?string $value): string
    {
        return htmlspecialchars((string) $value, ENT_QUOTES | ENT_SUBSTITUTE, 'UTF-8');
    }
}

/* --------------------------------------------------------- sidebar groups */

$allRoutes = wus_all_routes();
$groups = wus_nav_groups($allRoutes);
$latestPosts = wus_posts($allRoutes, 6);

/* Tool cards: only interactive tools (static pages and guides excluded). */
$toolOnlyGroups = [];
foreach ($routes as $item) {
    if (empty($item['category']) || ($item['type'] ?? 'tool') === 'page' || $item['category'] === 'Guides') {
        continue;
    }
    $toolOnlyGroups[$item['category']][] = $item;
}

/* Tool cards on the homepage should not include Company pages like About
   or Contact - those are reached from the sidebar and footer instead. */
$toolGroups = $toolOnlyGroups;
require __DIR__ . '/partials/ad.php';
$showAds = !$is404 && ($route['category'] ?? '') !== 'Company';

/* ------------------------------------------------------------- structured */

$breadcrumb = [
    '@context' => 'https://schema.org',
    '@type' => 'BreadcrumbList',
    'itemListElement' => [
        ['@type' => 'ListItem', 'position' => 1, 'name' => 'Home', 'item' => $siteUrl . '/'],
    ],
];
if (!$isHome && !$is404) {
    $breadcrumb['itemListElement'][] = [
        '@type' => 'ListItem',
        'position' => 2,
        'name' => $route['category'],
        'item' => $siteUrl . '/#' . strtolower(str_replace(' ', '-', (string) $route['category'])),
    ];
    $breadcrumb['itemListElement'][] = [
        '@type' => 'ListItem',
        'position' => 3,
        'name' => $route['nav'],
        'item' => $canonical,
    ];
}

$appSchema = [
    '@context' => 'https://schema.org',
    '@type' => $isHome ? 'WebSite' : 'SoftwareApplication',
    'name' => $isHome ? $siteName : $route['h1'],
    'url' => $canonical,
    'description' => $description,
    'applicationCategory' => 'UtilitiesApplication',
    'operatingSystem' => 'Any (web browser)',
    'offers' => ['@type' => 'Offer', 'price' => '0', 'priceCurrency' => 'USD'],
];

$faqSchema = null;
if (!empty($route['faq'])) {
    $faqSchema = ['@context' => 'https://schema.org', '@type' => 'FAQPage', 'mainEntity' => []];
    foreach ($route['faq'] as $qa) {
        $faqSchema['mainEntity'][] = [
            '@type' => 'Question',
            'name' => $qa[0],
            'acceptedAnswer' => ['@type' => 'Answer', 'text' => $qa[1]],
        ];
    }
}

/* ---------------------------------------------- metadata handed to the SPA */

$clientRoutes = [];
foreach ($routes as $key => $item) {
    $clientRoutes[$item['slug']] = [
        'slug' => $item['slug'],
        'nav' => $item['nav'],
        'category' => $item['category'],
        'title' => $item['title'],
        'h1' => $item['h1'],
        'description' => $item['description'],
        'intro' => $item['intro'],
        'faq' => $item['faq'],
    ];
}
?>
<!DOCTYPE html>
<html lang="en" class="h-full scroll-smooth dark">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<meta name="theme-color" content="#0b1220">

<title><?= e($title) ?></title>
<meta name="description" content="<?= e($description) ?>">
<?php if (!empty($route['keywords'])): ?>
<meta name="keywords" content="<?= e($route['keywords']) ?>">
<?php endif; ?>
<meta name="robots" content="<?= $is404 ? 'noindex, follow' : 'index, follow, max-image-preview:large, max-snippet:-1' ?>">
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
<meta property="og:locale" content="en_US">

<!-- Twitter / X -->
<meta name="twitter:card" content="summary_large_image">
<meta name="twitter:title" content="<?= e($title) ?>">
<meta name="twitter:description" content="<?= e($description) ?>">
<meta name="twitter:image" content="<?= e($ogImage) ?>">

<link rel="alternate" type="application/xml" href="/sitemap.xml">

<script type="application/ld+json"><?= json_encode($appSchema, JSON_UNESCAPED_SLASHES) ?></script>
<script type="application/ld+json"><?= json_encode($breadcrumb, JSON_UNESCAPED_SLASHES) ?></script>
<?php if ($faqSchema): ?>
<script type="application/ld+json"><?= json_encode($faqSchema, JSON_UNESCAPED_SLASHES) ?></script>
<?php endif; ?>

<?php include __DIR__ . '/partials/head-common.php'; ?>
</head>

<body class="h-full bg-slate-50 text-slate-800 antialiased dark:bg-slate-950 dark:text-slate-200">

<a href="#main" class="sr-only focus:not-sr-only focus:absolute focus:z-50 focus:m-3 focus:rounded focus:bg-brand-600 focus:px-4 focus:py-2 focus:text-white">Skip to content</a>

<div class="relative z-10 flex min-h-full">

<?php include __DIR__ . '/partials/sidebar.php'; ?>

<div class="flex min-w-0 flex-1 flex-col">

<?php include __DIR__ . '/partials/topbar.php'; ?>

<main id="main" class="mx-auto w-full max-w-5xl flex-1 px-4 py-8 sm:px-6 lg:px-8">

<!-- Server rendered, crawlable content. app.js updates it on pushState. -->
<header class="mb-6">
<p data-seo="category" class="text-sm font-medium text-brand-600 dark:text-brand-400"><?= e($route['category'] ?? 'All tools') ?></p>
<h1 data-seo="h1" class="mt-1 text-3xl font-bold tracking-tight text-slate-900 dark:text-white sm:text-4xl"><?= e($is404 ? 'Page not found' : $route['h1']) ?></h1>
<p data-seo="intro" class="mt-3 max-w-3xl text-base leading-relaxed text-slate-600 dark:text-slate-400"><?= e($is404 ? 'The URL you followed does not match any tool in this suite. Pick one from the sidebar to continue.' : $route['intro']) ?></p>
</header>

<?php if ($showAds) { wus_ad('top'); } ?>

<?php if ($isHome && !$is404): ?>
<!-- Hero: quick visual intro with an illustration -->
<section class="relative mb-8 overflow-hidden rounded-2xl border border-slate-200 bg-gradient-to-br from-brand-50 via-white to-white shadow-sm dark:border-slate-800 dark:from-slate-900 dark:via-slate-950 dark:to-slate-950">
<div class="pointer-events-none absolute -right-24 -top-24 h-72 w-72 rounded-full bg-brand-200/40 blur-3xl dark:bg-brand-500/10" aria-hidden="true"></div>
<div class="pointer-events-none absolute -bottom-24 -left-16 h-72 w-72 rounded-full bg-brand-100/50 blur-3xl dark:bg-brand-700/10" aria-hidden="true"></div>
<div class="relative grid items-center gap-8 p-6 sm:grid-cols-2 sm:p-10">
<div>
<span class="inline-flex items-center gap-1.5 rounded-full border border-brand-200 bg-brand-50 px-3 py-1 text-xs font-medium text-brand-700 dark:border-brand-800 dark:bg-brand-900/40 dark:text-brand-300">
<svg class="h-3.5 w-3.5" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M12 2l2.5 6.5L21 11l-6.5 2.5L12 20l-2.5-6.5L3 11l6.5-2.5z"></path></svg>
15 free tools, no sign-up required
</span>
<h2 class="mt-4 text-2xl font-bold text-slate-900 dark:text-white sm:text-3xl">All your everyday tools, in one place</h2>
<p class="mt-3 text-sm leading-relaxed text-slate-600 dark:text-slate-400">Convert files, encode data, generate codes and inspect tokens - fifteen free utilities that load instantly, keep your data private and never ask you to sign up.</p>
</div>
<img src="/assets/img/home/hero.svg" alt="Illustration of the Web Utility Suite tool categories" class="mx-auto w-full max-w-sm drop-shadow-lg" loading="eager" width="480" height="360">
</div>
</section>

<!-- Quick stats strip -->
<section class="mb-8 grid grid-cols-2 gap-4 sm:grid-cols-4">
<div class="rounded-xl border border-slate-200 bg-white p-4 text-center dark:border-slate-800 dark:bg-slate-900">
<p class="text-2xl font-bold text-brand-600 dark:text-brand-400">15</p>
<p class="mt-1 text-xs text-slate-500 dark:text-slate-400">Free tools</p>
</div>
<div class="rounded-xl border border-slate-200 bg-white p-4 text-center dark:border-slate-800 dark:bg-slate-900">
<p class="text-2xl font-bold text-brand-600 dark:text-brand-400">0</p>
<p class="mt-1 text-xs text-slate-500 dark:text-slate-400">Sign-ups needed</p>
</div>
<div class="rounded-xl border border-slate-200 bg-white p-4 text-center dark:border-slate-800 dark:bg-slate-900">
<p class="text-2xl font-bold text-brand-600 dark:text-brand-400">9</p>
<p class="mt-1 text-xs text-slate-500 dark:text-slate-400">Run in your browser</p>
</div>
<div class="rounded-xl border border-slate-200 bg-white p-4 text-center dark:border-slate-800 dark:bg-slate-900">
<p class="text-2xl font-bold text-brand-600 dark:text-brand-400">100%</p>
<p class="mt-1 text-xs text-slate-500 dark:text-slate-400">Free, always</p>
</div>
</section>

<!-- Quick trust signals, each with a small original inline icon -->
<section class="mb-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
<div class="card transition hover:-translate-y-0.5 hover:shadow-md">
<span class="inline-flex h-10 w-10 items-center justify-center rounded-lg bg-brand-100 text-brand-600 dark:bg-brand-900/50 dark:text-brand-400">
<svg class="h-5 w-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" aria-hidden="true">
<circle cx="12" cy="12" r="9"></circle>
<path d="M8.5 12.5l2.5 2.5 5-5"></path>
</svg>
</span>
<h2 class="mt-3 text-base font-semibold text-slate-900 dark:text-white">No sign-up, ever</h2>
<p class="mt-1 text-sm text-slate-600 dark:text-slate-400">Every tool works the moment the page loads. There is no account to create and nothing to remember a password for.</p>
</div>
<div class="card transition hover:-translate-y-0.5 hover:shadow-md">
<span class="inline-flex h-10 w-10 items-center justify-center rounded-lg bg-brand-100 text-brand-600 dark:bg-brand-900/50 dark:text-brand-400">
<svg class="h-5 w-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" aria-hidden="true">
<rect x="5" y="11" width="14" height="9" rx="2"></rect>
<path d="M8 11V7a4 4 0 018 0v4"></path>
</svg>
</span>
<h2 class="mt-3 text-base font-semibold text-slate-900 dark:text-white">Privacy by design</h2>
<p class="mt-1 text-sm text-slate-600 dark:text-slate-400">Nine of the fifteen tools run entirely in your browser. The rest proxy through this domain so a provider key never reaches client-side code.</p>
</div>
<div class="card transition hover:-translate-y-0.5 hover:shadow-md">
<span class="inline-flex h-10 w-10 items-center justify-center rounded-lg bg-brand-100 text-brand-600 dark:bg-brand-900/50 dark:text-brand-400">
<svg class="h-5 w-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" aria-hidden="true">
<path d="M12 4l1.8 4.6L18 10l-4.2 1.4L12 16l-1.8-4.6L6 10l4.2-1.4z"></path>
</svg>
</span>
<h2 class="mt-3 text-base font-semibold text-slate-900 dark:text-white">Free, funded by light ads</h2>
<p class="mt-1 text-sm text-slate-600 dark:text-slate-400">No subscriptions or paywalls. Clearly labelled advertising covers hosting so every tool stays free to use.</p>
</div>
<div class="card transition hover:-translate-y-0.5 hover:shadow-md">
<span class="inline-flex h-10 w-10 items-center justify-center rounded-lg bg-brand-100 text-brand-600 dark:bg-brand-900/50 dark:text-brand-400">
<svg class="h-5 w-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" aria-hidden="true">
<rect x="3" y="4" width="18" height="12" rx="1.5"></rect>
<path d="M8 20h8M12 16v4"></path>
</svg>
</span>
<h2 class="mt-3 text-base font-semibold text-slate-900 dark:text-white">Works on any device</h2>
<p class="mt-1 text-sm text-slate-600 dark:text-slate-400">Every tool is a normal web page with a real URL, so it works the same on a phone, a locked-down work laptop or a tablet.</p>
</div>
</section>
<?php endif; ?>

<?php if (!empty($route['body'])): ?>
<section class="mb-8 space-y-4">
<?php foreach ($route['body'] as $para): ?>
<p class="text-sm leading-relaxed text-slate-600 dark:text-slate-400"><?= e($para) ?></p>
<?php endforeach; ?>
<?php if ($route['slug'] === 'contact'): ?>
<p class="text-sm">
<a href="mailto:shehandinushan7@gmail.com" class="font-medium text-brand-600 hover:underline">shehandinushan7@gmail.com</a>
</p>
<?php endif; ?>
</section>
<?php endif; ?>

<?php if (!$isStaticPage): ?>
<!-- The interactive tool is mounted here by the matching JS module -->
<section id="tool-root" data-slug="<?= e($route['slug']) ?>" class="card">
<noscript>
<p class="text-sm text-amber-700 dark:text-amber-400">
This tool needs JavaScript. The description above is served without it so the page stays indexable.
</p>
</noscript>
</section>
<?php if ($showAds) { wus_ad('after_tool'); } ?>
<?php endif; ?>

<?php if ($isHome && !$is404): ?>
<section class="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
<?php foreach ($toolGroups as $category => $items): ?>
<?php foreach ($items as $item): ?>
<a href="/<?= e($item['slug']) ?>" data-spa class="card block transition hover:-translate-y-0.5 hover:border-brand-300 hover:shadow-lg dark:hover:border-brand-700">
<p class="text-xs font-semibold uppercase tracking-wide text-brand-600 dark:text-brand-400"><?= e($category) ?></p>
<h2 class="mt-1 text-lg font-semibold text-slate-900 dark:text-white"><?= e($item['nav']) ?></h2>
<p class="mt-2 line-clamp-3 text-sm text-slate-600 dark:text-slate-400"><?= e($item['description']) ?></p>
</a>
<?php endforeach; ?>
<?php endforeach; ?>
</section>

<?php if ($latestPosts): ?>
<section class="mt-12">
<div class="flex items-baseline justify-between gap-4">
<h2 class="text-xl font-semibold text-slate-900 dark:text-white">Latest guides</h2>
<a href="/blog" class="text-sm font-medium text-brand-600 hover:underline dark:text-brand-400">All guides &rarr;</a>
</div>
<div class="mt-4 grid gap-4 sm:grid-cols-2">
<?php foreach ($latestPosts as $post): ?>
<a href="/<?= e($post['slug']) ?>" class="card block transition hover:-translate-y-0.5 hover:shadow-md">
<p class="text-xs text-slate-500 dark:text-slate-400"><?= e(date('j M Y', strtotime((string) $post['published']))) ?></p>
<h3 class="mt-1 font-semibold text-slate-900 dark:text-white"><?= e($post['h1']) ?></h3>
<p class="mt-1 line-clamp-2 text-sm text-slate-600 dark:text-slate-400"><?= e($post['description']) ?></p>
</a>
<?php endforeach; ?>
</div>
</section>
<?php endif; ?>
<?php endif; ?>

<?php if (!$isHome && !$isStaticPage && !$is404): ?>
<?php
  $related = [];
  foreach ($allRoutes as $r) {
      if (!empty($r['published']) && strpos((string) $r['slug'], (string) $route['slug']) === 0) { $related[] = $r; }
  }
?>
<?php if ($related): ?>
<section class="mt-10">
<h2 class="text-xl font-semibold text-slate-900 dark:text-white">Guide for this tool</h2>
<ul class="mt-3 space-y-2">
<?php foreach ($related as $r): ?>
<li><a href="/<?= e($r['slug']) ?>" class="font-medium text-brand-600 hover:underline dark:text-brand-400"><?= e($r['h1']) ?></a></li>
<?php endforeach; ?>
</ul>
</section>
<?php endif; ?>
<?php endif; ?>

<!-- FAQ: rendered server side for the FAQPage rich result -->
<section data-seo="faq" class="mt-10 <?= empty($route['faq']) ? 'hidden' : '' ?>">
<h2 class="text-xl font-semibold text-slate-900 dark:text-white">Frequently asked questions</h2>
<dl class="mt-4 space-y-4">
<?php foreach (($route['faq'] ?? []) as $qa): ?>
<div class="card">
<dt class="font-medium text-slate-900 dark:text-white"><?= e($qa[0]) ?></dt>
<dd class="mt-1 text-sm text-slate-600 dark:text-slate-400"><?= e($qa[1]) ?></dd>
</div>
<?php endforeach; ?>
</dl>
</section>

<?php if ($showAds) { wus_ad('bottom'); } ?>

</main>

<?php include __DIR__ . '/partials/footer.php'; ?>
</div>
</div>

<script>
  window.__SITE__ = <?= json_encode(['name' => $siteName, 'url' => $siteUrl], JSON_UNESCAPED_SLASHES) ?>;
  window.__ROUTES__ = <?= json_encode($clientRoutes, JSON_UNESCAPED_SLASHES | JSON_UNESCAPED_UNICODE) ?>;
  window.__SLUG__ = <?= json_encode($route['slug']) ?>;
</script>

<!-- Third party generators, loaded once, zero server cost -->
<script src="https://cdn.jsdelivr.net/npm/qrcode@1.4.4/build/qrcode.min.js" defer></script>
<script src="https://cdn.jsdelivr.net/npm/jsbarcode@3.11.6/dist/JsBarcode.all.min.js" defer></script>
<script type="module" src="/assets/js/app.js"></script>
</body>
</html>
