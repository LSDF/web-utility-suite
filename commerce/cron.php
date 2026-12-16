<?php
/**
 * commerce/cron.php - daily seller payouts.
 * Hostinger hPanel > Advanced > Cron Jobs, once a day:
 *   php /home/USER/domains/shehanly.com/public_html/commerce/cron.php
 * or, if only URL cron jobs are possible:
 *   https://shehanly.com/commerce/cron.php?key=YOUR_CRON_KEY   (set CRON_KEY in secrets.php)
 */

declare(strict_types=1);

require __DIR__ . '/lib.php';
require __DIR__ . '/paypal.php';
require __DIR__ . '/payouts.php';

$cli = PHP_SAPI === 'cli';
if (!$cli) {
    $key = (string) env('CRON_KEY', '');
    if ($key === '' || !hash_equals($key, (string) ($_GET['key'] ?? ''))) {
        http_response_code(404);
        exit;
    }
    header('Content-Type: text/plain');
}
if (!shop_enabled()) {
    exit("Shop disabled.\n");
}
try {
    echo 'Payouts sent: ' . run_payouts() . "\n";
} catch (Throwable $e) {
    http_response_code(500);
    echo 'Payouts failed: ' . $e->getMessage() . "\n";
}
