<?php
/**
 * commerce/admin.php - the owner's dashboard at /admin.
 *   /admin           overview: visitors, health, what needs attention
 *   /admin/tools     find any tool, hide it, or open it to Google and ads
 *   /admin/site      colours, banner, homepage and menu, with undo
 *   /admin/feedback  votes and comments, and searches that found nothing
 *   /admin/builder   the auto-builder: pause it, see its log, remove its pages
 *   /admin/users     accounts
 *   /admin/activity  who changed what
 * /admin/shop and /admin/build live in commerce/index.php and use the same frame.
 * Every page needs the admin login; every change is a POST with the CSRF check
 * (commerce/index.php) and is written to the activity log.
 */

declare(strict_types=1);

const ADMIN_MENU = [
    '' => ['Overview', 'bolt'], 'tools' => ['Tools', 'archive'], 'site' => ['Design & homepage', 'image'], 'feedback' => ['Feedback & searches', 'mail'],
    'builder' => ['Auto-builder', 'ai'], 'build' => ['Build chat', 'spark'], 'shop' => ['Shop', 'calc'], 'users' => ['Accounts', 'shield'], 'activity' => ['Activity', 'clock'],
];
const ADMIN_PER_PAGE = 50;

/** Page frame with the side menu. Same arguments as shop_page(). */
function admin_page(string $title, callable $body, array $opts = []): void
{
    require_admin();
    $here = explode('/', trim((string) parse_url($_SERVER['REQUEST_URI'] ?? '', PHP_URL_PATH), '/'))[1] ?? '';
    header('Content-Type: text/html; charset=utf-8');
    header('X-Frame-Options: DENY');
    header('X-Robots-Tag: noindex, nofollow');
    header('Cache-Control: private, no-store');
    header('Referrer-Policy: same-origin');
    ?><!DOCTYPE html>
<html lang="en">
<head>
<meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><meta name="robots" content="noindex, nofollow">
<title><?= e($title) ?> | Shehanly admin</title>
<script>(function(){try{var s=localStorage.getItem('wus-theme');document.documentElement.classList.toggle('dark',s?s==='dark':matchMedia('(prefers-color-scheme: dark)').matches);}catch(e){}})();</script>
<link rel="icon" href="/assets/img/favicon.svg" type="image/svg+xml">
<link rel="stylesheet" href="/assets/css/app.css?v=<?= (int) @filemtime(WUS_ROOT . '/assets/css/app.css') ?>">
<link rel="stylesheet" href="/assets/css/styles.css?v=<?= (int) @filemtime(WUS_ROOT . '/assets/css/styles.css') ?>">
<style>
.adm{display:grid;grid-template-columns:230px minmax(0,1fr);min-height:100vh}
.adm-side{border-right:1px solid rgba(100,116,139,.25);padding:18px 12px;position:sticky;top:0;height:100vh;overflow:auto}
.adm-link{display:flex;align-items:center;gap:10px;padding:9px 12px;border-radius:10px;font-size:14px;font-weight:600;color:inherit;white-space:nowrap}
.adm-link:hover{background:rgba(100,116,139,.12)}.adm-link[aria-current]{background:#2c56c9;color:#fff}
.adm-main{padding:22px clamp(14px,3vw,34px) 60px;max-width:1240px;width:100%}
.adm-t{width:100%;border-collapse:collapse;font-size:14px}.adm-t th{text-align:left;font-size:12px;color:#64748b;font-weight:600;padding:8px 10px;white-space:nowrap}.adm-t td{padding:9px 10px;border-top:1px solid rgba(100,116,139,.2);vertical-align:top}
.adm-tag{display:inline-block;border-radius:99px;padding:2px 9px;font-size:12px;font-weight:600;white-space:nowrap}
.t-green{background:#dcfce7;color:#166534}.t-amber{background:#fef3c7;color:#92400e}.t-grey{background:#e2e8f0;color:#334155}.t-red{background:#fee2e2;color:#991b1b}.t-blue{background:#dbeafe;color:#1e40af}
.adm-bars{display:flex;align-items:flex-end;gap:3px;height:130px}.adm-bars span{flex:1;background:#2c56c9;border-radius:3px 3px 0 0;min-height:2px}.dark .adm-bars span{background:#7f9cf5}
input[type=color].field{height:44px;padding:4px}
@media(max-width:860px){.adm{display:block}.adm-side{position:static;height:auto;border-right:0;border-bottom:1px solid rgba(100,116,139,.25);padding:10px}.adm-nav{display:flex;overflow-x:auto;gap:4px}.adm-side .hide-s{display:none}}
</style>
</head>
<body class="bg-slate-50 text-slate-800 antialiased dark:bg-slate-950 dark:text-slate-200">
<div class="adm">
<aside class="adm-side">
  <a href="/admin" class="hide-s mb-4 flex items-center gap-2 px-2 font-bold"><span class="logo-mark">SH</span> Admin</a>
  <nav class="adm-nav" aria-label="Admin">
    <?php foreach (ADMIN_MENU as $k => [$label, $icon]): ?>
    <a class="adm-link" href="/admin<?= $k === '' ? '' : '/' . $k ?>"<?= $k === $here ? ' aria-current="page"' : '' ?>><?= wus_icon($icon, 'h-4 w-4 flex-none') ?> <?= e($label) ?></a>
    <?php endforeach; ?>
    <a class="adm-link" href="/" target="_blank" rel="noopener"><?= wus_icon('arrow', 'h-4 w-4 flex-none') ?> View site</a>
  </nav>
  <form method="post" action="/account/logout" class="hide-s mt-4 px-2"><?= csrf_field() ?><button class="btn btn-ghost btn-sm" type="submit">Log out</button></form>
</aside>
<main class="adm-main" id="main">
<?php foreach (flashes() as [$type, $msg]): ?><div class="alert alert-<?= e($type === 'ok' ? 'success' : ($type === 'error' ? 'error' : 'info')) ?> mb-4" role="status"><?= e($msg) ?></div><?php endforeach; ?>
<h1 class="page-title"><?= e($title) ?></h1>
<?php $body(); ?>
</main>
</div>
</body>
</html>
<?php
    exit;
}

/* ------------------------------------------------------------ data helpers */

function admin_json(string $rel): array
{
    $f = WUS_ROOT . '/storage/' . $rel;
    return is_file($f) ? (json_decode((string) file_get_contents($f), true) ?: []) : [];
}

function admin_save(string $rel, array $data): bool
{
    $f = WUS_ROOT . '/storage/' . $rel;
    if (!is_dir(dirname($f))) { @mkdir(dirname($f), 0755, true); }
    $tmp = $f . '.' . bin2hex(random_bytes(4)) . '.tmp';
    return @file_put_contents($tmp, json_encode($data, JSON_PRETTY_PRINT | JSON_UNESCAPED_SLASHES | JSON_UNESCAPED_UNICODE)) !== false && @rename($tmp, $f);
}

/** Every tool and self-written guide, hidden ones too. */
function admin_items(): array
{
    static $items = null;
    if ($items !== null) { return $items; }
    $raw = array_replace((array) require WUS_ROOT . '/config/routes.php', (array) require WUS_ROOT . '/config/pages-zzzzzz-auto.php');
    return $items = array_filter($raw, static fn ($r) => wus_is_tool($r) || !empty($r['auto_guide']));
}

/** slug => opens, over the last $days days; and the daily totals. */
function admin_opens(int $days): array
{
    $by = [];
    $daily = [];
    for ($i = $days - 1; $i >= 0; $i--) {
        $d = gmdate('Y-m-d', time() - $i * 86400);
        $x = array_map('intval', admin_json('stats/' . $d . '.json'));
        $daily[$d] = array_sum($x);
        foreach ($x as $s => $n) { $by[$s] = ($by[$s] ?? 0) + $n; }
    }
    arsort($by);
    return [$by, $daily];
}

function admin_feedback(): array
{
    $f = WUS_ROOT . '/storage/feedback.jsonl';
    $done = admin_json('feedback-done.json');
    $out = [];
    foreach (is_file($f) ? (file($f, FILE_IGNORE_NEW_LINES | FILE_SKIP_EMPTY_LINES) ?: []) : [] as $l) {
        $r = json_decode($l, true);
        if (is_array($r) && !empty($r['tool'])) {
            $r['id'] = substr(sha1($l), 0, 16);
            $r['done'] = isset($done[$r['id']]);
            $out[] = $r + ['reason' => '', 'comment' => '', 't' => ''];
        }
    }
    return array_reverse($out);
}

/** 'hidden' | 'live' | 'ready' | 'waiting' */
function admin_status(array $r, array $hidden, array $full): string
{
    if (isset($hidden[$r['slug']])) { return 'hidden'; }
    if (!wus_is_held($r)) { return 'live'; }
    return isset($full[$r['slug']]) ? 'ready' : 'waiting';
}
const ADMIN_STATUS = ['live' => ['In Google', 't-green'], 'ready' => ['Page written, waiting', 't-blue'], 'waiting' => ['Not in Google', 't-amber'], 'hidden' => ['Hidden', 't-grey']];

function admin_full_pages(): array { return (array) require WUS_ROOT . '/config/tool-content-top.php'; }
function admin_time(string $t): string { $x = strtotime($t); return $x ? (new DateTime('@' . $x))->setTimezone(new DateTimeZone((string) env('OWNER_TIMEZONE', 'Asia/Dubai')))->format('j M, H:i') : $t; }
function admin_on($v): bool { return $v === true || $v === 1 || $v === '1' || $v === 'true'; }
function admin_paused(): bool { return is_file(WUS_ROOT . '/storage/autobuild/paused'); }
function admin_stat(string $label, string $value, string $href = '', string $hint = ''): void
{
    $in = '<p class="stat-label">' . e($label) . '</p><p class="stat-value">' . e($value) . '</p>' . ($hint !== '' ? '<p class="hint mt-1">' . e($hint) . '</p>' : '');
    echo $href !== '' ? '<a class="stat block hover:shadow-md" href="' . e($href) . '">' . $in . '</a>' : '<div class="stat">' . $in . '</div>';
}

/* ---------------------------------------------------------------- overview */

function page_admin_home(): void
{
    require_admin();
    $items = admin_items();
    $hidden = array_flip(site_settings(true)['hidden_tools']);
    $full = admin_full_pages();
    $count = ['live' => 0, 'ready' => 0, 'waiting' => 0, 'hidden' => 0];
    foreach ($items as $r) { $count[admin_status($r, $hidden, $full)]++; }
    [$by, $daily] = admin_opens(30);
    $fb = array_filter(admin_feedback(), static fn ($r) => strtotime((string) $r['t']) > time() - 30 * 86400);
    $up = count(array_filter($fb, static fn ($r) => $r['rating'] === 'up'));
    $open = count(array_filter($fb, static fn ($r) => $r['rating'] === 'down' && !$r['done']));
    $todo = [];
    $n = (int) val("SELECT COUNT(*) FROM sellers WHERE status = 'pending'");
    if ($n) { $todo[] = [$n . ' seller application' . ($n > 1 ? 's' : '') . ' to answer', '/admin/shop']; }
    $n = (int) val("SELECT COUNT(*) FROM products WHERE status = 'pending'");
    if ($n) { $todo[] = [$n . ' product' . ($n > 1 ? 's' : '') . ' to review', '/admin/shop']; }
    if ($open) { $todo[] = [$open . ' problem report' . ($open > 1 ? 's' : '') . ' from visitors', '/admin/feedback']; }
    if (is_file(WUS_ROOT . '/storage/site/draft.json')) { $todo[] = ['A site draft is waiting to be published', '/admin/build']; }
    if ($count['ready']) { $todo[] = [$count['ready'] . ' written pages are ready for you to read and open to Google', '/admin/tools?status=ready']; }
    $log = WUS_ROOT . '/storage/autobuild/log.txt';
    $health = [
        ['Files can be saved', is_writable(WUS_ROOT . '/storage'), 'The storage folder is not writable.'],
        ['AI key', !in_array((string) env('AI_API_KEY', ''), ['', 'sk-replace-me'], true), 'Add AI_API_KEY in config/secrets.php.'],
        ['PayPal (' . (string) env('PAYPAL_MODE', 'sandbox') . ')', paypal_ready(), 'Add the PayPal keys in config/secrets.php.'],
        ['Auto-builder', admin_on(env('AUTOBUILD_ENABLED', false)) && !admin_paused(), admin_paused() ? 'You paused it.' : 'Switched off in config/secrets.php.'],
        ['Builder ran in the last 2 days', is_file($log) && filemtime($log) > time() - 2 * 86400, is_file($log) ? 'Last entry ' . admin_time(date('c', (int) filemtime($log))) . '. Check the cron jobs in Hostinger.' : 'It has not run yet.'],
        ['Email sending', (string) env('SMTP_PASS', '') !== '', 'SMTP is not set up, so mail may land in spam.'],
    ];
    $max = max(1, ...array_values($daily));
    $days = array_keys($daily);
    admin_page('Overview', static function () use ($items, $count, $by, $daily, $days, $max, $fb, $up, $todo, $health): void { ?>
<div class="mt-5 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
<?php
    admin_stat('Tool opens today', number_format((int) end($daily)));
    admin_stat('Tool opens, 7 days', number_format(array_sum(array_slice($daily, -7))));
    admin_stat('Pages in Google', number_format($count['live']), '/admin/tools?status=live', 'of ' . number_format(count($items)) . ' tools and auto guides');
    admin_stat('Happy visitors, 30 days', $fb ? round($up / count($fb) * 100) . '%' : 'No votes yet', '/admin/feedback', count($fb) . ' votes');
?>
</div>

<section class="card mt-5"><h2 class="font-semibold">Needs your attention</h2>
<?php if (!$todo): ?><p class="mt-2 text-sm">Nothing right now.</p><?php else: ?><ul class="mt-2 space-y-2 text-sm"><?php foreach ($todo as [$t, $h]): ?><li><a class="font-semibold text-brand-600 hover:underline dark:text-brand-400" href="<?= e($h) ?>"><?= e($t) ?> &rarr;</a></li><?php endforeach; ?></ul><?php endif; ?></section>

<div class="mt-5 grid gap-5 lg:grid-cols-2">
<section class="card"><h2 class="font-semibold">Tool opens per day, last 30 days</h2>
<div class="adm-bars mt-4" role="img" aria-label="Tool opens per day. Highest day <?= (int) $max ?>, total <?= (int) array_sum($daily) ?>."><?php foreach ($daily as $d => $n): ?><span style="height:<?= round($n / $max * 100, 1) ?>%" title="<?= e(date('j M', strtotime($d)) . ': ' . $n) ?>"></span><?php endforeach; ?></div>
<div class="hint mt-1 flex justify-between"><span><?= e(date('j M', strtotime($days[0]))) ?></span><span>highest day: <?= number_format($max === 1 && !array_sum($daily) ? 0 : $max) ?></span><span>today</span></div>
<p class="hint mt-2">Counted on this site since 23 Dec 2026. People who stay under 4 seconds are left out, so it will differ from Google Analytics.</p></section>
<section class="card"><h2 class="font-semibold">Most used tools, 30 days</h2>
<?php if (!$by): ?><p class="mt-2 text-sm">No visits counted yet. Numbers appear as people open tools.</p><?php else: ?><table class="adm-t mt-2"><?php foreach (array_slice($by, 0, 8, true) as $s => $n): ?><tr><td><a class="hover:underline" href="/<?= e((string) $s) ?>" target="_blank" rel="noopener"><?= e($items[$s]['nav'] ?? (string) $s) ?></a></td><td style="text-align:right"><?= number_format($n) ?></td></tr><?php endforeach; ?></table><?php endif; ?></section>
<section class="card"><h2 class="font-semibold">Site health</h2><table class="adm-t mt-2"><?php foreach ($health as [$t, $ok, $why]): ?><tr><td><?= e($t) ?><?php if (!$ok): ?><p class="hint"><?= e($why) ?></p><?php endif; ?></td><td style="text-align:right"><span class="adm-tag <?= $ok ? 't-green">OK' : 't-amber">Check' ?></span></td></tr><?php endforeach; ?></table></section>
<section class="card"><h2 class="font-semibold">Latest changes</h2><?php admin_activity_table(site_audit_tail(6)); ?></section>
</div>
<p class="mt-6 text-sm">More numbers: <a class="font-semibold underline" href="https://analytics.google.com/" target="_blank" rel="noopener">Google Analytics</a> · <a class="font-semibold underline" href="https://search.google.com/search-console" target="_blank" rel="noopener">Search Console</a> · <a class="font-semibold underline" href="https://adsense.google.com/" target="_blank" rel="noopener">AdSense</a></p>
<?php });
}

/* ------------------------------------------------------------------- tools */

function page_admin_tools(): void
{
    require_admin();
    $q = mb_strtolower(trim(mb_substr((string) ($_GET['q'] ?? ''), 0, 80)));
    $cat = (string) ($_GET['cat'] ?? '');
    $st = (string) ($_GET['status'] ?? '');
    $sort = ($_GET['sort'] ?? '') === 'opens' ? 'opens' : 'name';
    $hidden = array_flip(site_settings(true)['hidden_tools']);
    $full = admin_full_pages();
    [$opens] = admin_opens(30);
    $votes = [];
    foreach (admin_feedback() as $r) { $votes[$r['tool']][$r['rating']] = ($votes[$r['tool']][$r['rating']] ?? 0) + 1; }
    $all = admin_items();
    $cats = array_values(array_unique(array_column($all, 'category')));
    sort($cats);
    $count = ['live' => 0, 'ready' => 0, 'waiting' => 0, 'hidden' => 0];
    $list = [];
    foreach ($all as $r) {
        $r['st'] = admin_status($r, $hidden, $full);
        $count[$r['st']]++;
        $hay = mb_strtolower($r['nav'] . ' ' . $r['slug'] . ' ' . ($r['keywords'] ?? ''));
        if (($cat !== '' && $r['category'] !== $cat) || ($st !== '' && $r['st'] !== $st)) { continue; }
        foreach (preg_split('/\s+/', $q, -1, PREG_SPLIT_NO_EMPTY) as $w) { if (mb_strpos($hay, $w) === false) { continue 2; } }
        $r['opens'] = $opens[$r['slug']] ?? 0;
        $list[] = $r;
    }
    usort($list, static fn ($a, $b) => $sort === 'opens' ? [$b['opens'], $a['nav']] <=> [$a['opens'], $b['nav']] : strcasecmp($a['nav'], $b['nav']));
    $total = count($list);
    $pages = max(1, (int) ceil($total / ADMIN_PER_PAGE));
    $page = max(1, min($pages, (int) ($_GET['page'] ?? 1)));
    $list = array_slice($list, ($page - 1) * ADMIN_PER_PAGE, ADMIN_PER_PAGE);
    $url = static fn (array $x) => '/admin/tools?' . http_build_query(array_filter(array_replace(['q' => $q, 'cat' => $cat, 'status' => $st, 'sort' => $sort === 'opens' ? 'opens' : '', 'page' => ''], $x), static fn ($v) => $v !== ''));
    admin_page('Tools', static function () use ($q, $cat, $st, $sort, $cats, $count, $list, $total, $page, $pages, $votes, $url): void { ?>
<div class="mt-4 flex flex-wrap gap-2 text-sm">
<a class="chip" href="<?= e($url(['status' => ''])) ?>"<?= $st === '' ? ' style="outline:2px solid #2c56c9"' : '' ?>>All (<?= array_sum($count) ?>)</a>
<?php foreach (ADMIN_STATUS as $k => [$label]): ?><a class="chip" href="<?= e($url(['status' => $k])) ?>"<?= $st === $k ? ' style="outline:2px solid #2c56c9"' : '' ?>><?= e($label) ?> (<?= $count[$k] ?>)</a><?php endforeach; ?>
</div>
<form method="get" action="/admin/tools" class="mt-4 flex flex-wrap items-end gap-3">
<input type="hidden" name="status" value="<?= e($st) ?>">
<div><label class="label" for="t-q">Search</label><input class="field" id="t-q" name="q" type="search" value="<?= e($q) ?>" placeholder="bmi, webp, vat..."></div>
<div><label class="label" for="t-c">Category</label><select class="field" id="t-c" name="cat"><option value="">All</option><?php foreach ($cats as $c): ?><option<?= $c === $cat ? ' selected' : '' ?>><?= e($c) ?></option><?php endforeach; ?></select></div>
<div><label class="label" for="t-s">Sort</label><select class="field" id="t-s" name="sort"><option value="">Name</option><option value="opens"<?= $sort === 'opens' ? ' selected' : '' ?>>Most opened</option></select></div>
<button class="btn btn-ghost" type="submit">Show</button></form>

<form method="post" action="/admin/tools" id="tf" class="mt-4">
<?= csrf_field() ?><input type="hidden" name="back" value="<?= e($url(['page' => $page > 1 ? (string) $page : ''])) ?>">
<div class="card" style="position:sticky;top:0;z-index:5"><div class="flex flex-wrap items-center gap-2 text-sm">
<label class="flex items-center gap-2 font-semibold"><input type="checkbox" id="ta"> Select this page</label><span id="tn" class="hint">0 selected</span>
<button class="btn btn-primary btn-sm" name="do" value="show">Open to Google</button><button class="btn btn-ghost btn-sm" name="do" value="hold">Keep out of Google</button>
<button class="btn btn-ghost btn-sm" name="do" value="hide">Hide from site</button><button class="btn btn-ghost btn-sm" name="do" value="unhide">Unhide</button></div>
<p class="hint mt-2">Open to Google also allows ads on the page once AdSense approves the site. While a review is running, open only pages you have read yourself.</p></div>
<div class="mt-3 overflow-x-auto"><table class="adm-t"><tr><th></th><th>Tool</th><th>Category</th><th>Status</th><th>Opens, 30 days</th><th>Votes</th></tr>
<?php foreach ($list as $r): $v = $votes[$r['slug']] ?? []; [$l, $c] = ADMIN_STATUS[$r['st']]; ?>
<tr><td><input type="checkbox" name="s[]" value="<?= e($r['slug']) ?>" aria-label="Select <?= e($r['nav']) ?>"></td>
<td><?php if ($r['st'] === 'hidden'): ?><?= e($r['nav']) ?><?php else: ?><a class="font-semibold hover:underline" href="/<?= e($r['slug']) ?>" target="_blank" rel="noopener"><?= e($r['nav']) ?></a><?php endif; ?><p class="hint">/<?= e($r['slug']) ?><?= !empty($r['auto']) || !empty($r['auto_guide']) ? ' · made by the auto-builder' : '' ?></p></td>
<td><?= e($r['category']) ?></td><td><span class="adm-tag <?= $c ?>"><?= e($l) ?></span></td><td><?= number_format($r['opens']) ?></td>
<td><?= $v ? '&#128077; ' . (int) ($v['up'] ?? 0) . ' &nbsp;&#128078; ' . (int) ($v['down'] ?? 0) : '' ?></td></tr>
<?php endforeach; ?></table></div>
<?php if (!$list): ?><p class="mt-4">No tool matches.</p><?php endif; ?>
</form>
<div class="mt-4 flex items-center gap-3 text-sm"><?php if ($page > 1): ?><a class="btn btn-ghost btn-sm" href="<?= e($url(['page' => (string) ($page - 1)])) ?>">&larr; Previous</a><?php endif; ?><span><?= number_format($total) ?> found · page <?= $page ?> of <?= $pages ?></span><?php if ($page < $pages): ?><a class="btn btn-ghost btn-sm" href="<?= e($url(['page' => (string) ($page + 1)])) ?>">Next &rarr;</a><?php endif; ?></div>
<script>(function(){var f=document.getElementById('tf'),a=document.getElementById('ta'),n=document.getElementById('tn');function b(){return [].slice.call(f.querySelectorAll('input[name="s[]"]'));}function c(){var k=b().filter(function(x){return x.checked;}).length;n.textContent=k+' selected';return k;}
a.addEventListener('change',function(){b().forEach(function(x){x.checked=a.checked;});c();});f.addEventListener('change',c);
f.addEventListener('submit',function(e){var k=c(),d=e.submitter?e.submitter.value:'';if(!k){e.preventDefault();n.textContent='Select at least one tool first.';return;}
var m={show:'Open '+k+' page(s) to Google and ads? Only do this for pages you have read.',hide:'Hide '+k+' tool(s)? Visitors will see "page not found" until you unhide them.'}[d];if(m&&!confirm(m))e.preventDefault();});})();</script>
<?php });
}

function admin_tools_post(): void
{
    require_admin();
    $back = (string) ($_POST['back'] ?? '');
    if (!preg_match('#^/admin/tools(\?[^\s]*)?$#', $back)) { $back = '/admin/tools'; }
    $items = admin_items();
    $pick = array_values(array_unique(array_filter(array_map('strval', array_slice((array) ($_POST['s'] ?? []), 0, 200)), static fn ($s) => isset($items[$s]))));
    $do = (string) ($_POST['do'] ?? '');
    if (!$pick || !in_array($do, ['show', 'hold', 'hide', 'unhide'], true)) { flash('error', 'Select at least one tool first.'); redirect($back); }
    $n = count($pick);
    $what = $n . ' page' . ($n > 1 ? 's' : '');
    if ($do === 'show' || $do === 'hold') {
        $rules = site_index_rules();
        foreach ($pick as $s) { $rules[$s] = $do; }
        $ok = admin_save('site/index.json', $rules);
        $msg = $do === 'show' ? $what . ' opened to Google. They are in the sitemap now; Google may need days or weeks to list them.' : $what . ' taken out of Google. They still work for visitors.';
    } else {
        $guides = array_filter($pick, static fn ($s) => !empty($items[$s]['auto_guide']));
        if ($guides) { flash('error', 'Guides cannot be hidden here. Remove them on the Auto-builder page.'); redirect($back); }
        $now = site_settings(true)['hidden_tools'];
        $ok = admin_site_write(['hidden_tools' => array_values($do === 'hide' ? array_unique(array_merge($now, $pick)) : array_diff($now, $pick))], ($do === 'hide' ? 'hid ' : 'unhid ') . $what);
        $msg = $what . ($do === 'hide' ? ' hidden from the site.' : ' back on the site.');
    }
    if ($ok) { site_audit('tools.' . $do, ['tools' => $pick]); }
    flash($ok ? 'ok' : 'error', $ok ? $msg : 'Could not save. Check that the storage folder is writable.');
    redirect($back);
}

/* -------------------------------------------------------------------- site */

/** Saves settings with a snapshot for undo, and keeps an unpublished chat draft in step. */
function admin_site_write(array $change, string $what): bool
{
    require_once WUS_ROOT . '/autobuild/site-editor.php';
    site_history_push(mb_substr('admin panel: ' . $what, 0, 120));
    $s = array_replace(site_settings(true), $change);
    $ok = admin_save('site/settings.json', $s);
    $d = site_draft();
    if ($ok && $d) {
        $d['settings'] = array_replace((array) $d['settings'], $change);
        admin_save('site/draft.json', $d);
    }
    return $ok;
}

const ADMIN_HOME_PARTS = ['favs' => 'Visitor\'s favourites', 'recent' => 'Recently used', 'new' => 'New on Shehanly', 'popular' => 'Popular tools', 'categories' => 'Browse by category', 'why' => 'Why Shehanly', 'about' => 'About', 'guides' => 'Latest guides', 'faq' => 'Questions'];

function page_admin_site(?array $typed = null): void
{
    require_admin();
    $s = $typed ?? site_settings(true);
    $undo = (bool) glob(site_dir('history') . '/*.json');
    admin_page('Design & homepage', static function () use ($s, $undo): void {
        $links = array_pad($s['nav_links'], 5, ['label' => '', 'url' => '']); ?>
<p class="mt-2 text-sm">Changes go live as soon as you save. Every save can be undone.</p>
<form method="post" action="/admin/site" class="mt-4 grid gap-5 lg:grid-cols-2"><?= csrf_field() ?>
<section class="card"><h2 class="mb-3 font-semibold">Look</h2>
<?= field_input('brand_color', 'Main colour', $s['brand_color'], ['type' => 'color']) ?>
<?= field_input('font', 'Font', $s['font'], ['type' => 'select', 'options' => ['inter' => 'Inter (default)', 'system' => 'Device font', 'rounded' => 'Rounded', 'serif' => 'Serif', 'mono' => 'Typewriter']]) ?>
<?= field_input('corners', 'Corners', $s['corners'], ['type' => 'select', 'options' => ['normal' => 'Normal', 'sharp' => 'Sharp', 'round' => 'Very round']]) ?>
<?= field_input('theme_mode', 'Light or dark', $s['theme_mode'], ['type' => 'select', 'options' => ['auto' => 'Follow the visitor\'s device', 'light' => 'Light', 'dark' => 'Dark']]) ?></section>
<section class="card"><h2 class="mb-3 font-semibold">Banner at the top of every page</h2>
<label class="mb-4 flex items-center gap-2 text-sm"><input type="checkbox" name="banner_on" value="1"<?= $s['banner']['on'] ? ' checked' : '' ?>> Show the banner</label>
<?= field_input('banner_text', 'Text', $s['banner']['text'], ['maxlength' => 200]) ?>
<?= field_input('banner_link', 'Link', $s['banner']['link'], ['placeholder' => '/shop or https://...']) ?>
<?= field_input('banner_style', 'Colour', $s['banner']['style'], ['type' => 'select', 'options' => ['promo' => 'Brand colour', 'info' => 'Dark', 'warning' => 'Amber']]) ?></section>
<section class="card"><h2 class="mb-3 font-semibold">Homepage top</h2>
<?= field_input('hero_badge', 'Small badge', $s['hero']['badge'], ['maxlength' => 90, 'hint' => 'Leave any box empty to use the standard text with the live tool count.']) ?>
<?= field_input('hero_headline', 'Headline', $s['hero']['headline'], ['maxlength' => 90]) ?>
<?= field_input('hero_intro', 'Text below', $s['hero']['intro'], ['type' => 'textarea', 'rows' => 3, 'maxlength' => 300]) ?></section>
<section class="card"><h2 class="mb-3 font-semibold">Homepage sections</h2><p class="hint mb-2">Tick to show. Lower numbers come first.</p>
<?php foreach (array_values(array_unique(array_merge($s['home_order'], SITE_HOME_PARTS))) as $i => $k): ?>
<div class="mb-2 flex items-center gap-3 text-sm"><input class="field" style="width:70px" type="number" min="1" max="9" name="order[<?= e($k) ?>]" value="<?= $i + 1 ?>" aria-label="Position of <?= e(ADMIN_HOME_PARTS[$k]) ?>"><label class="flex items-center gap-2"><input type="checkbox" name="part[]" value="<?= e($k) ?>"<?= in_array($k, $s['home_hidden'], true) ? '' : ' checked' ?>> <?= e(ADMIN_HOME_PARTS[$k]) ?></label></div>
<?php endforeach; ?></section>
<section class="card"><h2 class="mb-3 font-semibold">Extra links in the top menu</h2>
<?php foreach (array_slice($links, 0, 5) as $i => $l): ?><div class="mb-2 grid grid-cols-2 gap-2"><input class="field" name="link_label[]" value="<?= e($l['label']) ?>" maxlength="30" placeholder="Label" aria-label="Label of link <?= $i + 1 ?>"><input class="field" name="link_url[]" value="<?= e($l['url']) ?>" placeholder="/shop or https://..." aria-label="Address of link <?= $i + 1 ?>"></div><?php endforeach; ?></section>
<section class="card"><h2 class="mb-3 font-semibold">Footer</h2><?= field_input('footer_note', 'Short note', $s['footer_note'], ['maxlength' => 200]) ?></section>
<div class="lg:col-span-2"><button class="btn btn-primary" name="do" value="save" type="submit">Save and publish</button> <a class="btn btn-ghost" href="/" target="_blank" rel="noopener">View site</a></div>
</form>
<?php if ($undo): ?><form method="post" action="/admin/site" class="mt-4" onsubmit="return confirm('Undo the last site change? This also covers changes made in the build chat and hidden tools.')"><?= csrf_field() ?><button class="btn btn-ghost btn-sm" name="do" value="undo">Undo the last change</button></form><?php endif; ?>
<?php });
}

function admin_site_post(): void
{
    require_admin();
    require_once WUS_ROOT . '/autobuild/site-editor.php';
    if (($_POST['do'] ?? '') === 'undo') {
        $msg = site_undo();
        site_audit('site.undo', ['result' => $msg]);
        flash('ok', $msg);
        redirect('/admin/site');
    }
    $order = array_map('intval', array_intersect_key((array) ($_POST['order'] ?? []), array_flip(SITE_HOME_PARTS)));
    asort($order);
    $links = [];
    foreach ((array) ($_POST['link_label'] ?? []) as $i => $l) {
        if (trim((string) $l) !== '') { $links[] = ['label' => (string) $l, 'url' => (string) ($_POST['link_url'][$i] ?? '')]; }
    }
    $set = [
        'brand_color' => post('brand_color', 7), 'font' => post('font', 20), 'corners' => post('corners', 20), 'theme_mode' => post('theme_mode', 20),
        'banner' => ['on' => isset($_POST['banner_on']), 'text' => post('banner_text', 400), 'link' => post('banner_link', 400), 'style' => post('banner_style', 20)],
        'hero' => ['badge' => post('hero_badge', 200), 'headline' => post('hero_headline', 200), 'intro' => post('hero_intro', 600)],
        'home_order' => array_keys($order), 'home_hidden' => array_values(array_diff(SITE_HOME_PARTS, (array) ($_POST['part'] ?? []))),
        'nav_links' => $links, 'footer_note' => post('footer_note', 400),
    ];
    $old = site_settings(true);
    try {
        [$new] = site_apply_changes(['set' => $set], []);
    } catch (InvalidArgumentException $e) {
        flash('error', 'Not saved: ' . $e->getMessage() . '. What you typed is still below.');
        page_admin_site(array_replace($old, $set));
        return;
    }
    $change = array_filter(array_intersect_key($new, $set), static fn ($v, $k) => $v !== $old[$k], ARRAY_FILTER_USE_BOTH);
    if (!$change) { flash('info', 'Nothing was different, so nothing changed.'); redirect('/admin/site'); }
    if (admin_site_write($change, implode(', ', array_keys($change)))) {
        site_audit('site.save', ['changed' => array_keys($change)]);
        flash('ok', 'Saved. The site is updated.');
    } else {
        flash('error', 'Could not save. Check that the storage folder is writable.');
    }
    redirect('/admin/site');
}

/* ---------------------------------------------------------------- feedback */

function page_admin_feedback(): void
{
    require_admin();
    $all = admin_feedback();
    $by = [];
    foreach ($all as $r) { $by[$r['tool']][$r['rating']] = ($by[$r['tool']][$r['rating']] ?? 0) + 1; }
    uasort($by, static fn ($a, $b) => [($b['down'] ?? 0), ($b['up'] ?? 0)] <=> [($a['down'] ?? 0), ($a['up'] ?? 0)]);
    $msgs = array_slice(array_filter($all, static fn ($r) => !$r['done'] && ($r['comment'] !== '' || $r['reason'] !== '' || $r['rating'] === 'down')), 0, 100);
    $search = admin_json('autobuild/searches.json');
    uasort($search, static fn ($a, $b) => ($b['n'] ?? 0) <=> ($a['n'] ?? 0));
    admin_page('Feedback & searches', static function () use ($by, $msgs, $search): void { ?>
<div class="mt-5 grid gap-5 lg:grid-cols-2">
<section class="card lg:col-span-2"><h2 class="font-semibold">Messages from visitors (<?= count($msgs) ?>)</h2>
<?php if (!$msgs): ?><p class="mt-2 text-sm">No open messages.</p><?php else: ?><div class="overflow-x-auto"><table class="adm-t mt-2"><tr><th>When</th><th>Tool</th><th>Vote</th><th>Message</th><th></th></tr>
<?php foreach ($msgs as $r): ?><tr><td style="white-space:nowrap"><?= e(admin_time((string) $r['t'])) ?></td><td><a class="hover:underline" href="/<?= e($r['tool']) ?>" target="_blank" rel="noopener"><?= e($r['tool']) ?></a></td><td><span class="adm-tag <?= $r['rating'] === 'up' ? 't-green">Worked' : 't-red">Problem' ?></span></td><td><?= $r['reason'] !== '' ? '<strong>' . e($r['reason']) . '</strong><br>' : '' ?><?= nl2br(e($r['comment'])) ?></td>
<td><form method="post" action="/admin/feedback"><?= csrf_field() ?><input type="hidden" name="id" value="<?= e($r['id']) ?>"><button class="btn btn-ghost btn-sm" name="do" value="done">Done</button></form></td></tr><?php endforeach; ?></table></div><?php endif; ?></section>
<section class="card"><h2 class="font-semibold">Searched but not found</h2><p class="hint mt-1">What visitors typed in the search box when no tool matched. Good ideas for new tools.</p>
<?php if (!$search): ?><p class="mt-2 text-sm">Nothing yet.</p><?php else: ?><table class="adm-t mt-2"><?php foreach (array_slice($search, 0, 40, true) as $t => $x): ?><tr><td><?= e((string) $t) ?></td><td><?= (int) ($x['n'] ?? 0) ?>&times;</td><td class="hint"><?= e((string) ($x['last'] ?? '')) ?></td><td style="text-align:right"><form method="post" action="/admin/feedback"><?= csrf_field() ?><input type="hidden" name="term" value="<?= e((string) $t) ?>"><button class="btn btn-ghost btn-sm" name="do" value="drop" aria-label="Remove <?= e((string) $t) ?>">&#10005;</button></form></td></tr><?php endforeach; ?></table><?php endif; ?></section>
<section class="card"><h2 class="font-semibold">Votes per tool</h2>
<?php if (!$by): ?><p class="mt-2 text-sm">No votes yet.</p><?php else: ?><table class="adm-t mt-2"><tr><th>Tool</th><th>Worked</th><th>Problem</th></tr><?php foreach (array_slice($by, 0, 40, true) as $t => $x): ?><tr><td><a class="hover:underline" href="/<?= e((string) $t) ?>" target="_blank" rel="noopener"><?= e((string) $t) ?></a></td><td><?= (int) ($x['up'] ?? 0) ?></td><td><?= (int) ($x['down'] ?? 0) ?></td></tr><?php endforeach; ?></table><?php endif; ?></section>
</div>
<?php });
}

function admin_feedback_post(): void
{
    require_admin();
    if (($_POST['do'] ?? '') === 'done' && preg_match('/^[a-f0-9]{16}$/', (string) ($_POST['id'] ?? ''))) {
        $d = admin_json('feedback-done.json');
        $d[$_POST['id']] = date('Y-m-d');
        admin_save('feedback-done.json', array_slice($d, -3000, null, true));
        flash('ok', 'Marked as done.');
    } elseif (($_POST['do'] ?? '') === 'drop') {
        $s = admin_json('autobuild/searches.json');
        unset($s[(string) ($_POST['term'] ?? '')]);
        admin_save('autobuild/searches.json', $s);
        flash('ok', 'Search removed from the list.');
    }
    redirect('/admin/feedback');
}

/* ------------------------------------------------------------ auto-builder */

function page_admin_builder(): void
{
    require_admin();
    $on = admin_on(env('AUTOBUILD_ENABLED', false));
    $made = [];
    foreach (['tools' => 'Tool', 'guides' => 'Guide'] as $d => $kind) {
        foreach (glob(WUS_ROOT . "/storage/autobuild/$d/*.json") ?: [] as $f) {
            $s = json_decode((string) file_get_contents($f), true) ?: [];
            if (!empty($s['slug'])) { $made[] = ['slug' => $s['slug'], 'name' => $s['nav'] ?? $s['h1'] ?? $s['slug'], 'kind' => ($s['type'] ?? '') === 'app' ? 'Code tool' : $kind, 'dir' => $d, 't' => (string) ($s['created'] ?? $s['published'] ?? date('Y-m-d', (int) filemtime($f))), 'off' => !empty($s['disabled'])]; }
        }
    }
    usort($made, static fn ($a, $b) => $b['t'] <=> $a['t']);
    $f = WUS_ROOT . '/storage/autobuild/log.txt';
    $log = is_file($f) ? array_slice(file($f, FILE_IGNORE_NEW_LINES) ?: [], -80) : [];
    $wait = array_filter(admin_json('autobuild/ai-cooldown.json'), static fn ($t) => (int) $t > time());
    admin_page('Auto-builder', static function () use ($on, $made, $log, $wait): void { $p = admin_paused(); ?>
<section class="card mt-5"><div class="flex flex-wrap items-center justify-between gap-3"><div><p class="font-semibold">Status: <span class="adm-tag <?= $on && !$p ? 't-green">Running' : 't-amber">' . ($on ? 'Paused' : 'Off') ?></span></p>
<p class="hint mt-1"><?= !$on ? 'Switched off by AUTOBUILD_ENABLED in config/secrets.php.' : ($p ? 'The daily jobs start, see the pause and stop. The build chat still works.' : 'The daily jobs add tools, guides and products by themselves. Pausing is a good idea while AdSense reviews the site.') ?></p>
<?php if ($wait): ?><p class="hint mt-1">AI limit reached for <?= e(implode(', ', array_keys($wait))) ?> until <?= e(admin_time(date('c', (int) max($wait)))) ?>.</p><?php endif; ?></div>
<?php if ($on): ?><form method="post" action="/admin/builder"><?= csrf_field() ?><button class="btn <?= $p ? 'btn-primary' : 'btn-ghost' ?>" name="do" value="<?= $p ? 'resume' : 'pause' ?>"><?= $p ? 'Start again' : 'Pause' ?></button></form><?php endif; ?></div></section>
<section class="card mt-5"><h2 class="font-semibold">Made by the builder (<?= count($made) ?>)</h2>
<?php if (!$made): ?><p class="mt-2 text-sm">Nothing yet.</p><?php else: ?><div class="overflow-x-auto" style="max-height:480px;overflow-y:auto"><table class="adm-t mt-2"><tr><th>Name</th><th>Type</th><th>Date</th><th></th></tr><?php foreach ($made as $m): ?><tr><td><?= $m['off'] ? '<span style="text-decoration:line-through">' . e($m['name']) . '</span>' : '<a class="hover:underline" href="/' . e($m['slug']) . '" target="_blank" rel="noopener">' . e($m['name']) . '</a>' ?></td><td><?= e($m['kind']) ?></td><td><?= e($m['t']) ?></td><td style="text-align:right"><form method="post" action="/admin/builder"<?= $m['off'] ? '' : ' onsubmit="return confirm(\'Take this page off the site? You can put it back later.\')"' ?>><?= csrf_field() ?><input type="hidden" name="slug" value="<?= e($m['slug']) ?>"><input type="hidden" name="dir" value="<?= e($m['dir']) ?>"><button class="btn btn-ghost btn-sm" name="do" value="<?= $m['off'] ? 'restore' : 'remove' ?>"><?= $m['off'] ? 'Put back' : 'Remove' ?></button></form></td></tr><?php endforeach; ?></table></div><?php endif; ?></section>
<section class="card mt-5"><h2 class="font-semibold">Log</h2><pre class="mono mt-2 text-xs" style="max-height:340px;overflow:auto;white-space:pre-wrap"><?= $log ? e(implode("\n", array_reverse($log))) : 'The log is empty.' ?></pre></section>
<?php });
}

function admin_builder_post(): void
{
    require_admin();
    $do = (string) ($_POST['do'] ?? '');
    $flag = WUS_ROOT . '/storage/autobuild/paused';
    if ($do === 'pause' || $do === 'resume') {
        if (!is_dir(dirname($flag))) { @mkdir(dirname($flag), 0755, true); }
        $ok = $do === 'pause' ? @file_put_contents($flag, date('c')) !== false : (!is_file($flag) || @unlink($flag));
        if ($ok) { site_audit('builder.' . $do); }
        flash($ok ? 'ok' : 'error', $ok ? ($do === 'pause' ? 'Paused. Nothing new is added until you start it again.' : 'Started. The next daily job runs as normal.') : 'Could not save. Check the storage folder.');
        redirect('/admin/builder');
    }
    $slug = (string) ($_POST['slug'] ?? '');
    $dir = (string) ($_POST['dir'] ?? '');
    $f = WUS_ROOT . "/storage/autobuild/$dir/$slug.json";
    if (in_array($do, ['remove', 'restore'], true) && in_array($dir, ['tools', 'guides'], true) && preg_match('/^[a-z0-9-]{3,80}$/', $slug) && is_file($f)) {
        $s = json_decode((string) file_get_contents($f), true) ?: [];
        if ($s) {
            $s['disabled'] = $do === 'remove';
            admin_save("autobuild/$dir/$slug.json", $s);
            site_audit('builder.' . $do, ['page' => $slug]);
            flash('ok', '/' . $slug . ($do === 'remove' ? ' is off the site.' : ' is back on the site.'));
        }
    }
    redirect('/admin/builder');
}

/* ------------------------------------------------------ accounts, activity */

function page_admin_users(): void
{
    $me = require_admin();
    $q = trim(mb_substr((string) ($_GET['q'] ?? ''), 0, 80));
    $like = '%' . addcslashes($q, '%_\\') . '%';
    $list = rows('SELECT u.*, (SELECT COUNT(*) FROM orders o WHERE o.user_id = u.id AND o.status = "paid") paid FROM users u WHERE u.email LIKE ? OR u.name LIKE ? ORDER BY u.id DESC LIMIT 200', [$like, $like]);
    admin_page('Accounts', static function () use ($list, $q, $me): void { ?>
<form method="get" action="/admin/users" class="mt-4 flex items-end gap-2"><div><label class="label" for="u-q">Name or email</label><input class="field" id="u-q" type="search" name="q" value="<?= e($q) ?>"></div><button class="btn btn-ghost" type="submit">Search</button></form>
<div class="mt-4 overflow-x-auto"><table class="adm-t"><tr><th>Account</th><th>Joined</th><th>Last login</th><th>Orders</th><th>Status</th><th></th></tr>
<?php foreach ($list as $u): ?><tr><td><strong><?= e($u['name']) ?></strong><p class="hint"><?= e($u['email']) ?></p></td><td><?= e(substr((string) $u['created_at'], 0, 10)) ?></td><td><?= e(substr((string) $u['last_login_at'], 0, 10) ?: 'never') ?></td><td><?= (int) $u['paid'] ?></td>
<td><?php if ($u['role'] === 'admin'): ?><span class="adm-tag t-blue">Admin</span> <?php endif; ?><span class="adm-tag <?= $u['status'] === 'blocked' ? 't-red">Blocked' : ($u['email_verified_at'] ? 't-green">Active' : 't-amber">Email not confirmed') ?></span></td>
<td><?php if ($u['role'] !== 'admin' && (int) $u['id'] !== (int) $me['id']): ?><form method="post" action="/admin/users"<?= $u['status'] === 'blocked' ? '' : ' onsubmit="return confirm(\'Block this account? They will be logged out and cannot log in or download.\')"' ?>><?= csrf_field() ?><input type="hidden" name="id" value="<?= (int) $u['id'] ?>"><button class="btn btn-ghost btn-sm" name="do" value="<?= $u['status'] === 'blocked' ? 'unblock' : 'block' ?>"><?= $u['status'] === 'blocked' ? 'Unblock' : 'Block' ?></button></form><?php endif; ?></td></tr><?php endforeach; ?></table></div>
<?php if (!$list): ?><p class="mt-4 text-sm">No account found.</p><?php endif; ?>
<?php });
}

function admin_users_post(): void
{
    require_admin();
    $do = (string) ($_POST['do'] ?? '');
    $u = row('SELECT id, email, role FROM users WHERE id = ?', [(int) ($_POST['id'] ?? 0)]);
    if ($u && $u['role'] !== 'admin' && in_array($do, ['block', 'unblock'], true)) {
        q('UPDATE users SET status = ? WHERE id = ?', [$do === 'block' ? 'blocked' : 'active', $u['id']]);
        site_audit('user.' . $do, ['id' => (int) $u['id']]);
        flash('ok', $u['email'] . ($do === 'block' ? ' is blocked.' : ' can log in again.'));
    }
    redirect('/admin/users');
}

function admin_activity_table(array $rows): void
{
    if (!$rows) { echo '<p class="mt-2 text-sm">Nothing recorded yet.</p>'; return; }
    $names = ['tools.show' => 'Opened to Google', 'tools.hold' => 'Kept out of Google', 'tools.hide' => 'Hid tools', 'tools.unhide' => 'Unhid tools', 'site.save' => 'Changed the site', 'site.undo' => 'Undid a change', 'site.publish' => 'Published a draft', 'site.discard' => 'Discarded a draft', 'builder.pause' => 'Paused the builder', 'builder.resume' => 'Started the builder', 'builder.remove' => 'Removed a page', 'builder.restore' => 'Put a page back', 'shop.pack' => 'Added a product pack', 'user.block' => 'Blocked an account', 'user.unblock' => 'Unblocked an account', 'chat.message' => 'Build chat request', 'chat.result' => 'Build chat answer', 'chat.lock' => 'Locked the build chat', 'chat.unlock' => 'Opened the build chat', 'chat.wrong_pin' => 'Wrong build chat PIN', 'chat.clear' => 'Cleared the build chat', 'chat.stop' => 'Stopped a build'];
    echo '<div class="overflow-x-auto"><table class="adm-t mt-2">';
    foreach ($rows as $r) {
        $d = [];
        foreach ((array) ($r['detail'] ?? []) as $k => $v) { $v = is_array($v) ? implode(', ', array_map(static fn ($x) => is_scalar($x) ? (string) $x : json_encode($x), $v)) : (string) $v; if ($v !== '') { $d[] = $k . ': ' . mb_strimwidth($v, 0, 160, '…'); } }
        echo '<tr><td style="white-space:nowrap">', e(admin_time((string) ($r['at'] ?? ''))), '</td><td><strong>', e($names[$r['action'] ?? ''] ?? (string) ($r['action'] ?? '')), '</strong><p class="hint" style="overflow-wrap:anywhere">', e(implode(' · ', $d)), '</p></td><td class="hint">', e(is_array($r['user'] ?? null) ? (string) $r['user']['email'] : (string) ($r['user'] ?? '')), '</td></tr>';
    }
    echo '</table></div>';
}

function page_admin_activity(): void
{
    require_admin();
    $rows = site_audit_tail(150);
    admin_page('Activity', static function () use ($rows): void { ?><p class="mt-2 text-sm">The last 150 changes made in this panel and in the build chat.</p><section class="card mt-4"><?php admin_activity_table($rows); ?></section><?php });
}
