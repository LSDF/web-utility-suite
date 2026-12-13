<?php
/**
 * sitemap.php - served as /sitemap.xml by the .htaccess rewrite.
 * Generated from config/routes.php so a new tool is indexed automatically.
 */

declare(strict_types=1);
require_once __DIR__ . '/config/bootstrap.php';
require_once __DIR__ . '/config/layout.php';

$routes = array_replace(wus_all_routes(), wus_hub_routes()); // tools, pages, posts + category hubs
$siteUrl = rtrim((string) env('SITE_URL', 'https://' . ($_SERVER['HTTP_HOST'] ?? 'localhost')), '/');
$today = gmdate('Y-m-d');
$contentUpdated = '2026-12-12'; // bump when tool pages get new content

$toolGuides = require __DIR__ . '/config/tool-guides.php';
foreach ($routes as $k => $r) {
    if (!empty($toolGuides[$r['slug'] ?? '']['updated'])) { $routes[$k]['updated'] = $toolGuides[$r['slug']]['updated']; }
}

function e_xml(string $v): string { return htmlspecialchars($v, ENT_XML1); }

header('Content-Type: application/xml; charset=utf-8');
header('Cache-Control: public, max-age=3600');

echo '<?xml version="1.0" encoding="UTF-8"?>' . "\n";
?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
<?php foreach ($routes as $route): ?>
  <url>
    <loc><?= htmlspecialchars($siteUrl . ($route['slug'] === '' ? '/' : '/' . $route['slug']), ENT_XML1) ?></loc>
    <lastmod><?= e_xml((string) ($route['updated'] ?? $route['published'] ?? $contentUpdated)) ?></lastmod>
    <changefreq><?= $route['slug'] === '' ? 'daily' : 'weekly' ?></changefreq>
    <priority><?= $route['slug'] === '' ? '1.0' : ((($route['type'] ?? '') === 'hub') ? '0.9' : '0.8') ?></priority>
  </url>
<?php endforeach; ?>
</urlset>
