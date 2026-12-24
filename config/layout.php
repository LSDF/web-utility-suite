<?php
/**
 * config/layout.php - helpers shared by index.php and article.php for the
 * page chrome (header mega menu, footer, homepage sections, hub pages).
 */

declare(strict_types=1);

if (!function_exists('e')) {
    function e(?string $value): string
    {
        return htmlspecialchars((string) $value, ENT_QUOTES | ENT_SUBSTITUTE, 'UTF-8');
    }
}

/** Page title without " | Shehanly" when it is too long for a search result. */
function wus_title(string $t): string
{
    return mb_strlen($t) > 62 ? (string) preg_replace('/\s*\|\s*Shehanly$/', '', $t) : $t;
}

/**
 * Meta description for search results: Google cuts snippets at about 160
 * characters, so trim longer copy at the last full sentence (or word) that
 * fits. Social tags keep the full description.
 */
function wus_meta_description(?string $text, int $max = 160): string
{
    $text = trim(preg_replace('/\s+/u', ' ', (string) $text));
    if (mb_strlen($text) <= $max) {
        return $text;
    }
    $cut = mb_substr($text, 0, $max);
    $sentenceEnd = max(mb_strrpos($cut, '. ') ?: 0, mb_strrpos($cut, '! ') ?: 0, mb_strrpos($cut, '? ') ?: 0);
    if ($sentenceEnd >= 90) {
        return mb_substr($cut, 0, $sentenceEnd + 1);
    }
    $space = mb_strrpos(mb_substr($text, 0, $max - 1), ' ');
    return rtrim(mb_substr($text, 0, $space ?: $max - 1), ' ,;:-') . '…';
}

/** Ordered category metadata from config/categories.php. */
function wus_categories(): array
{
    static $cats = null;
    if ($cats === null) {
        $cats = require WUS_ROOT . '/config/categories.php';
    }
    return $cats;
}

/** Hub URL for a category name ('/image-tools'), or '/' if unknown. */
function wus_category_url(?string $category): string
{
    if ($category === 'Guides') {
        return '/blog';
    }
    $cats = wus_categories();
    return isset($cats[(string) $category]) ? '/' . $cats[(string) $category]['slug'] : '/';
}

/** Is this route an interactive tool (not a page, guide, hub or home)? */
function wus_is_tool(array $r): bool
{
    return !empty($r['category'])
        && ($r['type'] ?? 'tool') === 'tool'
        && $r['category'] !== 'Guides'
        && $r['category'] !== 'Company'
        && empty($r['published']);
}

/** Tools grouped by category, in the order of config/categories.php. */
function wus_tool_groups(array $routes): array
{
    $groups = [];
    foreach (array_keys(wus_categories()) as $cat) {
        $groups[$cat] = [];
    }
    foreach ($routes as $r) {
        if (wus_is_tool($r)) {
            $groups[$r['category']][] = $r;
        }
    }
    return array_filter($groups);
}

/**
 * The first $max tools of a category for menus, popular ones first, always
 * including the open tool. Listing 200+ tools in every menu made pages heavy;
 * the category pages, the homepage search and the sitemap still hold them all.
 */
function wus_top_tools(array $items, int $max, ?string $current = null): array
{
    if (count($items) <= $max) {
        return $items;
    }
    $rank = array_flip(wus_popular_slugs());
    $top = [];
    foreach ($items as $i => $t) {
        $top[] = [$t['slug'] === $current ? -1 : ($rank[$t['slug']] ?? 1000 + $i), $t];
    }
    usort($top, static fn ($a, $b) => $a[0] <=> $b[0]);
    return array_column(array_slice($top, 0, $max), 1);
}

/** Tools that use a server proxy; everything else runs in the browser. */
const WUS_SERVER_TOOLS = ['temp-mail', 'ip-dns-lookup', 'text-summarizer', 'code-explainer', 'restaurant-caption-generator'];

/**
 * New or machine-written pages that are kept out of Google and carry no ad code
 * until they have been expanded and read by a person (AdSense: thin content).
 * They still work for visitors. To release a tool, use
 * /admin/tools (or add its slug to config/reviewed.php). HOLD_NEW_PAGES=false in secrets.php releases everything.
 */
function wus_is_held(array $r): bool
{
    static $dec22 = null, $reviewed = null, $on = null;
    if ($on === null) {
        $flag = env('HOLD_NEW_PAGES', true);
        $on = !($flag === false || $flag === 'false' || $flag === '0');
        $dec22 = require __DIR__ . '/tools-dec22.php';
        $reviewed = array_flip(require __DIR__ . '/reviewed.php');
    }
    $slug = (string) ($r['slug'] ?? '');
    $rule = site_index_rules()[$slug] ?? ''; // set by the owner on /admin/tools
    if ($slug !== '' && $rule !== '') {
        return $rule === 'hold';
    }
    if (!$on || $slug === '' || isset($reviewed[$slug])) {
        return false;
    }
    return !empty($r['auto']) || !empty($r['auto_guide']) || !empty($r['kit']) || isset($dec22[$slug]) || wus_is_held_back($slug);
}

/** Counts used in the homepage copy: {n}, {client}, {server}. */
function wus_tool_counts(array $routes): array
{
    $n = 0;
    $server = 0;
    foreach ($routes as $r) {
        if (!wus_is_tool($r)) { continue; }
        $n++;
        if (in_array($r['slug'], WUS_SERVER_TOOLS, true)) { $server++; }
    }
    return ['{n}' => (string) $n, '{client}' => (string) ($n - $server), '{server}' => (string) $server];
}

/** Replace {n}/{client}/{server} in every string of a route (title, faq...). */
function wus_fill_tokens($value, array $tokens)
{
    if (is_string($value)) {
        return strtr($value, $tokens);
    }
    if (is_array($value)) {
        foreach ($value as $k => $v) {
            $value[$k] = wus_fill_tokens($v, $tokens);
        }
    }
    return $value;
}

/** Category hub pages as route rows keyed by slug (type 'hub'). */
function wus_hub_routes(): array
{
    $hubs = [];
    foreach (wus_categories() as $name => $c) {
        $hubs[$c['slug']] = [
            'slug' => $c['slug'],
            'type' => 'hub',
            'category' => null,
            'hub' => $name,
            'nav' => $c['nav'],
            'title' => $c['title'],
            'h1' => $c['h1'],
            'description' => $c['description'],
            'intro' => $c['intro'],
            'body' => $c['body'] ?? [],
            'faq' => $c['faq'] ?? [],
            'extra' => $c['extra'] ?? [],
            'updated' => '2026-12-12',
        ];
    }
    return $hubs;
}

/** The most useful tools, shown first on the homepage and in the rail. */
function wus_popular_slugs(): array
{
    return ['image-compressor', 'pdf-to-word', 'heic-to-jpg', 'rar-to-zip', 'qr-generator', 'loan-calculator', 'uae-vat-calculator', 'percentage-calculator', 'json-formatter', 'password-generator', 'uae-gratuity-calculator', 'word-counter'];
}

/** Small list for the client-side search box. */
function wus_search_index(array $routes): array
{
    $out = [];
    foreach ($routes as $r) {
        if (!wus_is_tool($r)) { continue; }
        $out[] = [
            's' => $r['slug'],
            'n' => $r['nav'],
            'c' => $r['category'],
            'k' => strtolower(($r['keywords'] ?? '') . ' ' . $r['h1']),
            'i' => wus_categories()[$r['category']]['icon'] ?? 'spark',
        ];
    }
    return $out;
}

/**
 * Version for every script URL: the newest change anywhere in assets/js, so a
 * deploy that touches one tool file is picked up by every browser at once.
 */
function wus_js_version(): int
{
    static $v = null;
    if ($v === null) {
        $v = 1;
        foreach (['', '/core', '/tools', '/tools/shared'] as $sub) {
            foreach (glob(WUS_ROOT . '/assets/js' . $sub . '/*.js') ?: [] as $f) {
                $v = max($v, (int) @filemtime($f));
            }
        }
    }
    return $v;
}

/** Search data as a script. Served by search-index.php and cached by browsers. */
function wus_search_script(array $routes): string
{
    return 'window.__TOOLS__ = ' . json_encode(wus_search_index($routes), JSON_UNESCAPED_SLASHES | JSON_UNESCAPED_UNICODE | JSON_HEX_TAG) . ';';
}

/** Original line icons (24x24, stroke). */
function wus_icon(string $name, string $class = 'h-5 w-5'): string
{
    $paths = [
        'doc'    => '<path d="M14 3H7a2 2 0 00-2 2v14a2 2 0 002 2h10a2 2 0 002-2V8z"/><path d="M14 3v5h5M9 13h6M9 17h4"/>',
        'image'  => '<rect x="3" y="4" width="18" height="16" rx="2"/><circle cx="9" cy="10" r="1.8"/><path d="M21 16l-5-5-9 9"/>',
        'calc'   => '<rect x="5" y="3" width="14" height="18" rx="2"/><path d="M8 7h8M8 12h1M12 12h0M15.5 12h.5M8 16h1M12 16h0M15.5 16h.5"/>',
        'flag'   => '<path d="M5 21V4M5 4h11l-2 4 2 4H5"/>',
        'code'   => '<path d="M9 8l-4 4 4 4M15 8l4 4-4 4M13 6l-2 12"/>',
        'text'   => '<path d="M5 6h14M5 10h14M5 14h9M5 18h6"/>',
        'spark'  => '<path d="M12 3l1.9 5.1L19 10l-5.1 1.9L12 17l-1.9-5.1L5 10l5.1-1.9z"/><path d="M19 17l.7 1.8 1.8.7-1.8.7L19 22l-.7-1.8-1.8-.7 1.8-.7z"/>',
        'shield' => '<path d="M12 3l7 3v6c0 4.4-3 7.9-7 9-4-1.1-7-4.6-7-9V6z"/><path d="M9 12l2 2 4-4"/>',
        'mail'   => '<rect x="3" y="5" width="18" height="14" rx="2"/><path d="M3 7l9 6 9-6"/>',
        'ai'     => '<rect x="5" y="7" width="14" height="12" rx="3"/><path d="M12 3v4M9 12h.01M15 12h.01M9.5 16h5"/>',
        'search' => '<circle cx="11" cy="11" r="7"/><path d="M20 20l-3.5-3.5"/>',
        'arrow'  => '<path d="M5 12h14M13 6l6 6-6 6"/>',
        'lock'   => '<rect x="5" y="11" width="14" height="9" rx="2"/><path d="M8 11V7a4 4 0 018 0v4"/>',
        'check'  => '<circle cx="12" cy="12" r="9"/><path d="M8.5 12.5l2.5 2.5 5-5"/>',
        'device' => '<rect x="3" y="4" width="18" height="12" rx="1.5"/><path d="M8 20h8M12 16v4"/>',
        'bolt'   => '<path d="M13 3L5 14h6l-1 7 8-11h-6z"/>',
        'clock'  => '<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>',
        'share'  => '<circle cx="18" cy="5" r="2.5"/><circle cx="6" cy="12" r="2.5"/><circle cx="18" cy="19" r="2.5"/><path d="M8.2 10.8l7.6-4.4M8.2 13.2l7.6 4.4"/>',
        'archive' => '<rect x="3" y="4" width="18" height="5" rx="1"/><path d="M5 9v10a2 2 0 002 2h10a2 2 0 002-2V9M10 13h4"/>',
        'media'  => '<rect x="3" y="5" width="18" height="14" rx="2"/><path d="M10 9.5v5l4.5-2.5z"/>',
        'laptop' => '<rect x="4" y="5" width="16" height="11" rx="1.5"/><path d="M2 19h20M9.5 19l.5-1.5h4l.5 1.5"/>',
        'case'   => '<rect x="3" y="7" width="18" height="13" rx="1.5"/><path d="M9 7V4.5h6V7M3 13h18M12 12v2.5"/>',
        'horn'   => '<path d="M4 10v4l3 .5L16 19V5L7 9.5zM7 14.5l1.5 5h2.5l-1-4M19.5 9.5a4 4 0 010 5"/>',
        'heart'  => '<path d="M12 20S4 15 4 9.3A4.3 4.3 0 0112 7a4.3 4.3 0 018 2.3C20 15 12 20 12 20z"/>',
        'ruler'  => '<path d="M3 8h18v8H3zM7 8v3M11 8v4.5M15 8v3M19 8v3"/>',
        'cap'    => '<path d="M2 9l10-4.5L22 9l-10 4.5zM6 11v5c3 2.6 9 2.6 12 0v-5M22 9v5.5"/>',
        'sigma'  => '<path d="M18 7V4.5H6l6.5 7.5L6 19.5h12V17"/>',
        'coin'   => '<circle cx="12" cy="12" r="9"/><path d="M15 9c-.6-1-1.7-1.5-3-1.5-1.700 0-3 .8-3 2.200 0 3.100 6 1.500 6 4.600 0 1.400-1.300 2.200-3 2.200-1.400 0-2.500-.6-3-1.600M12 5.500v13"/>',
        'pulse'  => '<path d="M2.500 12.500h4.500l2.500-7 4.500 13 2.500-6h5"/>',
        'flask'  => '<path d="M9 3h6M10 3v6L4.500 18.500A1.700 1.700 0 006 21h12a1.700 1.700 0 001.500-2.500L14 9V3M7.500 15h9"/>',
        'hammer' => '<path d="M13 8l-9.500 9.500 3 3L16 11M11 6l3-3h4l3.500 3.500-3 3L16 7l-3 1z"/>',
        'dice'   => '<rect x="4" y="4" width="16" height="16" rx="2.500"/><path d="M8.500 8.500h.01M15.500 8.500h.01M12 12h.01M8.500 15.500h.01M15.500 15.500h.01" stroke-width="2.600"/>',
        'pin'    => '<path d="M9 3h6l-1 6 3.500 3.500h-11L10 9zM12 12.500V21"/>',
        'file'   => '<path d="M12 16V5M8 9l4-4 4 4M4 15v4.500h16V15"/>',
        'link'   => '<path d="M10 14a4 4 0 005.7 0l3-3a4 4 0 00-5.7-5.7l-1 1"/><path d="M14 10a4 4 0 00-5.7 0l-3 3a4 4 0 005.7 5.7l1-1"/>',
    ];
    $p = $paths[$name] ?? $paths['spark'];
    return '<svg class="' . e($class) . '" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' . $p . '</svg>';
}

/** Colour group (1-7) of a category icon. Same groups as the homepage wall and the .tool-icon-* rules in styles.css. */
function wus_tone(string $icon): int
{
    foreach ([1 => 'doc archive laptop', 2 => 'image media', 3 => 'case horn heart ai flag', 4 => 'coin calc sigma ruler', 5 => 'cap flask text', 6 => 'code shield mail device', 7 => 'clock pulse hammer dice'] as $n => $icons) {
        if (in_array($icon, explode(' ', $icons), true)) { return $n; }
    }
    return 1;
}

/** One tool card (icon, name, description). */
function wus_tool_card(array $r, bool $showCategory = false): void
{
    $icon = wus_categories()[$r['category']]['icon'] ?? 'spark';
    ?>
<a href="/<?= e($r['slug']) ?>" class="tool-card group" data-tool-card data-cat="<?= e($r['category']) ?>">
  <span class="tool-icon tool-icon-<?= e($icon) ?>"><?= wus_icon($icon) ?></span>
  <span class="min-w-0">
    <?php if ($showCategory): ?><span class="tool-card-cat"><?= e($r['category']) ?></span><?php endif; ?>
    <span class="tool-card-title"><?= e($r['nav']) ?></span>
    <span class="tool-card-desc"><?= e($r['description']) ?></span>
  </span>
</a>
    <?php
}
