<?php
/**
 * config/site.php - site-wide look and content the owner changes from the
 * build chat ("Site editor"). Stored in storage/site/, never in git, so
 * deploys don't overwrite it.
 *
 *   storage/site/settings.json   theme, banner, homepage, menus, hidden tools...
 *   storage/site/pages/*.json    pages created from the chat (Services, FAQ...)
 *   storage/site/history/*.json  a snapshot before every change (for "undo")
 *
 * Everything here is data rendered with escaping; the chat can't add server code.
 */

declare(strict_types=1);

const SITE_HOME_PARTS = ['favs', 'recent', 'new', 'popular', 'categories', 'why', 'about', 'guides', 'faq'];
const SITE_FONTS = [
    'inter' => "'Inter',ui-sans-serif,system-ui,-apple-system,'Segoe UI',Roboto,Arial,sans-serif",
    'system' => "ui-sans-serif,system-ui,-apple-system,'Segoe UI',Roboto,'Helvetica Neue',Arial,sans-serif",
    'rounded' => "ui-rounded,'SF Pro Rounded','Nunito','Varela Round','Inter',system-ui,sans-serif",
    'serif' => "Georgia,'Times New Roman',ui-serif,serif",
    'mono' => "ui-monospace,SFMono-Regular,Menlo,Consolas,monospace",
];
const SITE_DEFAULTS = [
    'brand_color' => '#2c56c9',
    'font' => 'inter',
    'corners' => 'normal',        // sharp | normal | round
    'theme_mode' => 'auto',       // auto | light | dark
    'banner' => ['on' => false, 'text' => '', 'link' => '', 'style' => 'promo'], // promo | info | warning
    'hero' => ['badge' => '', 'headline' => '', 'intro' => ''],
    'home_order' => SITE_HOME_PARTS,
    'home_hidden' => [],
    'hidden_tools' => [],
    'nav_links' => [],            // [{label, url}] up to 5, shown in the top menu
    'footer_note' => '',
    'custom_css' => '',
];

function site_dir(string $sub = ''): string
{
    $d = WUS_ROOT . '/storage/site' . ($sub !== '' ? '/' . $sub : '');
    if (!is_dir($d)) {
        @mkdir($d, 0755, true);
    }
    return $d;
}

/**
 * The unpublished draft, if this browser is previewing it. Preview needs the
 * draft's random token in a cookie that only the admin chat hands out.
 */
function site_preview_draft(): ?array
{
    static $d = false;
    if ($d !== false) {
        return $d;
    }
    $d = null;
    $tok = (string) ($_COOKIE['site_preview'] ?? '');
    $f = WUS_ROOT . '/storage/site/draft.json';
    if ($tok !== '' && is_file($f)) {
        $draft = json_decode((string) file_get_contents($f), true) ?: [];
        if (!empty($draft['token']) && hash_equals((string) $draft['token'], $tok)) {
            $d = $draft;
        }
    }
    return $d;
}

function site_settings(bool $fresh = false): array
{
    static $s = null;
    if ($s === null || $fresh) {
        $f = WUS_ROOT . '/storage/site/settings.json';
        $saved = is_file($f) ? (json_decode((string) file_get_contents($f), true) ?: []) : [];
        if (!$fresh && ($draft = site_preview_draft())) {
            $saved = $draft['settings'];
        }
        $s = array_replace(SITE_DEFAULTS, array_intersect_key($saved, SITE_DEFAULTS));
        foreach (['banner', 'hero'] as $k) {
            $s[$k] = array_replace(SITE_DEFAULTS[$k], is_array($s[$k]) ? $s[$k] : []);
        }
    }
    return $s;
}

/** The owner's choices on /admin/tools: slug => 'show' (open to Google and ads) or 'hold' (keep out). */
function site_index_rules(): array
{
    static $r = null;
    if ($r === null) {
        $f = WUS_ROOT . '/storage/site/index.json';
        $r = is_file($f) ? (json_decode((string) file_get_contents($f), true) ?: []) : [];
    }
    return $r;
}

/** Pages made from the chat, as routes (type "page", listed under Company). */
function site_pages(): array
{
    static $pages = null;
    if ($pages !== null) {
        return $pages;
    }
    $pages = [];
    $files = [];
    foreach (glob(WUS_ROOT . '/storage/site/pages/*.json') ?: [] as $f) {
        $files[basename($f, '.json')] = json_decode((string) file_get_contents($f), true);
    }
    if ($draft = site_preview_draft()) {
        foreach ($draft['delete'] ?? [] as $gone) {
            unset($files[$gone]);
        }
        foreach ($draft['pages'] ?? [] as $slug => $p) {
            $files[$slug] = $p;
        }
    }
    foreach ($files as $p) {
        if (is_array($p) && !empty($p['slug']) && empty($p['disabled'])) {
            $nav = trim((string) ($p['nav'] ?? ''));
            if (!preg_match('/\p{L}.*\p{L}/u', $nav)) {
                $nav = mb_strimwidth((string) $p['h1'], 0, 40, '…');
            }
            $pages[$p['slug']] = [
                'slug' => $p['slug'], 'type' => 'page', 'category' => 'Company', 'nav' => $nav,
                'title' => $p['title'], 'h1' => $p['h1'], 'description' => $p['description'],
                'keywords' => $p['keywords'] ?? '', 'intro' => $p['intro'] ?? '', 'body' => $p['body'] ?? [], 'faq' => [],
                'site_page' => true,
            ];
        }
    }
    return $pages;
}

/** Removes hidden tools and adds chat-made pages. */
function site_filter_routes(array $routes): array
{
    foreach (site_settings()['hidden_tools'] as $slug) {
        if (isset($routes[$slug]) && ($routes[$slug]['type'] ?? 'tool') === 'tool') {
            unset($routes[$slug]);
        }
    }
    foreach (site_pages() as $slug => $p) {
        if (!isset($routes[$slug]) || !empty($routes[$slug]['site_page'])) {
            $routes[$slug] = $p;
        }
    }
    return $routes;
}

function site_hex_rgb(string $hex): array
{
    $hex = ltrim($hex, '#');
    return [hexdec(substr($hex, 0, 2)), hexdec(substr($hex, 2, 2)), hexdec(substr($hex, 4, 2))];
}

/** A 50-900 palette around one colour (used as shade 600). */
function site_palette(string $hex): array
{
    [$r, $g, $b] = site_hex_rgb($hex);
    $mix = static fn (array $to, float $t) => [(int) round($r + ($to[0] - $r) * $t), (int) round($g + ($to[1] - $g) * $t), (int) round($b + ($to[2] - $b) * $t)];
    $w = [255, 255, 255];
    $k = [0, 0, 0];
    return [
        50 => $mix($w, 0.93), 100 => $mix($w, 0.86), 200 => $mix($w, 0.72), 300 => $mix($w, 0.52), 400 => $mix($w, 0.3),
        500 => $mix($w, 0.12), 600 => [$r, $g, $b], 700 => $mix($k, 0.17), 800 => $mix($k, 0.3), 900 => $mix($k, 0.42),
    ];
}

/** <style> with the owner's theme. Printed in <head> on every page. */
function site_head_css(): string
{
    $s = site_settings();
    $css = '';
    if (strtolower($s['brand_color']) !== SITE_DEFAULTS['brand_color']) {
        $p = site_palette($s['brand_color']);
        $hex = static fn (array $c) => sprintf('#%02x%02x%02x', $c[0], $c[1], $c[2]);
        $vars = '';
        foreach ($p as $n => $c) {
            $vars .= "--b-$n:{$c[0]} {$c[1]} {$c[2]};";
        }
        $vars .= '--brand-400:' . $hex($p[400]) . ';--brand-500:' . $hex($p[500]) . ';--brand-600:' . $hex($p[600]) . ';--brand-700:' . $hex($p[700]) . ';';
        $vars .= '--ring:rgba(' . $p[600][0] . ',' . $p[600][1] . ',' . $p[600][2] . ',0.35);';
        $vars .= '--brand-50:' . $hex($p[50]) . ';';
        $rgba = static fn (array $c, float $a) => 'rgba(' . $c[0] . ',' . $c[1] . ',' . $c[2] . ',' . $a . ')';
        $css .= ':root{' . $vars . '}.dark{--brand-500:' . $hex($p[400]) . ';}'
            . '.logo-mark{background:linear-gradient(135deg,' . $hex($p[500]) . ',' . $hex($p[800]) . ') !important;}'
            . '.hero-glow{background:radial-gradient(closest-side,' . $rgba($p[400], 0.16) . ',transparent),radial-gradient(closest-side at 70% 40%,' . $rgba($p[600], 0.14) . ',transparent) !important;}'
            . 'html.dark .hero{background:linear-gradient(180deg,' . $rgba($p[400], 0.1) . ' 0%,transparent 75%) !important;}';
    }
    if ($s['font'] !== 'inter' && isset(SITE_FONTS[$s['font']])) {
        $css .= 'html,body,.font-sans{font-family:' . SITE_FONTS[$s['font']] . ' !important;}';
    }
    if ($s['corners'] === 'sharp') {
        $css .= '.rounded,.rounded-md,.rounded-lg,.rounded-xl,.rounded-2xl,.rounded-3xl,.btn,.card,.field,.chip,.post-card,.tool-card,.cat-tile,.feature,.tool-panel{border-radius:4px !important;}';
    } elseif ($s['corners'] === 'round') {
        $css .= '.rounded-lg,.rounded-xl,.btn,.field,.chip{border-radius:999px !important;}.rounded-2xl,.rounded-3xl,.card,.post-card,.tool-card,.cat-tile,.feature,.tool-panel{border-radius:28px !important;}';
    }
    if ($s['custom_css'] !== '') {
        $css .= "\n" . $s['custom_css'];
    }
    $mode = $s['theme_mode'];
    $out = $mode !== 'auto' ? '<script>(function(){try{if(!localStorage.getItem(\'wus-theme\'))document.documentElement.classList.toggle(\'dark\',' . ($mode === 'dark' ? 'true' : 'false') . ');}catch(e){}})();</script>' . "\n" : '';
    return $out . ($css !== '' ? '<style id="site-theme">' . str_replace('</', '<\/', $css) . '</style>' . "\n" : '');
}

function site_banner_html(): string
{
    $pre = site_preview_draft() ? '<div style="position:sticky;top:0;z-index:60;background:#f59e0b;color:#111827;text-align:center;font:600 13px/1.4 system-ui,sans-serif;padding:7px 12px">Preview of unpublished changes (only you see this). <a href="/admin/build" style="text-decoration:underline">Back to the chat to publish or discard</a> · <a href="/admin/build?preview=off" style="text-decoration:underline">Exit preview</a></div>' : '';
    return $pre . site_banner_inner();
}

function site_banner_inner(): string
{
    $b = site_settings()['banner'];
    if (empty($b['on']) || trim((string) $b['text']) === '') {
        return '';
    }
    $colors = ['promo' => 'background:var(--brand-600,#2c56c9);color:#fff', 'info' => 'background:#0f172a;color:#e2e8f0', 'warning' => 'background:#f59e0b;color:#111827'];
    $style = $colors[$b['style']] ?? $colors['promo'];
    $text = e((string) $b['text']);
    $inner = $b['link'] !== '' ? '<a href="' . e((string) $b['link']) . '" style="color:inherit;text-decoration:underline;text-underline-offset:3px">' . $text . '</a>' : $text;
    return '<div class="site-banner" style="' . $style . ';text-align:center;font-size:14px;font-weight:600;padding:8px 16px">' . $inner . '</div>';
}

/* ----------------------------------------- homepage sections, in any order */

function site_part(string $name): void
{
    $GLOBALS['SITE_PARTS'][$GLOBALS['SITE_PART']] = ($GLOBALS['SITE_PARTS'][$GLOBALS['SITE_PART']] ?? '') . ob_get_clean();
    $GLOBALS['SITE_PART'] = $name;
    ob_start();
}

function site_parts_begin(string $first): void
{
    $GLOBALS['SITE_PARTS'] = [];
    $GLOBALS['SITE_PART'] = $first;
    ob_start();
}

function site_parts_end(): void
{
    site_part('_end');
    ob_end_clean();
    $s = site_settings();
    $parts = $GLOBALS['SITE_PARTS'];
    echo $parts['hero'] ?? '';
    $order = array_values(array_unique(array_merge(array_intersect($s['home_order'], SITE_HOME_PARTS), SITE_HOME_PARTS)));
    foreach ($order as $k) {
        if (!in_array($k, $s['home_hidden'], true)) {
            echo $parts[$k] ?? '';
        }
    }
}

/** Append-only audit log of every admin chat action (storage/site/audit.log, one JSON per line). */
function site_audit(string $action, array $detail = []): void
{
    $u = function_exists('current_user') ? current_user() : null;
    $line = json_encode([
        'at' => date('c'),
        'user' => $u ? ['id' => (int) $u['id'], 'email' => (string) $u['email']] : (PHP_SAPI === 'cli' ? 'cron' : null),
        'ip' => $_SERVER['REMOTE_ADDR'] ?? 'cli',
        'action' => $action,
        'detail' => $detail,
    ], JSON_UNESCAPED_SLASHES | JSON_UNESCAPED_UNICODE);
    @file_put_contents(site_dir() . '/audit.log', $line . "\n", FILE_APPEND | LOCK_EX);
}

function site_audit_tail(int $n = 15): array
{
    $f = WUS_ROOT . '/storage/site/audit.log';
    if (!is_file($f)) {
        return [];
    }
    $lines = array_slice(file($f, FILE_IGNORE_NEW_LINES | FILE_SKIP_EMPTY_LINES) ?: [], -$n);
    return array_reverse(array_map(static fn ($l) => json_decode($l, true) ?: [], $lines));
}

/**
 * Guides that belong to a tool: slug starts with the tool's slug, or the
 * guide's body links to the tool. Returns [tool slug => [guide slugs]].
 */
function wus_guide_map(): array
{
    static $map = null;
    if ($map !== null) {
        return $map;
    }
    $map = [];
    $all = wus_all_routes();
    foreach ($all as $g) {
        if (empty($g['published']) || empty($g['body']) || !is_array($g['body'])) {
            continue;
        }
        foreach ($g['body'] as $b) {
            $href = is_array($b) ? (string) ($b['link']['href'] ?? '') : '';
            if (preg_match('#^/([a-z0-9-]+)$#', $href, $m) && isset($all[$m[1]]) && ($all[$m[1]]['type'] ?? 'tool') === 'tool') {
                $map[$m[1]][$g['slug']] = true;
            }
        }
        foreach ($all as $t) {
            if (($t['type'] ?? 'tool') === 'tool' && !empty($t['slug']) && strpos((string) $g['slug'], $t['slug'] . '-') === 0) {
                $map[$t['slug']][$g['slug']] = true;
            }
        }
    }
    $map = array_map('array_keys', $map);
    return $map;
}

function wus_guides_for_tool(string $slug): array
{
    return wus_guide_map()[$slug] ?? [];
}
