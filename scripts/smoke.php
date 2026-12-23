<?php
/**
 * scripts/smoke.php - checks that the site works.
 *   php scripts/smoke.php http://127.0.0.1:8099          every page in the sitemap
 *   php scripts/smoke.php https://shehanly.com 15        homepage, key files and 15 random pages
 * Exits with 1 (which stops a deploy) if anything is broken.
 */

declare(strict_types=1);

$base = rtrim($argv[1] ?? 'http://127.0.0.1:8099', '/');
$sample = (int) ($argv[2] ?? 0);
$errors = [];

function get(string $url): array
{
    for ($try = 0; $try < 3; $try++) {
        $ch = curl_init($url);
        curl_setopt_array($ch, [CURLOPT_RETURNTRANSFER => true, CURLOPT_TIMEOUT => 30, CURLOPT_ENCODING => '', CURLOPT_USERAGENT => 'ShehanlyHealthCheck/1.0 (+https://shehanly.com)']);
        $body = curl_exec($ch);
        $code = (int) curl_getinfo($ch, CURLINFO_RESPONSE_CODE);
        curl_close($ch);
        if ($body !== false && $code > 0 && $code < 500) {
            return [$code, (string) $body];
        }
        sleep(2);
    }
    return [$code, (string) $body];
}

[$code, $xml] = get($base . '/sitemap.xml');
preg_match_all('#<loc>https?://[^/<]+(/[^<]*)</loc>#', $xml, $m);
$paths = array_values(array_unique($m[1]));
if ($code !== 200 || count($paths) < 100) {
    $errors[] = "sitemap.xml: HTTP $code with " . count($paths) . ' pages';
}
$all = count($paths);
if ($sample > 0) {
    shuffle($paths);
    $paths = array_merge(['/'], array_slice($paths, 0, $sample));
}
foreach ($paths as $p) {
    [$code, $html] = get($base . $p);
    $bad = [];
    if ($code !== 200) { $bad[] = "HTTP $code"; }
    if (strpos($html, '</html>') === false) { $bad[] = 'page is cut off'; }
    if (preg_match('#<b>(Fatal error|Warning|Notice|Deprecated|Parse error)</b>#', $html, $w)) { $bad[] = 'PHP ' . $w[1]; }
    if (substr_count($html, '<h1') !== 1) { $bad[] = substr_count($html, '<h1') . ' h1 headings'; }
    if (!preg_match('#<title>[^<]{10,}</title>#', $html)) { $bad[] = 'no title'; }
    if (strpos($html, 'rel="canonical"') === false) { $bad[] = 'no canonical'; }
    if (strlen($html) > 200000) { $bad[] = 'too heavy: ' . round(strlen($html) / 1024) . ' KB'; }
    // Every tool page must point at a script that exists.
    if (preg_match('#data-tool="([a-z0-9-]+)"#', $html, $t) && $sample === 0) {
        $root = dirname(__DIR__) . '/assets/js/tools/';
        $file = preg_match('#"module":"([a-z-]+)"#', $html, $mod) ? $mod[1] : $t[1];
        if (!is_file($root . $file . '.js')) {
            $bad[] = "script $file.js is missing";
        } elseif (isset($mod[1]) && strpos($mod[1], 'kit-') !== 0 /* checked by scripts/kits.mjs */ && !preg_match("#^  '" . preg_quote($t[1], '#') . "':#m", (string) file_get_contents($root . $file . '.js'))) {
            $bad[] = "$file.js has no tool called " . $t[1];
        } elseif (!isset($mod[1]) && strpos((string) file_get_contents($root . '../app.js'), "'" . $t[1] . "':") === false) {
            $bad[] = 'not registered in app.js';
        }
    }
    if ($bad) { $errors[] = $p . ': ' . implode(', ', $bad); }
}
foreach (['/robots.txt' => 'Sitemap', '/ads.txt' => 'pub-', '/feed.xml' => '<rss', '/llms.txt' => '# Shehanly', '/search-index.js' => '__TOOLS__', '/sw.js' => 'VERSION', '/manifest.webmanifest' => 'icons', '/offline.html' => 'offline'] as $p => $needle) {
    [$code, $body] = get($base . $p);
    if ($code !== 200 || strpos($body, $needle) === false) { $errors[] = "$p: HTTP $code or wrong content"; }
}
[$code, $html] = get($base . '/this-page-does-not-exist-' . mt_rand());
if ($code !== 404 || strpos($html, 'Page not found</h1>') === false) { $errors[] = "unknown page gives HTTP $code, or not the 404 page"; }

if ($errors) {
    echo "FAILED:\n  - " . implode("\n  - ", $errors) . "\n";
    exit(1);
}
echo 'OK: checked ' . count($paths) . " of $all pages and 9 key files on $base\n";
