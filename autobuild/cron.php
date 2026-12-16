<?php
/**
 * autobuild/cron.php - run the site's auto-builder.
 * Hostinger hPanel > Advanced > Cron Jobs, e.g. once a week:
 *   php /home/USER/domains/shehanly.com/public_html/autobuild/cron.php tools   (calculator tool + guide)
 *   php /home/USER/domains/shehanly.com/public_html/autobuild/cron.php apps    (AI-written sandboxed tool)
 * Without an argument it does both (may hit the host's time limit).
 * or as a URL: https://shehanly.com/autobuild/cron.php?key=CRON_KEY
 */

declare(strict_types=1);

require __DIR__ . '/builder.php';

if (PHP_SAPI !== 'cli') {
    $key = (string) env('CRON_KEY', '');
    if ($key === '' || !hash_equals($key, (string) ($_GET['key'] ?? ''))) {
        http_response_code(404);
        exit;
    }
    header('Content-Type: text/plain');
}
@set_time_limit(600);
$only = PHP_SAPI === 'cli' ? (string) ($argv[1] ?? '') : (string) ($_GET['only'] ?? '');
echo autobuild_run(in_array($only, ['tools', 'apps'], true) ? $only : '') . "\n";
