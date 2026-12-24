<?php
declare(strict_types=1);
require_once __DIR__ . '/config/bootstrap.php';
require_once __DIR__ . '/config/layout.php';

$routes = wus_all_routes();

$path = parse_url($_SERVER['REQUEST_URI'] ?? '/', PHP_URL_PATH) ?? '/';
$slug = strtolower(preg_replace('/[^a-z0-9\-]/i', '', trim((string) $path, '/')));
wus_redirect_if_merged($slug);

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

/** Anchor for a heading: "Step 1: cost one portion" -> "step-1-cost-one-portion". */
function art_id(string $h): string
{
    return trim(substr((string) preg_replace('/[^a-z0-9]+/', '-', strtolower($h)), 0, 60), '-') ?: 'part';
}

function render_body_block($block): void
{
    if (is_string($block)) {
        echo '<p>' . e($block) . '</p>';
        return;
    }
    if (!is_array($block)) {
        return;
    }
    if (!empty($block['h2'])) {
        echo '<h2 id="' . e(art_id((string) $block['h2'])) . '">' . e((string) $block['h2']) . '</h2>';
        return;
    }
    if (!empty($block['h3'])) {
        echo '<h3>' . e((string) $block['h3']) . '</h3>';
        return;
    }
    if (!empty($block['ul']) && is_array($block['ul'])) {
        echo '<ul>';
        foreach ($block['ul'] as $li) {
            echo '<li>' . e((string) $li) . '</li>';
        }
        echo '</ul>';
        return;
    }
    if (!empty($block['table'])) { // first row is the header
        echo '<div style="overflow-x:auto"><table>';
        foreach ($block['table'] as $n => $cells) {
            $tag = $n === 0 ? 'th' : 'td';
            echo '<tr>';
            foreach ($cells as $c) { echo "<$tag>" . e((string) $c) . "</$tag>"; }
            echo '</tr>';
        }
        echo '</table></div>';
        return;
    }
    if (!empty($block['link']) && is_array($block['link'])) {
        $href = (string) ($block['link']['href'] ?? '#');
        $text = (string) ($block['link']['text'] ?? $href);
        echo '<p><a href="' . e($href) . '">' . e($text) . '</a></p>';
    }
}

$toolGroups = wus_tool_groups($routes);
$allRoutes = $routes;
$isHeld = wus_is_held($route);
if ($isHeld) { $GLOBALS['WUS_NO_ADS'] = true; }
$showAds = !$isHeld;
$toc = [];
$words = str_word_count((string) $route['intro']);
foreach ($slug === 'blog' ? [] : (array) ($route['body'] ?? []) as $b) {
    if (is_array($b) && !empty($b['h2'])) { $toc[] = [art_id((string) $b['h2']), (string) $b['h2']]; }
    $words += str_word_count(is_string($b) ? $b : implode(' ', (array) ($b['ul'] ?? [])));
}
if (count($toc) < 3) { $toc = []; }
$minutes = max(1, (int) round($words / 220));
$isBlogIndex = ($slug === 'blog');
$allPosts = array_values(array_filter(wus_posts($routes), static fn ($p) => !wus_is_held($p)));
$morePosts = array_slice(array_values(array_filter($allPosts, static fn ($p) => $p['slug'] !== $slug && !wus_is_held($p))), 0, 4);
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
    $schema['author'] = ['@type' => 'Person', '@id' => $siteUrl . '/shehan-dinushan#person', 'name' => 'Shehan Dinushan'];
    $schema['publisher'] = ['@type' => 'Organization', 'name' => $siteName, 'url' => $siteUrl . '/'];
    $schema['mainEntityOfPage'] = $canonical;
    $schema['dateModified'] = $route['updated'] ?? $route['published'];
    $schema['image'] = $siteUrl . '/assets/img/og/' . $route['slug'] . '.png';
    $schema['author']['url'] = $siteUrl . '/shehan-dinushan';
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
<title><?= e(wus_title($route['title'])) ?></title>
<meta name="description" content="<?= e(wus_meta_description($route['description'])) ?>">
<meta name="robots" content="<?= $isHeld ? 'noindex, follow' : 'index, follow, max-image-preview:large, max-snippet:-1' ?>">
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
<meta name="theme-color" content="#0b4241">
<?php include __DIR__ . '/partials/head-common.php'; ?>
</head>
<body class="min-h-full bg-slate-50 text-slate-800 antialiased dark:bg-slate-950 dark:text-slate-200 has-tone tone-<?= $isArticle ? crc32((string) $slug) % 7 + 1 : 1 ?>">
<a href="#main" class="sr-only focus:not-sr-only focus:absolute focus:z-50 focus:m-3 focus:rounded focus:bg-brand-600 focus:px-4 focus:py-2 focus:text-white">Skip to content</a>
<?php include __DIR__ . '/partials/topbar.php'; ?>
<main id="main" class="mx-auto w-full max-w-7xl px-4 pb-12 pt-5 sm:px-6 lg:px-8">
<?php
  $crumbs = $isBlogIndex ? [['Blog', null]] : [['Blog', '/blog'], [$route['nav'] ?? $route['h1'], null]];
  include __DIR__ . '/partials/breadcrumb.php';
?>
<div class="page-grid">
<div class="page-content">
<header class="page-head">
<h1 class="page-title"><?= e($route['h1']) ?></h1>
<p class="page-intro"><?= e($route['intro']) ?></p>
<?php if ($isArticle): ?>
<div class="byline"><span><?= !empty($route['auto_guide']) || !empty($route['ai_draft']) ? 'AI-assisted draft, published by' : 'By' ?> <a href="/shehan-dinushan">Shehan Dinushan</a> &middot; <time datetime="<?= e($route['published']) ?>"><?= e(date('j F Y', strtotime((string) $route['published']))) ?></time> &middot; <?= $minutes ?> min read</span></div>
<?php endif; ?>
</header>
<?php if ($showAds) { wus_ad('top'); } ?>
<?php if ($isBlogIndex): ?>
<section class="section grid gap-3 sm:grid-cols-2">
<?php foreach ($allPosts as $i => $post): ?>
<a href="/<?= e($post['slug']) ?>" class="post-card">
<time datetime="<?= e($post['published']) ?>"><?= e(date('j M Y', strtotime((string) $post['published']))) ?></time>
<h2><?= e($post['h1']) ?></h2>
<p><?= e($post['description']) ?></p>
</a>
<?php endforeach; ?>
<a href="/education-guides" class="post-card">
<time>Reference</time>
<h2>Education guides: Excel, Word, PowerPoint and staying safe online</h2>
<p>Everyday software skills plus how to spot phishing and protect your accounts.</p>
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
<?php if ($toc): ?>
<details class="toc-inline"><summary>What is in this guide</summary><ol><?php foreach ($toc as [$id, $label]): ?><li><a href="#<?= e($id) ?>"><?= e($label) ?></a></li><?php endforeach; ?></ol></details>
<?php endif; ?>
<article class="article-body section" data-read>
<?php foreach ($blocks as $i => $block): ?>
<?php if ($showAds && $i === $adAt) { wus_ad('in_article'); } ?>
<?php render_body_block($block); ?>
<?php endforeach; ?>
</article>
<?php endif; ?>
<?php if (!empty($route['faq'])): ?>
<section class="section">
<h2 class="section-title">Frequently asked questions</h2>
<div class="mt-4 space-y-3">
<?php foreach ($route['faq'] as $i => $qa): ?>
<details class="faq-item"<?= $i < 2 ? ' open' : '' ?>><summary><?= e($qa[0]) ?></summary><p><?= e($qa[1]) ?></p></details>
<?php endforeach; ?>
</div>
</section>
<?php endif; ?>
<?php if ($isArticle && $morePosts): ?>
<section class="section">
<h2 class="section-title">Keep reading</h2>
<div class="mt-4 grid gap-3 sm:grid-cols-2">
<?php foreach ($morePosts as $post): ?>
<a href="/<?= e($post['slug']) ?>" class="post-card"><h3><?= e($post['h1']) ?></h3><p><?= e($post['description']) ?></p></a>
<?php endforeach; ?>
</div>
</section>
<?php endif; ?>
<?php if ($showAds) { wus_ad('bottom'); } ?>
</div>
<?php include __DIR__ . '/partials/rail.php'; ?>
</div>
</main>
<button type="button" class="to-top no-print" data-to-top aria-label="Back to top" hidden><svg class="h-5 w-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><path d="M12 19V5M5 12l7-7 7 7"/></svg></button>
<?php include __DIR__ . '/partials/footer.php'; ?>
<?php include __DIR__ . '/partials/scripts.php'; ?>
</body>
</html>
