<?php
/**
 * partials/scripts.php - data for the header search and the shared chrome
 * script (menu, search, theme, recently used tools). Used on every page.
 * The search data is a separate cached file (/search-index.js), so it is
 * downloaded once instead of inside every page. Expects: $allRoutes
 */
$searchScript = wus_search_script($allRoutes);
?>
<?php if (site_preview_draft()): /* a private preview must not touch the public cached file */ ?>
<script><?= $searchScript ?></script>
<?php else: ?>
<script src="/search-index.js?v=<?= substr(md5($searchScript), 0, 10) ?>" defer></script>
<?php endif; ?>
<script src="/assets/js/chrome.js?v=<?= wus_js_version() ?>" defer></script>
<?php if (!empty($isHome)): ?><script src="/assets/js/ask.js?v=<?= wus_js_version() ?>" defer></script><?php endif; ?>
<?php /* Fetch the next page while the visitor is hovering over / pressing its link (browsers that support it). */ ?>
<script type="speculationrules">{"prefetch":[{"where":{"and":[{"href_matches":"/*"},{"not":{"href_matches":["/admin*","/account*","/sell*","/shop*","/api/*","/*\\?*","/*.xml"]}},{"not":{"selector_matches":"[download],[target=_blank],[rel~=nofollow]"}}]},"eagerness":"moderate"}]}</script>
