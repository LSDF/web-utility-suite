<?php
/**
 * partials/rail.php - right-hand column on tool pages (wide screens only).
 *   - "On this page" contents: jump links help readers and can show as
 *     sitelinks in Google results
 *   - one sticky, labelled ad unit (ADSENSE_SLOT_SIDEBAR), well away from
 *     the tool's buttons
 *   - popular tools for internal linking
 * Below the xl breakpoint the rail is hidden and the in-content ads carry on.
 *
 * Expects: $toc (list of [id, label]), $routes, $route, $showAds
 */
$popular = [];
foreach (['pdf-to-word', 'qr-generator', 'uae-vat-calculator', 'uae-gratuity-calculator', 'password-generator', 'json-formatter', 'word-counter'] as $p) {
    if (isset($routes[$p]) && $p !== ($route['slug'] ?? '')) { $popular[] = $routes[$p]; }
    if (count($popular) >= 5) { break; }
}
?>
<aside class="page-rail" aria-label="On this page">
  <div class="rail-sticky">
    <?php if (!empty($toc)): ?>
    <nav class="rail-box" aria-label="Contents">
      <p class="rail-title">On this page</p>
      <ul>
        <?php foreach ($toc as [$id, $label]): ?>
        <li><a href="#<?= e($id) ?>"><?= e($label) ?></a></li>
        <?php endforeach; ?>
      </ul>
    </nav>
    <?php endif; ?>

    <?php if (!empty($showAds)) { wus_ad('sidebar'); } ?>

    <?php if ($popular): ?>
    <nav class="rail-box" aria-label="Popular tools">
      <p class="rail-title">Popular tools</p>
      <ul>
        <?php foreach ($popular as $p): ?>
        <li><a href="/<?= e($p['slug']) ?>"><?= e($p['nav']) ?></a></li>
        <?php endforeach; ?>
      </ul>
    </nav>
    <?php endif; ?>
  </div>
</aside>
