<?php
declare(strict_types=1);
require_once __DIR__ . '/config/bootstrap.php';

$routes = wus_all_routes();

$path = parse_url($_SERVER['REQUEST_URI'] ?? '/', PHP_URL_PATH) ?? '/';
$slug = strtolower(preg_replace('/[^a-z0-9\-]/i', '', trim((string) $path, '/')));

if (!isset($routes[$slug]) || (($routes[$slug]['type'] ?? '') !== 'page')) {
    // Unknown guide: real 404 (rendered by index.php) instead of a soft redirect.
    require __DIR__ . '/index.php';
    exit;
}

$route = $routes[$slug];
$siteName = 'Shehanly';
$siteUrl = rtrim((string) env('SITE_URL', 'https://' . ($_SERVER['HTTP_HOST'] ?? 'localhost')), '/');
$canonical = $siteUrl . '/' . $route['slug'];

if (!function_exists('e')) {
    function e(?string $value): string
    {
        return htmlspecialchars((string) $value, ENT_QUOTES | ENT_SUBSTITUTE, 'UTF-8');
    }
}

function render_body_block($block): void
{
    if (is_string($block)) {
        echo '<p class="text-sm leading-relaxed text-slate-600 dark:text-slate-400">' . e($block) . '</p>';
        return;
    }
    if (!is_array($block)) {
        return;
    }
    if (!empty($block['h2'])) {
        echo '<h2 class="pt-2 text-xl font-semibold text-slate-900 dark:text-white">' . e((string) $block['h2']) . '</h2>';
        return;
    }
    if (!empty($block['h3'])) {
        echo '<h3 class="pt-1 text-lg font-semibold text-slate-900 dark:text-white">' . e((string) $block['h3']) . '</h3>';
        return;
    }
    if (!empty($block['ul']) && is_array($block['ul'])) {
        echo '<ul class="list-disc space-y-1 pl-5 text-sm leading-relaxed text-slate-600 dark:text-slate-400">';
        foreach ($block['ul'] as $li) {
            echo '<li>' . e((string) $li) . '</li>';
        }
        echo '</ul>';
        return;
    }
    if (!empty($block['link']) && is_array($block['link'])) {
        $href = (string) ($block['link']['href'] ?? '#');
        $text = (string) ($block['link']['text'] ?? $href);
        echo '<p class="text-sm"><a href="' . e($href) . '" class="font-medium text-brand-600 hover:underline">' . e($text) . '</a></p>';
    }
}

$groups = wus_nav_groups($routes);
$isBlogIndex = ($slug === 'blog');
$allPosts = wus_posts($routes);
$morePosts = array_slice(array_values(array_filter($allPosts, static fn ($p) => $p['slug'] !== $slug)), 0, 4);
require __DIR__ . '/partials/ad.php';

$isArticle = !empty($route['published']);
$schema = [
    '@context' => 'https://schema.org',
    '@type' => $isArticle ? 'BlogPosting' : 'WebPage',
    'headline' => $route['h1'],
    'name' => $route['h1'],
    'url' => $canonical,
    'description' => $route['description'],
];
if ($isArticle) {
    $schema['datePublished'] = $route['published'];
    $schema['author'] = ['@type' => 'Person', 'name' => 'Shehan Dinushan'];
    $schema['publisher'] = ['@type' => 'Organization', 'name' => $siteName, 'url' => $siteUrl . '/'];
    $schema['mainEntityOfPage'] = $canonical;
    $schema['dateModified'] = $route['updated'] ?? $route['published'];
    $schema['image'] = $siteUrl . '/assets/img/og/' . $route['slug'] . '.png';
    $schema['author']['url'] = $siteUrl . '/about';
}
$breadcrumb = [
    '@context' => 'https://schema.org',
    '@type' => 'BreadcrumbList',
    'itemListElement' => [
        ['@type' => 'ListItem', 'position' => 1, 'name' => 'Home', 'item' => $siteUrl . '/'],
        ['@type' => 'ListItem', 'position' => 2, 'name' => 'Blog', 'item' => $siteUrl . '/blog'],
        ['@type' => 'ListItem', 'position' => 3, 'name' => $route['nav'] ?? $route['h1'], 'item' => $canonical],
    ],
];
?>
<!DOCTYPE html>
<html lang="en" class="h-full scroll-smooth">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title><?= e($route['title']) ?></title>
<meta name="description" content="<?= e($route['description']) ?>">
<meta name="robots" content="index, follow, max-image-preview:large, max-snippet:-1">
<link rel="canonical" href="<?= e($canonical) ?>">
<meta property="og:type" content="article">
<meta property="og:site_name" content="<?= e($siteName) ?>">
<meta property="og:title" content="<?= e($route['title']) ?>">
<meta property="og:description" content="<?= e($route['description']) ?>">
<meta property="og:url" content="<?= e($canonical) ?>">
<meta name="twitter:card" content="summary_large_image">
<meta name="twitter:title" content="<?= e($route['title']) ?>">
<meta name="twitter:description" content="<?= e($route['description']) ?>">
<meta property="og:image" content="<?= e($siteUrl . '/assets/img/og/' . $route['slug'] . '.png') ?>">
<meta property="og:image:width" content="1200">
<meta property="og:image:height" content="630">
<meta name="twitter:image" content="<?= e($siteUrl . '/assets/img/og/' . $route['slug'] . '.png') ?>">
<?php if ($isArticle): ?>
<meta property="article:published_time" content="<?= e((string) $route['published']) ?>">
<meta property="article:author" content="Shehan Dinushan">
<?php endif; ?>
<script type="application/ld+json"><?= json_encode($schema, JSON_UNESCAPED_SLASHES) ?></script>
<script type="application/ld+json"><?= json_encode($breadcrumb, JSON_UNESCAPED_SLASHES) ?></script>
<meta name="theme-color" content="#0b1220">
<?php include __DIR__ . '/partials/head-common.php'; ?>
</head>
<body class="h-full bg-slate-50 text-slate-800 antialiased dark:bg-slate-950 dark:text-slate-200">
<div class="relative z-10 flex min-h-full">
<?php include __DIR__ . '/partials/sidebar.php'; ?>
<div class="flex min-w-0 flex-1 flex-col">
<?php include __DIR__ . '/partials/topbar.php'; ?>
<main id="main" class="mx-auto w-full max-w-5xl flex-1 px-4 py-8 sm:px-6 lg:px-8">
<header class="mb-6">
<p class="text-sm font-medium text-brand-600 dark:text-brand-400"><?= e($route['category'] ?? 'Guides') ?></p>
<h1 class="mt-1 text-3xl font-bold tracking-tight text-slate-900 dark:text-white sm:text-4xl"><?= e($route['h1']) ?></h1>
<p class="mt-3 max-w-3xl text-base leading-relaxed text-slate-600 dark:text-slate-400"><?= e($route['intro']) ?></p>
<?php if ($isArticle): ?>
<p class="mt-3 text-xs text-slate-500 dark:text-slate-400">By Shehan Dinushan &middot; <?= e(date('j F Y', strtotime((string) $route['published']))) ?></p>
<?php endif; ?>
</header>
<?php wus_ad('top'); ?>
<?php if ($isBlogIndex): ?>
<section class="mb-8 grid gap-4 sm:grid-cols-2">
<?php foreach ($allPosts as $i => $post): ?>
<a href="/<?= e($post['slug']) ?>" class="card block transition hover:-translate-y-0.5 hover:shadow-md">
<p class="text-xs text-slate-500 dark:text-slate-400"><?= e(date('j M Y', strtotime((string) $post['published']))) ?></p>
<h2 class="mt-1 text-base font-semibold text-slate-900 dark:text-white"><?= e($post['h1']) ?></h2>
<p class="mt-1 line-clamp-3 text-sm text-slate-600 dark:text-slate-400"><?= e($post['description']) ?></p>
</a>
<?php endforeach; ?>
<a href="/education-guides" class="card block transition hover:-translate-y-0.5 hover:shadow-md">
<p class="text-xs text-slate-500 dark:text-slate-400">Reference</p>
<h2 class="mt-1 text-base font-semibold text-slate-900 dark:text-white">Education guides: Excel, Word, PowerPoint and staying safe online</h2>
<p class="mt-1 text-sm text-slate-600 dark:text-slate-400">Everyday software skills plus how to spot phishing and protect your accounts.</p>
</a>
</section>
<?php else: ?>
<?php
  $blocks = $route['body'] ?? [];
  $adAt = $isArticle && count($blocks) > 8 ? (int) floor(count($blocks) / 2) : -1;
  // move the mid-article ad to the next heading so it never splits a paragraph from its list
  if ($adAt > 0) {
      for ($j = $adAt; $j < count($blocks); $j++) {
          if (is_array($blocks[$j]) && !empty($blocks[$j]['h2'])) { $adAt = $j; break; }
      }
  }
?>
<article class="mb-8 space-y-4">
<?php foreach ($blocks as $i => $block): ?>
<?php if ($i === $adAt) { wus_ad('in_article'); } ?>
<?php render_body_block($block); ?>
<?php endforeach; ?>
</article>
<?php endif; ?>
<?php if (!empty($route['faq'])): ?>
<section class="mt-10">
<h2 class="text-xl font-semibold text-slate-900 dark:text-white">Frequently asked questions</h2>
<dl class="mt-4 space-y-4">
<?php foreach ($route['faq'] as $qa): ?>
<div class="card">
<dt class="font-medium text-slate-900 dark:text-white"><?= e($qa[0]) ?></dt>
<dd class="mt-1 text-sm text-slate-600 dark:text-slate-400"><?= e($qa[1]) ?></dd>
</div>
<?php endforeach; ?>
</dl>
</section>
<?php endif; ?>
<?php if ($isArticle && $morePosts): ?>
<section class="mt-10">
<h2 class="text-xl font-semibold text-slate-900 dark:text-white">More guides</h2>
<div class="mt-4 grid gap-4 sm:grid-cols-2">
<?php foreach ($morePosts as $post): ?>
<a href="/<?= e($post['slug']) ?>" class="card block transition hover:-translate-y-0.5 hover:shadow-md">
<h3 class="font-semibold text-slate-900 dark:text-white"><?= e($post['h1']) ?></h3>
<p class="mt-1 line-clamp-2 text-sm text-slate-600 dark:text-slate-400"><?= e($post['description']) ?></p>
</a>
<?php endforeach; ?>
</div>
</section>
<?php endif; ?>
<?php wus_ad('bottom'); ?>
</main>
<?php include __DIR__ . '/partials/footer.php'; ?>
</div>
</div>
<script>
(function () {
  var d = document, html = d.documentElement;
  var bar = d.getElementById('sidebar'), back = d.querySelector('[data-sidebar-backdrop]');
  function open() { bar.classList.remove('-translate-x-full'); back.classList.remove('hidden'); }
  function close() { bar.classList.add('-translate-x-full'); back.classList.add('hidden'); }
  var o = d.querySelector('[data-sidebar-open]'), c = d.querySelector('[data-sidebar-close]');
  if (o) o.addEventListener('click', open);
  if (c) c.addEventListener('click', close);
  if (back) back.addEventListener('click', close);
  var t = d.querySelector('[data-theme-toggle]');
  if (t) t.addEventListener('click', function () {
    var dark = html.classList.toggle('dark');
    try { localStorage.setItem('wus-theme', dark ? 'dark' : 'light'); } catch (e) {}
  });
  var f = d.getElementById('tool-filter');
  if (f) f.addEventListener('input', function () {
    var term = f.value.trim().toLowerCase();
    d.querySelectorAll('#sidebar nav li').forEach(function (li) {
      li.classList.toggle('hidden', term !== '' && li.textContent.toLowerCase().indexOf(term) === -1);
    });
  });
})();
</script>
</body>
</html>
