<?php
/**
 * autobuild/cron.php - run the site's auto-builder.
 * Hostinger hPanel > Advanced > Cron Jobs, e.g. once a week:
 *   php /home/USER/domains/shehanly.com/public_html/autobuild/cron.php tools   (calculator tool + guide)
 *   php /home/USER/domains/shehanly.com/public_html/autobuild/cron.php apps    (AI-written sandboxed tool)
 *   php /home/USER/domains/shehanly.com/public_html/autobuild/cron.php products (a PDF product for the shop)
 *   php /home/USER/domains/shehanly.com/public_html/autobuild/cron.php guides   (guides for tools that have none yet)
 * Without an argument it does 'tools' (each part fits in the host's time limit).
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
if (is_file(WUS_ROOT . '/storage/autobuild/paused')) {
    exit("Auto-build is paused in the admin panel (/admin/builder).\n");
}
$only = PHP_SAPI === 'cli' ? (string) ($argv[1] ?? '') : (string) ($_GET['only'] ?? '');
if ($only === 'guides') {
    $on = env('AUTOBUILD_ENABLED', false);
    if (!($on === true || $on === 'true' || $on === '1' || $on === 1)) {
        exit("Auto-build is switched off.\n");
    }
    $n = max(1, min(5, (int) env('AUTOBUILD_TOOL_GUIDES_PER_RUN', 2)));
    for ($i = 0; $i < $n; $i++) {
        try {
            [$msg, $links] = auto_guide_for_next_tool();
        } catch (Throwable $e) {
            $msg = 'guide failed: ' . $e->getMessage();
            $links = [];
        }
        echo $msg . ($links ? ' ' . implode(', ', $links) : '') . "\n";
        if (strpos($msg, 'Gemini limit') !== false || (!$links && strpos($msg, 'failed') === false)) {
            break;
        }
    }
    exit;
}
if ($only === 'products') {
    require __DIR__ . '/product.php';
    $on = env('AUTOBUILD_ENABLED', false);
    if (!($on === true || $on === 'true' || $on === '1' || $on === 1)) {
        exit("Auto-build is switched off.\n");
    }
    [$msg, $links] = auto_make_product();
    echo $msg . ($links ? ' ' . implode(', ', $links) : '') . "\n";
    exit;
}
echo autobuild_run($only === 'apps' ? 'apps' : 'tools') . "\n";
