<?php
/**
 * config/tools-auto.php - tools created by the site's own auto-builder
 * (autobuild/builder.php). Each one is a validated JSON spec in
 * storage/autobuild/tools/. Delete a file there to remove that tool.
 */

$dir = dirname(__DIR__) . '/storage/autobuild/tools';
$out = [];
$gone = require __DIR__ . '/redirects.php'; // retired tools must not come back in menus or the sitemap
foreach (glob($dir . '/*.json') ?: [] as $file) {
    $s = json_decode((string) file_get_contents($file), true);
    $isApp = is_array($s) && ($s['type'] ?? '') === 'app';
    if (!is_array($s) || empty($s['slug']) || (!$isApp && (empty($s['fields']) || empty($s['outputs'])))) {
        continue;
    }
    if (isset($gone[$s['slug']]) || !empty($s['disabled']) || ($isApp && !is_file($dir . '/../apps/' . $s['slug'] . '.html'))) {
        continue;
    }
    if ($s['slug'] === 'cash-runway-calculator') {
        // Its formula divided by at least 1, so a business in profit saw its cash balance as "months".
        foreach ($s['outputs'] as &$o) {
            if (strpos((string) $o['expr'], 'max(1, monthly_expenses - monthly_revenue)') !== false) {
                $o['expr'] = 'cash_balance / (monthly_expenses - monthly_revenue)';
                $o['when'] = 'monthly_expenses - monthly_revenue';
                $o['text'] = 'No limit: income covers your costs';
            }
        }
        unset($o);
    }
    // Older generated texts named a city. Tools about the UAE keep their own names.
    foreach (['description', 'intro'] as $k) {
        $s[$k] = str_replace(' by Shehan in Dubai', ' by Shehan', (string) ($s[$k] ?? ''));
    }
    $out[$s['slug']] = [
        'slug' => $s['slug'], 'category' => $s['category'], 'nav' => $s['nav'],
        'title' => $s['title'] . ' | Shehanly', 'h1' => $s['h1'], 'description' => $s['description'],
        'keywords' => $s['keywords'] ?? '', 'intro' => $s['intro'], 'updated' => $s['created'] ?? date('Y-m-d', (int) filemtime($file)),
        'faq' => $s['faq'] ?? [],
        'auto' => $isApp ? ['app' => true] : ['fields' => $s['fields'], 'outputs' => $s['outputs'], 'note' => $s['note'] ?? ''],
    ];
}
return $out;
