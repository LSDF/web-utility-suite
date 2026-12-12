<?php
/**
 * partials/breadcrumb.php - visible breadcrumb trail. Matches the
 * BreadcrumbList JSON-LD, which Google shows in place of the URL.
 * Expects: $crumbs = [[label, href|null], ...] (Home is added here)
 */
if (empty($crumbs)) { return; }
?>
<nav aria-label="Breadcrumb" class="breadcrumb">
  <ol>
    <li><a href="/">Home</a></li>
    <?php foreach ($crumbs as [$label, $href]): ?>
    <li><span aria-hidden="true">/</span><?php if ($href): ?><a href="<?= e($href) ?>"><?= e($label) ?></a><?php else: ?><span aria-current="page"><?= e($label) ?></span><?php endif; ?></li>
    <?php endforeach; ?>
  </ol>
</nav>
