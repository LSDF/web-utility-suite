<?php
/**
 * sitemap.php - served as /sitemap.xml by the .htaccess rewrite.
 * Generated from config/routes.php so a new tool is indexed automatically.
 */

declare(strict_types=1);
require_once __DIR__ . '/config/bootstrap.php';
require_once __DIR__ . '/config/layout.php';

$routes = array_replace(wus_all_routes(), wus_hub_routes()); // tools, pages, posts + category hubs
$routes = array_filter($routes, static fn ($r) => !wus_is_held($r)); // noindex pages do not belong in a sitemap
$siteUrl = rtrim((string) env('SITE_URL', 'https://' . ($_SERVER['HTTP_HOST'] ?? 'localhost')), '/');
$today = gmdate('Y-m-d');
$contentUpdated = '2026-12-12'; // bump when tool pages get new content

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
  <url>
    <loc><?= e_xml($siteUrl . '/hire/') ?></loc>
    <lastmod>2027-01-01</lastmod>
    <changefreq>weekly</changefreq>
    <priority>0.9</priority>
  </url>
<?php
// Shop pages live in the database. If it is down, the rest of the sitemap still works.
$shop = [];
try {
    require_once __DIR__ . '/commerce/lib.php';
    if (shop_enabled()) {
        $shop = rows("SELECT p.slug, p.id, p.title, p.cover_path, DATE(p.updated_at) d FROM products p LEFT JOIN sellers s ON s.id = p.seller_id WHERE p.status = 'approved' AND (p.seller_id IS NULL OR s.status = 'approved') ORDER BY p.id DESC LIMIT 2000");
        if ($shop) { array_unshift($shop, ['slug' => null, 'd' => max(array_column($shop, 'd')), 'cover_path' => null]); }
    }
} catch (Throwable $e) {
    error_log('sitemap shop: ' . $e->getMessage());
}
foreach ($shop as $p): ?>
  <url>
    <loc><?= e_xml($siteUrl . '/shop' . ($p['slug'] !== null ? '/p/' . $p['slug'] : '')) ?></loc>
    <lastmod><?= e_xml((string) $p['d']) ?></lastmod>
  </url>
<?php endforeach; ?>
</urlset>
