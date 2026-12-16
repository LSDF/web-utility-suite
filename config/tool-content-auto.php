<?php
/** How-to, uses and tips for auto-built tools (see config/tools-auto.php). */
$out = [];
foreach (glob(dirname(__DIR__) . '/storage/autobuild/tools/*.json') ?: [] as $file) {
    $s = json_decode((string) file_get_contents($file), true);
    if (is_array($s) && !empty($s['slug'])) {
        $out[$s['slug']] = ['steps' => $s['steps'] ?? [], 'uses' => $s['uses'] ?? [], 'tips' => $s['tips'] ?? []];
    }
}
return $out;
