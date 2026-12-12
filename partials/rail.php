<?php
/**
 * partials/rail.php - right-hand column on tool pages and blog posts
 * (screens 1024px and wider).
 *   - "On this page" contents: jump links help readers and can show as
 *     sitelinks in Google results
 *   - one sticky, labelled 300x600 ad unit (ADSENSE_SLOT_SIDEBAR), well away
 *     from the tool's buttons
 *   - popular tools for internal linking
 * Below the lg breakpoint the rail is hidden and the in-content ads carry on.
 *
 * Expects: $toc (list of [id, label]), $routes, $route, $showAds
 */
$railTools = [];
foreach (wus_popular_slugs() as $p) {
    if (isset($routes[$p]) && $p !== ($route['slug'] ?? '')) { $railTools[] = $routes[$p]; }
    if (count($railTools) >= 6) { break; }
}
?>
<aside class="page-rail" aria-label="Sidebar">
  <div class="rail-sticky">
    <?php if (!empty($toc)): ?>
    <nav class="rail-box" aria-label="On this page">
      <p class="rail-title">On this page</p>
      <ul>
        <?php foreach ($toc as [$id, $label]): ?>
        <li><a href="#<?= e($id) ?>"><?= e($label) ?></a></li>
        <?php endforeach; ?>
      </ul>
    </nav>
    <?php endif; ?>

    <?php if (!empty($showAds)) { wus_ad('sidebar'); } ?>

    <?php if ($railTools): ?>
    <nav class="rail-box" aria-label="Popular tools">
      <p class="rail-title">Popular tools</p>
      <ul>
        <?php foreach ($railTools as $p): $ic = wus_categories()[$p['category']]['icon'] ?? 'spark'; ?>
        <li><a href="/<?= e($p['slug']) ?>" class="rail-link"><span class="tool-icon tool-icon-xs tool-icon-<?= e($ic) ?>"><?= wus_icon($ic, 'h-3.5 w-3.5') ?></span><?= e($p['nav']) ?></a></li>
        <?php endforeach; ?>
      </ul>
    </nav>
    <?php endif; ?>
  </div>
</aside>
