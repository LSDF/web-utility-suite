<?php
/**
 * feed.php -> /feed.xml : RSS of the newest tools and guides, so readers,
 * feed readers and auto-posting services can follow new pages.
 */

declare(strict_types=1);
require_once __DIR__ . '/config/bootstrap.php';
require_once __DIR__ . '/config/layout.php';

$site = rtrim((string) env('SITE_URL', 'https://shehanly.com'), '/');
$items = [];
foreach (wus_posts(wus_all_routes(), 25) as $p) {
    $items[] = ['t' => $p['h1'], 'u' => $site . '/' . $p['slug'], 'd' => $p['description'], 'date' => (string) $p['published']];
}
foreach (glob(__DIR__ . '/storage/autobuild/tools/*.json') ?: [] as $f) {
    $s = json_decode((string) file_get_contents($f), true);
    if (is_array($s) && empty($s['disabled'])) {
        $items[] = ['t' => 'New tool: ' . $s['h1'], 'u' => $site . '/' . $s['slug'], 'd' => $s['description'], 'date' => (string) ($s['created'] ?? date('Y-m-d', (int) filemtime($f)))];
    }
}
usort($items, static fn ($a, $b) => strcmp($b['date'], $a['date']));
$items = array_slice($items, 0, 40);
$x = static fn ($s) => htmlspecialchars((string) $s, ENT_XML1 | ENT_QUOTES, 'UTF-8');
header('Content-Type: application/rss+xml; charset=utf-8');
echo '<?xml version="1.0" encoding="UTF-8"?>' . "\n";
?>
<rss version="2.0" xmlns:atom="http://www.w3.org/2005/Atom"><channel>
<title>Shehanly - new free tools and guides</title>
<link><?= $x($site) ?></link>
<atom:link href="<?= $x($site) ?>/feed.xml" rel="self" type="application/rss+xml"/>
<description>New free online tools and practical guides from Shehanly.</description>
<language>en</language>
<?php foreach ($items as $it): ?>
<item><title><?= $x($it['t']) ?></title><link><?= $x($it['u']) ?></link><guid><?= $x($it['u']) ?></guid><pubDate><?= $x(date(DATE_RSS, strtotime($it['date']) ?: time())) ?></pubDate><description><?= $x($it['d']) ?></description></item>
<?php endforeach; ?>
</channel></rss>
