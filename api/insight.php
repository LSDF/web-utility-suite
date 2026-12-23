<?php
/**
 * api/insight.php - records searches that found no tool (anonymous words only,
 * no IP or cookies stored). The auto-builder reads the most common ones to
 * decide which tools to build next.
 */

declare(strict_types=1);
require __DIR__ . '/../config/bootstrap.php';

require_method('POST');
$body = json_body(500);

// One more open of a tool: a number per tool per day, nothing about the visitor.
if (isset($body['seen'])) {
    rate_limit('seen', 30);
    $slug = (string) $body['seen'];
    $r = preg_match('/^[a-z0-9-]{2,80}$/', $slug) ? (wus_all_routes()[$slug] ?? null) : null;
    if ($r && ($r['type'] ?? 'tool') === 'tool') {
        $dir = WUS_ROOT . '/storage/stats';
        if (!is_dir($dir)) {
            @mkdir($dir, 0755, true);
        }
        $fp = @fopen($dir . '/' . gmdate('Y-m-d') . '.json', 'c+');
        if ($fp && flock($fp, LOCK_EX)) {
            $d = json_decode((string) stream_get_contents($fp), true) ?: [];
            $d[$slug] = (int) ($d[$slug] ?? 0) + 1;
            ftruncate($fp, 0);
            rewind($fp);
            fwrite($fp, json_encode($d));
            fflush($fp);
            flock($fp, LOCK_UN);
        }
        if ($fp) {
            fclose($fp);
        }
    }
    ok();
}
rate_limit('insight', 10);

// A sandboxed auto-built tool crashed in a visitor's browser.
if (isset($body['broken'])) {
    $slug = (string) $body['broken'];
    if (preg_match('/^[a-z0-9]+(-[a-z0-9]+){1,6}$/', $slug) && is_file(WUS_ROOT . '/storage/autobuild/apps/' . $slug . '.html')) {
        $bf = WUS_ROOT . '/storage/autobuild/broken.json';
        $b = is_file($bf) ? (json_decode((string) file_get_contents($bf), true) ?: []) : [];
        $b[$slug] = (int) ($b[$slug] ?? 0) + 1;
        @file_put_contents($bf, json_encode($b), LOCK_EX);
    }
    ok();
}

$q = strtolower(trim((string) ($body['q'] ?? '')));
$q = preg_replace('/[^a-z0-9\x{0600}-\x{06FF} .\-]+/u', ' ', $q);
$q = trim(preg_replace('/\s+/', ' ', (string) $q));
if (mb_strlen($q) < 3 || mb_strlen($q) > 60) {
    ok();
}

$dir = WUS_ROOT . '/storage/autobuild';
if (!is_dir($dir)) {
    @mkdir($dir, 0755, true);
}
$file = $dir . '/searches.json';
$fp = @fopen($file, 'c+');
if ($fp && flock($fp, LOCK_EX)) {
    $data = json_decode((string) stream_get_contents($fp), true) ?: [];
    $data[$q] = ['n' => (int) ($data[$q]['n'] ?? 0) + 1, 'last' => gmdate('Y-m-d')];
    if (count($data) > 500) {
        uasort($data, static fn ($a, $b) => $b['n'] <=> $a['n']);
        $data = array_slice($data, 0, 400, true);
    }
    ftruncate($fp, 0);
    rewind($fp);
    fwrite($fp, json_encode($data, JSON_UNESCAPED_UNICODE));
    flock($fp, LOCK_UN);
}
if ($fp) {
    fclose($fp);
}
ok();
