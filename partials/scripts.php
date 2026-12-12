<?php
/**
 * partials/scripts.php - data for the header search and the shared chrome
 * script (menu, search, theme, recently used tools). Used on every page.
 * Expects: $allRoutes
 */
?>
<script>window.__TOOLS__ = <?= json_encode(wus_search_index($allRoutes), JSON_UNESCAPED_SLASHES | JSON_UNESCAPED_UNICODE) ?>;</script>
<script src="/assets/js/chrome.js?v=<?= (int) (@filemtime(WUS_ROOT . '/assets/js/chrome.js') ?: 1) ?>" defer></script>
