<?php
/**
 * config/bootstrap.php
 * ---------------------------------------------------------------------------
 * Shared runtime for every /api/*.php endpoint.
 * Loaded with:  require __DIR__ . '/../config/bootstrap.php';
 */

declare(strict_types=1);

if (!defined('WUS_ROOT')) {
    define('WUS_ROOT', dirname(__DIR__));
}

/* -------------------------------------------------------------------------
 * Configuration
 * ---------------------------------------------------------------------- */

function wus_config(): array
{
    static $config = null;
    if ($config !== null) {
        return $config;
    }

    $defaults = require WUS_ROOT . '/config/secrets.sample.php';
    $local    = [];
    $file     = WUS_ROOT . '/config/secrets.php';

    if (is_readable($file)) {
        $loaded = require $file;
        if (is_array($loaded)) {
            $local = $loaded;
        }
    }

    $config = array_merge($defaults, $local);
    return $config;
}

/**
 * Environment variables win over the file, so Hostinger hPanel / GitHub
 * Actions secrets can override anything without touching the code.
 */
function env(string $key, $fallback = null)
{
    // Never let the sample placeholder domain leak into canonicals/sitemap.
    if ($key === 'SITE_URL') {
        $v = getenv('SITE_URL') ?: (wus_config()['SITE_URL'] ?? '');
        if ($v === '' || stripos((string) $v, 'example.com') !== false) {
            $host = $_SERVER['HTTP_HOST'] ?? '';
            return $host !== '' && $host !== 'localhost' ? 'https://' . $host : 'https://shehanly.com';
        }
        return $v;
    }
    $value = getenv($key);
    if ($value !== false && $value !== '') {
        return $value;
    }

    $config = wus_config();
    return $config[$key] ?? $fallback;
}

/* -------------------------------------------------------------------------
 * Request / response helpers
 * ---------------------------------------------------------------------- */

function wus_send_headers(): void
{
    header('Content-Type: application/json; charset=utf-8');
    header('X-Content-Type-Options: nosniff');
    header('Cache-Control: no-store');

    $allowed = env('ALLOWED_ORIGINS', []);
    $origin  = $_SERVER['HTTP_ORIGIN'] ?? '';

    if (is_array($allowed) && $origin !== '' && in_array($origin, $allowed, true)) {
        header('Access-Control-Allow-Origin: ' . $origin);
        header('Vary: Origin');
    }
}

function json_out($payload, int $status = 200): void
{
    http_response_code($status);
    wus_send_headers();
    echo json_encode($payload, JSON_UNESCAPED_SLASHES | JSON_UNESCAPED_UNICODE);
    exit;
}

function fail(string $message, int $status = 400, array $extra = []): void
{
    json_out(array_merge(['ok' => false, 'error' => $message], $extra), $status);
}

function ok($data = null, array $extra = []): void
{
    json_out(array_merge(['ok' => true, 'data' => $data], $extra));
}

function require_method(string ...$methods): void
{
    $method = $_SERVER['REQUEST_METHOD'] ?? 'GET';
    if ($method === 'OPTIONS') {
        wus_send_headers();
        header('Access-Control-Allow-Methods: ' . implode(', ', $methods));
        header('Access-Control-Allow-Headers: Content-Type');
        http_response_code(204);
        exit;
    }
    if (!in_array($method, $methods, true)) {
        fail('Method not allowed', 405);
    }
}

/** Read and decode a JSON request body with a hard size cap. */
function json_body(int $maxBytes = 200000): array
{
    $raw = file_get_contents('php://input', false, null, 0, $maxBytes + 1);
    if ($raw === false || $raw === '') {
        return [];
    }
    if (strlen($raw) > $maxBytes) {
        fail('Request body too large', 413);
    }
    $decoded = json_decode($raw, true);
    return is_array($decoded) ? $decoded : [];
}

function client_ip(): string
{
    foreach (['HTTP_CF_CONNECTING_IP', 'HTTP_X_FORWARDED_FOR', 'REMOTE_ADDR'] as $key) {
        if (!empty($_SERVER[$key])) {
            $candidate = trim(explode(',', (string) $_SERVER[$key])[0]);
            if (filter_var($candidate, FILTER_VALIDATE_IP)) {
                return $candidate;
            }
        }
    }
    return '0.0.0.0';
}

/* -------------------------------------------------------------------------
 * Very small file based rate limiter (no database needed on shared hosting)
 * ---------------------------------------------------------------------- */

function rate_limit(string $bucket, ?int $perMinute = null): void
{
    $limit = (int) ($perMinute ?? env('RATE_LIMIT_PER_MIN', 20));
    if ($limit <= 0) {
        return;
    }

    $dir = sys_get_temp_dir() . '/wus-rl';
    if (!is_dir($dir)) {
        @mkdir($dir, 0700, true);
    }

    $key  = $bucket . '|' . client_ip() . '|' . gmdate('YmdHi');
    $path = $dir . '/' . sha1($key) . '.cnt';

    $count = 0;
    $fh = @fopen($path, 'c+');
    if ($fh === false) {
        return; // fail open rather than break the tool
    }
    if (flock($fh, LOCK_EX)) {
        $count = (int) stream_get_contents($fh);
        $count++;
        ftruncate($fh, 0);
        rewind($fh);
        fwrite($fh, (string) $count);
        fflush($fh);
        flock($fh, LOCK_UN);
    }
    fclose($fh);

    // opportunistic cleanup
    if (random_int(1, 50) === 1) {
        foreach (glob($dir . '/*.cnt') ?: [] as $old) {
            if (filemtime($old) < time() - 300) {
                @unlink($old);
            }
        }
    }

    if ($count > $limit) {
        header('Retry-After: 60');
        fail('Rate limit reached. Please wait a minute and try again.', 429);
    }
}

/* -------------------------------------------------------------------------
 * Outbound HTTP (cURL) - the only place that ever sees an API key
 * ---------------------------------------------------------------------- */

function http_request(string $method, string $url, array $options = []): array
{
    $headers  = $options['headers'] ?? [];
    $body     = $options['body'] ?? null;
    $timeout  = (int) ($options['timeout'] ?? 60);

    $ch = curl_init($url);
    curl_setopt_array($ch, [
        CURLOPT_CUSTOMREQUEST  => strtoupper($method),
        CURLOPT_RETURNTRANSFER => true,
        CURLOPT_FOLLOWLOCATION => false,
        CURLOPT_CONNECTTIMEOUT => 10,
        CURLOPT_TIMEOUT        => $timeout,
        CURLOPT_SSL_VERIFYPEER => true,
        CURLOPT_SSL_VERIFYHOST => 2,
        CURLOPT_HTTPHEADER     => $headers,
        CURLOPT_USERAGENT      => 'WebUtilitySuite/1.0 (+PHP proxy)',
    ]);

    if ($body !== null) {
        curl_setopt($ch, CURLOPT_POSTFIELDS, $body);
    }

    $response = curl_exec($ch);
    $status   = (int) curl_getinfo($ch, CURLINFO_RESPONSE_CODE);
    $error    = curl_error($ch);
    curl_close($ch);

    if ($response === false) {
        return ['status' => 0, 'body' => '', 'error' => $error ?: 'Upstream request failed'];
    }

    return ['status' => $status, 'body' => (string) $response, 'error' => null];
}

function http_json(string $method, string $url, array $payload = null, array $headers = [], int $timeout = 60): array
{
    $headers[] = 'Accept: application/json';
    $body = null;
    if ($payload !== null) {
        $headers[] = 'Content-Type: application/json';
        $body = json_encode($payload, JSON_UNESCAPED_SLASHES | JSON_UNESCAPED_UNICODE);
    }

    $res = http_request($method, $url, ['headers' => $headers, 'body' => $body, 'timeout' => $timeout]);
    $res['json'] = json_decode($res['body'], true);
    return $res;
}

/* -------------------------------------------------------------------------
 * SSRF guard - used by the DNS / IP lookup tool
 * ---------------------------------------------------------------------- */

function is_public_ip(string $ip): bool
{
    return (bool) filter_var(
        $ip,
        FILTER_VALIDATE_IP,
        FILTER_FLAG_NO_PRIV_RANGE | FILTER_FLAG_NO_RES_RANGE
    );
}

function is_valid_hostname(string $host): bool
{
    if ($host === '' || strlen($host) > 253) {
        return false;
    }
    return (bool) preg_match('/^(?=.{1,253}$)([a-z0-9]([a-z0-9-]{0,61}[a-z0-9])?\.)+[a-z]{2,63}$/i', $host);
}

/* -------------------------------------------------------------------------
 * Route registry helpers (tools + static pages + blog posts)
 * ---------------------------------------------------------------------- */

/** routes.php merged with every config/pages*.php file (blog posts, guides). */
function wus_all_routes(): array
{
    static $all = null;
    if ($all !== null) {
        return $all;
    }
    $all = require WUS_ROOT . '/config/routes.php';
    $pageFiles = glob(WUS_ROOT . '/config/pages*.php') ?: [];
    // pages.php is the oldest file; load it first so later dated files can override it.
    usort($pageFiles, static fn ($a, $b) => [basename($a) !== 'pages.php', $a] <=> [basename($b) !== 'pages.php', $b]);
    foreach ($pageFiles as $pageFile) {
        // One broken guide file must not take the whole site down: skip it and log.
        try {
            $loaded = require $pageFile;
        } catch (Throwable $e) {
            error_log('Skipped ' . basename($pageFile) . ': ' . $e->getMessage());
            continue;
        }
        if (is_array($loaded)) {
            $all = array_replace($all, $loaded);
        }
    }
    // Merged posts: drop the old entries so they leave the blog index and sitemap.
    foreach (array_keys(wus_redirects()) as $gone) {
        unset($all[$gone]);
    }
    $all = site_filter_routes($all);
    return $all;
}

/** Old slug => new slug, for posts merged into other guides (301). */
function wus_redirects(): array
{
    static $map = null;
    if ($map === null) {
        $file = WUS_ROOT . '/config/redirects.php';
        $map = is_file($file) ? (array) require $file : [];
    }
    return $map;
}

/**
 * Pages kept on the site but held back from Google (noindex, left out of the
 * sitemap) until they have enough of their own content. See config/noindex.php.
 */
function wus_is_held_back(string $slug): bool
{
    static $set = null;
    if ($set === null) {
        $file = WUS_ROOT . '/config/noindex.php';
        $set = is_file($file) ? array_flip((array) require $file) : [];
    }
    return $slug !== '' && isset($set[$slug]);
}

/** Send a 301 for a merged post and stop. Call before any output. */
function wus_redirect_if_merged(string $slug): void
{
    $map = wus_redirects();
    if ($slug !== '' && isset($map[$slug])) {
        header('Location: /' . $map[$slug], true, 301);
        exit;
    }
}

/** Sidebar / footer groups. Dated blog posts are left out to keep nav short. */
function wus_nav_groups(array $routes): array
{
    $groups = [];
    foreach ($routes as $item) {
        if (empty($item['category']) || !empty($item['published'])) {
            continue;
        }
        $groups[$item['category']][] = $item;
    }
    // Company pages always last
    if (isset($groups['Company'])) {
        $company = $groups['Company'];
        unset($groups['Company']);
        $groups['Company'] = $company;
    }
    return $groups;
}

/** Blog posts newest first. */
function wus_posts(array $routes, int $limit = 0): array
{
    $posts = array_values(array_filter($routes, static fn ($r) => !empty($r['published'])));
    usort($posts, static fn ($a, $b) => strcmp((string) $b['published'], (string) $a['published']));
    return $limit > 0 ? array_slice($posts, 0, $limit) : $posts;
}

require_once __DIR__ . '/site.php';
