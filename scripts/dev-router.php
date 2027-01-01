<?php
/**
 * scripts/dev-router.php - runs the site locally with the same URLs as .htaccess:
 *   php -S 127.0.0.1:8099 -t . scripts/dev-router.php
 * Used by the checks in .github/workflows/deploy.yml. Not uploaded to the server.
 */
$root = dirname(__DIR__);
$path = rawurldecode((string) parse_url($_SERVER['REQUEST_URI'], PHP_URL_PATH));
if ($path !== '/' && is_file($root . $path) && substr($path, -4) !== '.php') {
    return false;
}
$map = ['/sitemap.xml' => 'sitemap.php', '/llms.txt' => 'llms.php', '/feed.xml' => 'feed.php', '/search-index.js' => 'search-index.php'];
if (isset($map[$path])) {
    require $root . '/' . $map[$path];
} elseif (preg_match('#^/api/\w+\.php$#', $path) && is_file($root . $path)) {
    require $root . $path;
} elseif (preg_match('#^/(blog|education-guides|[a-z0-9-]+-guide)/?$#', $path)) {
    require $root . '/article.php';
} elseif (preg_match('#^/(shop|account|sell|admin)(/.*)?$#', $path)) {
    require $root . '/commerce/index.php';
} elseif ($path === '/hire/') {
    require $root . '/hire/index.php';
} else {
    require $root . '/index.php';
}
