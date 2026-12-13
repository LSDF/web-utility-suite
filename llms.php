<?php
/**
 * llms.php - served as /llms.txt by the .htaccess rewrite.
 * A plain-text map of the site for AI assistants (https://llmstxt.org),
 * generated from config/routes.php so new tools and guides appear automatically.
 */

declare(strict_types=1);
require_once __DIR__ . '/config/bootstrap.php';
require_once __DIR__ . '/config/layout.php';

$routes = array_replace(wus_all_routes(), wus_hub_routes());
$siteUrl = rtrim((string) env('SITE_URL', 'https://' . ($_SERVER['HTTP_HOST'] ?? 'localhost')), '/');

$tools = [];
$hubs = [];
$guides = [];
$pages = [];
foreach ($routes as $route) {
    $slug = (string) ($route['slug'] ?? '');
    if ($slug === '') {
        continue;
    }
    $type = $route['type'] ?? 'tool';
    if ($type === 'hub') {
        $hubs[] = $route;
    } elseif ($type === 'page') {
        if (!empty($route['published']) || str_ends_with($slug, '-guide')) {
            $guides[] = $route;
        } else {
            $pages[] = $route;
        }
    } else {
        $tools[(string) ($route['category'] ?? 'Other tools')][] = $route;
    }
}

$line = static function (array $r) use ($siteUrl): string {
    $name = trim((string) ($r['nav'] ?? $r['h1'] ?? $r['slug']));
    $desc = trim(preg_replace('/\s+/', ' ', (string) ($r['description'] ?? '')));
    return '- [' . $name . '](' . $siteUrl . '/' . $r['slug'] . ')' . ($desc !== '' ? ': ' . $desc : '') . "\n";
};

header('Content-Type: text/plain; charset=utf-8');
header('Cache-Control: public, max-age=3600');

echo "# Shehanly\n\n";
echo '> ' . array_sum(array_map('count', $tools)) . " free online tools for PDFs, images, archives, Mac and iPhone files, calculators, developers and everyday tasks. No sign-up and no watermark. Most tools run entirely in the browser, so files are never uploaded.\n\n";
echo "Shehanly is built and run by Shehan, a developer in Dubai, UAE. Every tool has its own page with instructions and an FAQ. Step-by-step beginner guides live at https://blog.shehanly.com/.\n\n";

echo "## Tool categories\n\n";
foreach ($hubs as $r) {
    echo $line($r);
}
echo "\n";

ksort($tools);
foreach ($tools as $category => $list) {
    echo '## ' . $category . "\n\n";
    foreach ($list as $r) {
        echo $line($r);
    }
    echo "\n";
}

if ($guides) {
    echo "## Guides\n\n";
    foreach ($guides as $r) {
        echo $line($r);
    }
    echo "\n";
}

echo "## Optional\n\n";
foreach ($pages as $r) {
    echo $line($r);
}
echo '- [Sitemap](' . $siteUrl . "/sitemap.xml)\n";
