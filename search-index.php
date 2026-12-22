<?php
/** search-index.php -> /search-index.js : tool list for the search box (see partials/scripts.php). */

declare(strict_types=1);
require_once __DIR__ . '/config/bootstrap.php';
require_once __DIR__ . '/config/layout.php';

header('Content-Type: text/javascript; charset=utf-8');
header('X-Robots-Tag: noindex');
header('Cache-Control: ' . (site_preview_draft() ? 'private, no-store' : 'public, max-age=86400'));
echo wus_search_script(wus_all_routes());
