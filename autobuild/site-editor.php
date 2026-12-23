<?php
/**
 * autobuild/site-editor.php - change the site by chatting.
 * ---------------------------------------------------------------------------
 * Gemini reads the current settings and the owner's message and answers with
 * a list of changes. Every change is checked against a strict whitelist
 * (colours, fonts, banner, homepage text and sections, menu links, hidden
 * tools, pages, CSS without imports or scripts) before it is saved. A
 * snapshot is kept before each change so "undo" always works.
 */

declare(strict_types=1);

require_once __DIR__ . '/builder.php';

const SITE_CSS_BANNED = '/<|>|@import|url\s*\(|expression\s*\(|javascript:|behavio(u)?r\s*:|-moz-binding|\\\\|@charset|@namespace/i';

function site_snapshot(): array
{
    $pages = [];
    foreach (glob(site_dir('pages') . '/*.json') ?: [] as $f) {
        $pages[basename($f)] = (string) file_get_contents($f);
    }
    $sf = site_dir() . '/settings.json';
    return ['settings' => is_file($sf) ? (string) file_get_contents($sf) : '', 'pages' => $pages];
}

function site_restore(array $snap): void
{
    $sf = site_dir() . '/settings.json';
    if ($snap['settings'] === '') {
        @unlink($sf);
    } else {
        file_put_contents($sf, $snap['settings'], LOCK_EX);
    }
    foreach (glob(site_dir('pages') . '/*.json') ?: [] as $f) {
        @unlink($f);
    }
    foreach ($snap['pages'] as $name => $json) {
        if (preg_match('/^[a-z0-9-]+\.json$/', $name)) {
            file_put_contents(site_dir('pages') . '/' . $name, $json, LOCK_EX);
        }
    }
}

function site_history_push(string $what): void
{
    $file = site_dir('history') . '/' . date('Ymd-His') . '-' . sprintf('%06d', (int) (fmod(microtime(true), 1) * 1e6)) . bin2hex(random_bytes(2)) . '.json';
    file_put_contents($file, json_encode(['what' => $what, 'snap' => site_snapshot()], JSON_UNESCAPED_UNICODE), LOCK_EX);
    $all = glob(site_dir('history') . '/*.json') ?: [];
    sort($all);
    foreach (array_slice($all, 0, max(0, count($all) - 60)) as $old) {
        @unlink($old);
    }
}

/** Undo the last change. Returns a message. */
function site_undo(): string
{
    $all = glob(site_dir('history') . '/*.json') ?: [];
    sort($all);
    $last = end($all);
    if (!$last) {
        return 'There is nothing to undo.';
    }
    $h = json_decode((string) file_get_contents($last), true) ?: [];
    site_restore($h['snap'] ?? ['settings' => '', 'pages' => []]);
    @unlink($last);
    return 'Undone: ' . ($h['what'] ?? 'the last change') . '. The site is back to how it was before.';
}

/** Reset the look (not pages or hidden tools) to the original design. */
function site_reset_design(): string
{
    site_history_push('reset the design');
    $s = site_settings(true);
    foreach (['brand_color', 'font', 'corners', 'theme_mode', 'custom_css', 'home_order', 'home_hidden', 'hero', 'banner'] as $k) {
        $s[$k] = SITE_DEFAULTS[$k];
    }
    file_put_contents(site_dir() . '/settings.json', json_encode($s, JSON_PRETTY_PRINT | JSON_UNESCAPED_SLASHES | JSON_UNESCAPED_UNICODE), LOCK_EX);
    return 'The design is back to the original Shehanly look. Your pages and hidden tools were kept. Type "undo" to bring your design back.';
}

function site_clean_text($v, int $max, string $name): string
{
    $s = trim(strip_tags((string) $v));
    if (mb_strlen($s) > $max) {
        throw new InvalidArgumentException("$name is too long (max $max)");
    }
    if (preg_match(AUTO_BANNED, $s)) {
        throw new InvalidArgumentException("$name touches a banned topic");
    }
    return $s;
}

function site_clean_url($v): string
{
    $u = trim((string) $v);
    if ($u === '') {
        return '';
    }
    if (preg_match('#^/[a-z0-9\-/\#?=&._]*$#i', $u) || preg_match('#^https://[a-z0-9.\-]+(/[^\s"\'<>]*)?$#i', $u) || preg_match('#^mailto:[^\s"\'<>]+$#i', $u)) {
        return $u;
    }
    throw new InvalidArgumentException("link $u is not allowed (use /page or https://...)");
}

function site_clean_blocks($blocks): array
{
    $out = [];
    foreach (array_slice((array) $blocks, 0, 80) as $b) {
        if (is_string($b)) {
            $t = site_clean_text($b, 2500, 'paragraph');
            if ($t !== '') {
                $out[] = $t;
            }
        } elseif (is_array($b)) {
            if (isset($b['h2'])) {
                $out[] = ['h2' => site_clean_text($b['h2'], 140, 'heading')];
            } elseif (isset($b['h3'])) {
                $out[] = ['h3' => site_clean_text($b['h3'], 140, 'heading')];
            } elseif (isset($b['ul'])) {
                $out[] = ['ul' => array_values(array_filter(array_map(static fn ($li) => site_clean_text($li, 500, 'list item'), array_slice((array) $b['ul'], 0, 30))))];
            } elseif (isset($b['link']) && is_array($b['link'])) {
                $out[] = ['link' => ['href' => site_clean_url($b['link']['href'] ?? ''), 'text' => site_clean_text($b['link']['text'] ?? '', 120, 'link text')]];
            }
        }
    }
    return $out;
}

/** Checks one change list from the AI and applies it to copies. Throws on anything not allowed. */
function site_apply_changes(array $c, array $tools): array
{
    $s = site_settings(true);
    $set = is_array($c['set'] ?? null) ? $c['set'] : [];
    foreach ($set as $k => $v) {
        switch ($k) {
            case 'brand_color':
                if (!preg_match('/^#[0-9a-f]{6}$/i', (string) $v)) {
                    throw new InvalidArgumentException('brand_color must be #rrggbb');
                }
                $s[$k] = strtolower((string) $v);
                break;
            case 'font':
                if (!isset(SITE_FONTS[$v])) {
                    throw new InvalidArgumentException('unknown font');
                }
                $s[$k] = $v;
                break;
            case 'corners':
            case 'theme_mode':
                $ok = $k === 'corners' ? ['sharp', 'normal', 'round'] : ['auto', 'light', 'dark'];
                if (!in_array($v, $ok, true)) {
                    throw new InvalidArgumentException("$k must be one of " . implode(', ', $ok));
                }
                $s[$k] = $v;
                break;
            case 'banner':
                $v = (array) $v;
                $s['banner'] = [
                    'on' => (bool) ($v['on'] ?? $s['banner']['on']),
                    'text' => site_clean_text($v['text'] ?? $s['banner']['text'], 200, 'banner text'),
                    'link' => site_clean_url($v['link'] ?? $s['banner']['link']),
                    'style' => in_array($v['style'] ?? '', ['promo', 'info', 'warning'], true) ? $v['style'] : $s['banner']['style'],
                ];
                break;
            case 'hero':
                $v = (array) $v;
                $s['hero'] = [
                    'badge' => site_clean_text($v['badge'] ?? $s['hero']['badge'], 90, 'hero badge'),
                    'headline' => site_clean_text($v['headline'] ?? $s['hero']['headline'], 90, 'headline'),
                    'intro' => site_clean_text($v['intro'] ?? $s['hero']['intro'], 300, 'intro'),
                ];
                break;
            case 'home_order':
                $order = array_values(array_intersect((array) $v, SITE_HOME_PARTS));
                $s[$k] = array_values(array_unique(array_merge($order, SITE_HOME_PARTS)));
                break;
            case 'home_hidden':
                $s[$k] = array_values(array_intersect((array) $v, SITE_HOME_PARTS));
                break;
            case 'hidden_tools':
                $bad = array_diff((array) $v, $tools);
                if ($bad) {
                    throw new InvalidArgumentException('unknown tool slugs: ' . implode(', ', array_slice($bad, 0, 5)));
                }
                $s[$k] = array_values(array_unique((array) $v));
                break;
            case 'nav_links':
                $links = [];
                foreach (array_slice((array) $v, 0, 5) as $l) {
                    if (is_array($l) && trim((string) ($l['label'] ?? '')) !== '') {
                        $links[] = ['label' => site_clean_text($l['label'], 30, 'menu label'), 'url' => site_clean_url($l['url'] ?? '') ?: '/'];
                    }
                }
                $s[$k] = $links;
                break;
            case 'footer_note':
                $s[$k] = site_clean_text($v, 200, 'footer note');
                break;
            case 'custom_css':
                $css = trim((string) $v);
                if (strlen($css) > 12000 || preg_match(SITE_CSS_BANNED, $css)) {
                    throw new InvalidArgumentException('custom_css has something not allowed (no imports, url(), <, >, backslashes; max 12 KB)');
                }
                if (substr_count($css, '{') !== substr_count($css, '}')) {
                    throw new InvalidArgumentException('custom_css braces do not match');
                }
                $s[$k] = $css;
                break;
            default:
                throw new InvalidArgumentException("unknown setting $k");
        }
    }
    $pages = [];
    foreach (array_slice((array) ($c['pages_upsert'] ?? []), 0, 5) as $p) {
        if (!is_array($p)) {
            continue;
        }
        $slug = strtolower(trim((string) ($p['slug'] ?? ''), '/ '));
        if (!preg_match('/^[a-z0-9][a-z0-9-]{1,60}$/', $slug) || preg_match('/^(shop|account|sell|admin|api|assets|autobuild|storage|config|commerce|blog|feed|sitemap)/', $slug)) {
            throw new InvalidArgumentException("page slug $slug is not allowed");
        }
        $existing = wus_all_routes()[$slug] ?? null;
        if ($existing && empty($existing['site_page'])) {
            throw new InvalidArgumentException("/$slug is already used by another page or tool");
        }
        $pages[$slug] = [
            'slug' => $slug,
            'nav' => preg_match('/\p{L}.*\p{L}/u', (string) ($p['nav'] ?? '')) ? site_clean_text($p['nav'], 40, 'menu name') : mb_strimwidth(site_clean_text($p['h1'] ?? $slug, 120, 'h1'), 0, 40, '…'),
            'title' => site_clean_text($p['title'] ?? $p['h1'] ?? '', 90, 'title'),
            'h1' => site_clean_text($p['h1'] ?? '', 120, 'h1'),
            'description' => site_clean_text($p['description'] ?? '', 200, 'description'),
            'intro' => site_clean_text($p['intro'] ?? '', 600, 'intro'),
            'body' => site_clean_blocks($p['body'] ?? []),
        ];
        if ($pages[$slug]['h1'] === '' || $pages[$slug]['title'] === '') {
            throw new InvalidArgumentException("page $slug needs a title and h1");
        }
    }
    $delete = [];
    foreach ((array) ($c['pages_delete'] ?? []) as $slug) {
        $slug = strtolower(trim((string) $slug, '/ '));
        if (preg_match('/^[a-z0-9-]+$/', $slug) && is_file(site_dir('pages') . "/$slug.json")) {
            $delete[] = $slug;
        }
    }
    return [$s, $pages, $delete];
}

/** One chat message -> Gemini -> checked changes -> saved. Returns [message, links]. */
function site_ai_change(string $instruction): array
{
    $instruction = mb_substr(trim(strip_tags($instruction)), 0, 1200);
    if (preg_match('/^\s*(undo|go back|revert)\b/i', $instruction)) {
        $m = site_undo();
        site_audit('site.undo', ['result' => $m]);
        return [$m, ['/']];
    }
    if (preg_match('/^\s*reset (the )?(design|theme|look)\b/i', $instruction)) {
        $m = site_reset_design();
        site_audit('site.reset_design', []);
        return [$m, ['/']];
    }
    $routes = wus_all_routes();
    $tools = [];
    foreach (require WUS_ROOT . '/config/routes.php' as $slug => $r) {
        if (($r['type'] ?? 'tool') === 'tool' && $slug !== 'home') {
            $tools[$slug] = $r['nav'] ?? $slug;
        }
    }
    $pages = [];
    foreach (site_pages() as $slug => $p) {
        $pages[$slug] = ['nav' => $p['nav'], 'h1' => $p['h1'], 'intro' => $p['intro'], 'body' => $p['body']];
    }
    $sys = AUTO_VOICE . ' You are also the site\'s designer and editor. You change the live site ONLY through the JSON format below. Reply with one JSON object only.';
    $user = 'The owner typed: "' . str_replace('"', "'", $instruction) . '".' . "\n\n"
        . 'Current settings: ' . json_encode(site_settings(true), JSON_UNESCAPED_SLASHES | JSON_UNESCAPED_UNICODE) . "\n"
        . 'Pages made earlier from this chat: ' . json_encode($pages, JSON_UNESCAPED_SLASHES | JSON_UNESCAPED_UNICODE) . "\n"
        . 'All tool slugs (for hidden_tools): ' . implode(', ', array_keys($tools)) . "\n\n"
        . 'You can change: brand_color ("#rrggbb", the main colour of buttons and links), font (' . implode('|', array_keys(SITE_FONTS)) . '), corners (sharp|normal|round), theme_mode (auto|light|dark), '
        . 'banner {on, text, link, style: promo|info|warning} (a bar above the header on every page), hero {badge, headline, intro} (homepage top; empty string = original text), '
        . 'home_order (array of ' . implode(', ', SITE_HOME_PARTS) . '; the hero always stays first), home_hidden (array of the same keys to hide), hidden_tools (full list of tool slugs to hide from the site), '
        . 'nav_links (up to 5 [{label, url}] in the top menu), footer_note (short text), custom_css (plain CSS for extra styling; no @import, no url(), no < or >; useful classes: .site-header .hero .hero-badge .section-title .btn .btn-primary .card .tool-card .post-card .cat-tile .feature .site-footer; dark mode via .dark prefix). '
        . 'You can also create or replace pages with pages_upsert [{slug, nav, title (30-70 chars), h1, description (100-160 chars), intro, body: [ "paragraph", {"h2": "..."}, {"h3": "..."}, {"ul": ["..."]}, {"link": {"href": "/page or https://...", "text": "..."}} ]}] and delete them with pages_delete [slugs]. Pages appear in the footer and can be linked from nav_links. '
        . 'Only change what the owner asked for. For lists (hidden_tools, nav_links, home_order, home_hidden) send the full new list. Write page text in Shehan\'s plain, honest first-person voice, never invent prices, results, clients, reviews, partner businesses, apps or products that the owner did not name in this message (if the owner asks for a page about things he has not described, write it with clear [fill in: ...] placeholders and say so in "reply"). Everything must be honest enough to pass a Google AdSense review. '
        . 'If the request needs something outside this format (new server code, payments, other sites), do not invent it: leave set empty and explain in "reply" what the owner can do instead (for new tools say: type the tool idea in the build chat). '
        . 'JSON shape: {"set": {only changed keys}, "pages_upsert": [], "pages_delete": [], "reply": "one or two friendly sentences telling the owner what changed"}.';
    $last = '';
    for ($try = 1; $try <= 3; $try++) {
        auto_progress("Attempt $try/3: Gemini is planning the change", 10 + ($try - 1) * 25);
        try {
            $c = auto_ai($sys, $user);
            [$s, $newPages, $delete] = site_apply_changes($c, array_keys($tools));
            foreach ((array) ($c['set'] ?? []) as $k => $v) {
                auto_progress('  set ' . $k . ' = ' . mb_substr(is_string($v) ? $v : json_encode($v, JSON_UNESCAPED_SLASHES | JSON_UNESCAPED_UNICODE), 0, 160));
            }
            foreach ($newPages as $slug => $p) {
                auto_progress("  page /$slug: " . $p['h1'] . ' (' . count($p['body']) . ' blocks)');
            }
            foreach ($delete as $slug) {
                auto_progress("  delete page /$slug");
            }
            if (!($c['set'] ?? []) && !$newPages && !$delete) {
                return [site_clean_text($c['reply'] ?? 'I could not turn that into a change. Try saying it differently.', 600, 'reply'), []];
            }
            if (auto_should_stop()) {
                return ['Stopped. Nothing was changed.', []];
            }
            auto_progress('Checks passed, saved as a DRAFT (nothing is public until you click Publish)', 85);
            $changes = [];
            $before = site_settings(true);
            foreach ($s as $k => $v) {
                if ($v !== $before[$k]) {
                    $changes[] = $k;
                }
            }
            $reply = mb_substr(trim(strip_tags((string) ($c['reply'] ?? 'Done.'))), 0, 600);
            $draft = [
                'token' => bin2hex(random_bytes(24)), 'created' => time(), 'instruction' => mb_substr($instruction, 0, 300),
                'reply' => $reply, 'settings' => $s, 'pages' => $newPages, 'delete' => $delete, 'changed' => $changes,
            ];
            file_put_contents(site_dir() . '/draft.json', json_encode($draft, JSON_PRETTY_PRINT | JSON_UNESCAPED_SLASHES | JSON_UNESCAPED_UNICODE), LOCK_EX);
            site_audit('site.draft', ['instruction' => $draft['instruction'], 'changed' => $changes, 'pages' => array_keys($newPages), 'delete' => $delete]);
            return [$reply . ' This is a draft: click Preview to see it on the site, then Publish (or Discard).', []];
        } catch (Throwable $e) {
            if ($e instanceof AiLimitException) {
                return [$e->getMessage() . ' Nothing was changed.', []];
            }
            $last = $e->getMessage();
            auto_log("site change attempt $try rejected: $last");
            if (strpos($last, 'AI_API_KEY') !== false) {
                return [$last, []];
            }
        }
    }
    return ['I could not make that change safely (last reason: ' . $last . '). Try saying it a bit differently.', []];
}

function site_draft(): ?array
{
    $f = site_dir() . '/draft.json';
    $d = is_file($f) ? (json_decode((string) file_get_contents($f), true) ?: null) : null;
    return $d ?: null;
}

/** Makes the draft live (snapshot first, so "undo" works). Returns a message. */
function site_publish(): array
{
    $d = site_draft();
    if (!$d) {
        return ['There is no draft to publish.', []];
    }
    site_history_push(mb_substr((string) $d['instruction'], 0, 120));
    file_put_contents(site_dir() . '/settings.json', json_encode($d['settings'], JSON_PRETTY_PRINT | JSON_UNESCAPED_SLASHES | JSON_UNESCAPED_UNICODE), LOCK_EX);
    foreach ($d['pages'] as $slug => $p) {
        if (preg_match('/^[a-z0-9-]+$/', (string) $slug)) {
            file_put_contents(site_dir('pages') . "/$slug.json", json_encode($p, JSON_PRETTY_PRINT | JSON_UNESCAPED_SLASHES | JSON_UNESCAPED_UNICODE), LOCK_EX);
        }
    }
    foreach ($d['delete'] as $slug) {
        if (preg_match('/^[a-z0-9-]+$/', (string) $slug)) {
            @unlink(site_dir('pages') . "/$slug.json");
        }
    }
    @unlink(site_dir() . '/draft.json');
    site_audit('site.publish', ['instruction' => $d['instruction'], 'changed' => $d['changed'], 'pages' => array_keys($d['pages']), 'delete' => $d['delete']]);
    $links = array_merge(['/'], array_map(static fn ($x) => '/' . $x, array_keys($d['pages'])));
    if ($d['pages']) {
        try {
            auto_indexnow(array_map(static fn ($x) => '/' . $x, array_keys($d['pages'])));
        } catch (Throwable $e) {
        }
    }
    return ['Published. The change is live now. Type "undo" to change it back.', $links];
}

function site_discard(): string
{
    $d = site_draft();
    @unlink(site_dir() . '/draft.json');
    if ($d) {
        site_audit('site.discard', ['instruction' => $d['instruction']]);
    }
    return $d ? 'Draft discarded. Nothing on the site changed.' : 'There was no draft.';
}
