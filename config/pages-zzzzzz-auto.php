<?php
/** Guides written by the site's auto-builder (storage/autobuild/guides/*.json). */
$out = [];
foreach (glob(dirname(__DIR__) . '/storage/autobuild/guides/*.json') ?: [] as $file) {
    $g = json_decode((string) file_get_contents($file), true);
    if (!is_array($g) || empty($g['slug']) || empty($g['body']) || !empty($g['disabled'])) {
        continue;
    }
    $out[$g['slug']] = [
        'slug' => $g['slug'], 'category' => 'Guides', 'type' => 'page', 'nav' => $g['nav'] ?? $g['h1'],
        'published' => $g['published'], 'title' => $g['title'], 'h1' => $g['h1'],
        'description' => $g['description'], 'keywords' => $g['keywords'] ?? '', 'intro' => $g['intro'],
        'body' => $g['body'], 'auto_guide' => true, 'faq' => $g['faq'] ?? [],
    ];
}
return $out;
