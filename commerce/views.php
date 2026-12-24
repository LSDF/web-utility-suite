<?php
/**
 * commerce/views.php - page shell and small UI pieces for the shop, account,
 * seller and admin pages. Uses the same header, footer and styles as the
 * rest of Shehanly.
 */

declare(strict_types=1);

/**
 * Renders a full page. $body is a callable that echoes the page content.
 * $opts: description, noindex (bool), crumbs ([[label, href|null]]), wide (bool)
 */
function shop_page(string $title, callable $body, array $opts = []): void
{
    $routes = wus_all_routes();
    $allRoutes = array_replace($routes, wus_hub_routes());
    $toolGroups = wus_tool_groups($routes);
    $siteName = 'Shehanly';
    $route = ['slug' => '', 'nav' => $title];
    $crumbs = $opts['crumbs'] ?? [];
    $desc = $opts['description'] ?? 'Digital products, templates and kits from Shehanly and verified independent sellers.';
    $canonical = shop_site_url() . strtok($_SERVER['REQUEST_URI'] ?? '/', '?');
    $user = current_user();
    $cartCount = count($_SESSION['cart'] ?? []);
    header('Content-Type: text/html; charset=utf-8');
    header('X-Frame-Options: SAMEORIGIN');
    header('Referrer-Policy: strict-origin-when-cross-origin');
    if (!empty($opts['noindex'])) {
        header('X-Robots-Tag: noindex, nofollow');
        header('Cache-Control: private, no-store');
    }
    ?><!DOCTYPE html>
<html lang="en" class="h-full scroll-smooth">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title><?= e(wus_title(($opts['title'] ?? $title) . ' | Shehanly')) ?></title>
<meta name="description" content="<?= e(wus_meta_description($desc)) ?>">
<meta name="robots" content="<?= !empty($opts['noindex']) ? 'noindex, nofollow' : 'index, follow' ?>">
<?php if (empty($opts['noindex'])): ?><link rel="canonical" href="<?= e($canonical) ?>"><?php endif; ?>
<meta property="og:site_name" content="Shehanly">
<meta property="og:type" content="<?= empty($opts['product']) ? 'website' : 'product' ?>">
<meta property="og:url" content="<?= e($canonical) ?>">
<meta property="og:image" content="<?= e($opts['image'] ?? shop_site_url() . '/assets/img/og/home.png') ?>">
<meta name="twitter:card" content="summary_large_image">
<meta property="og:title" content="<?= e($title) ?>">
<meta property="og:description" content="<?= e($desc) ?>">
<meta name="theme-color" content="#0b4241">
<?php $GLOBALS['WUS_NO_ADS'] = true; include WUS_ROOT . '/partials/head-common.php'; ?>
<?php if (empty($opts['noindex'])):
    $ld = [];
    if ($crumbs) {
        $li = [['@type' => 'ListItem', 'position' => 1, 'name' => 'Home', 'item' => shop_site_url() . '/']];
        foreach ($crumbs as $i => [$cl, $ch]) { $li[] = ['@type' => 'ListItem', 'position' => $i + 2, 'name' => $cl, 'item' => $ch ? shop_site_url() . $ch : $canonical]; }
        $ld[] = ['@context' => 'https://schema.org', '@type' => 'BreadcrumbList', 'itemListElement' => $li];
    }
    if (!empty($opts['product'])) { $ld[] = $opts['product'] + ['url' => $canonical]; }
    foreach ($ld as $x): ?><script type="application/ld+json"><?= json_encode($x, JSON_UNESCAPED_SLASHES | JSON_UNESCAPED_UNICODE | JSON_HEX_TAG) ?></script>
<?php endforeach; endif; ?>
<?= $opts['head'] ?? '' ?>
</head>
<body class="min-h-full bg-slate-50 text-slate-800 antialiased dark:bg-slate-950 dark:text-slate-200">
<?php include WUS_ROOT . '/partials/topbar.php'; ?>
<main id="main" class="mx-auto w-full max-w-7xl px-4 pb-12 pt-5 sm:px-6 lg:px-8">
<?php include WUS_ROOT . '/partials/breadcrumb.php'; ?>
<div class="mb-5 flex flex-wrap items-center justify-end gap-2 text-sm">
  <a class="btn btn-ghost btn-sm" href="/shop">Shop</a>
  <a class="btn btn-ghost btn-sm" href="/shop/cart">Cart<?= $cartCount ? ' (' . $cartCount . ')' : '' ?></a>
  <?php if ($user): ?>
    <a class="btn btn-ghost btn-sm" href="/account">My account</a>
    <?php if (is_admin($user)): ?><a class="btn btn-ghost btn-sm" href="/admin">Admin</a><?php endif; ?>
    <form method="post" action="/account/logout" class="inline"><?= csrf_field() ?><button class="btn btn-ghost btn-sm" type="submit">Log out</button></form>
  <?php else: ?>
    <a class="btn btn-ghost btn-sm" href="/account/login">Log in</a>
    <a class="btn btn-primary btn-sm" href="/account/register">Create account</a>
  <?php endif; ?>
</div>
<?php foreach (flashes() as [$type, $msg]): ?>
<div class="alert alert-<?= e($type === 'ok' ? 'success' : ($type === 'error' ? 'error' : 'info')) ?> mb-4"><?= e($msg) ?></div>
<?php endforeach; ?>
<div class="<?= !empty($opts['wide']) ? '' : 'mx-auto max-w-3xl' ?>">
<h1 class="page-title"><?= e($opts['h1'] ?? $title) ?></h1>
<?php $body(); ?>
</div>
</main>
<?php include WUS_ROOT . '/partials/footer.php'; ?>
<?php include WUS_ROOT . '/partials/scripts.php'; ?>
<?= $opts['foot'] ?? '' ?>
</body>
</html>
<?php
    exit;
}

function field_input(string $name, string $label, string $value = '', array $a = []): string
{
    $type = $a['type'] ?? 'text';
    $attrs = '';
    foreach (['required', 'autocomplete', 'minlength', 'maxlength', 'step', 'min', 'placeholder', 'accept'] as $k) {
        if (isset($a[$k])) {
            $attrs .= $a[$k] === true ? ' ' . $k : ' ' . $k . '="' . e((string) $a[$k]) . '"';
        }
    }
    $id = 'f_' . $name;
    $hint = isset($a['hint']) ? '<p class="hint mt-1">' . e($a['hint']) . '</p>' : '';
    if ($type === 'textarea') {
        $ctl = '<textarea class="field" id="' . $id . '" name="' . e($name) . '" rows="' . (int) ($a['rows'] ?? 5) . '"' . $attrs . '>' . e($value) . '</textarea>';
    } elseif ($type === 'select') {
        $ctl = '<select class="field" id="' . $id . '" name="' . e($name) . '"' . $attrs . '>';
        foreach ($a['options'] as $v => $l) {
            $ctl .= '<option value="' . e((string) $v) . '"' . ((string) $v === $value ? ' selected' : '') . '>' . e($l) . '</option>';
        }
        $ctl .= '</select>';
    } else {
        $ctl = '<input class="field" id="' . $id . '" type="' . e($type) . '" name="' . e($name) . '"' . ($type === 'file' ? '' : ' value="' . e($value) . '"') . $attrs . '>';
    }
    return '<div class="mb-4"><label class="label" for="' . $id . '">' . e($label) . '</label>' . $ctl . $hint . '</div>';
}

function product_card(array $p): string
{
    $img = $p['cover_path'] ? '<img src="/shop/img/' . (int) $p['id'] . '" alt="" loading="lazy" class="aspect-[4/3] w-full rounded-lg object-cover">' : '<div class="flex aspect-[4/3] w-full items-center justify-center rounded-lg bg-slate-100 text-3xl dark:bg-slate-800">📦</div>';
    return '<a href="/shop/p/' . e($p['slug']) . '" class="card block hover:shadow-md">' . $img
        . '<p class="mt-3 text-xs font-semibold uppercase tracking-wide text-slate-500">' . e($p['category']) . '</p>'
        . '<h3 class="mt-1 font-semibold text-slate-900 dark:text-white">' . e($p['title']) . '</h3>'
        . '<p class="mt-1 text-sm text-slate-600 dark:text-slate-400">' . e($p['summary']) . '</p>'
        . '<p class="mt-2 flex items-center justify-between text-sm"><span class="font-bold">' . e(money_fmt((int) $p['price_cents'])) . '</span><span class="hint">' . e($p['store_name'] ?? 'Shehanly') . '</span></p></a>';
}

function status_badge(string $s): string
{
    $c = ['approved' => '#16a34a', 'paid' => '#16a34a', 'sent' => '#16a34a', 'pending' => '#d97706', 'created' => '#64748b', 'draft' => '#64748b', 'rejected' => '#dc2626', 'refunded' => '#dc2626', 'failed' => '#dc2626', 'suspended' => '#dc2626', 'unlisted' => '#64748b'][$s] ?? '#64748b';
    return '<span class="badge" style="color:' . $c . ';border-color:' . $c . '">' . e($s) . '</span>';
}

const SHOP_CATEGORIES = ['Templates', 'Social Media Kits', 'E-books & Guides', 'Planners & Spreadsheets', 'Graphics & Design', 'Presets & Filters', 'Fonts', 'Audio & Music', 'Code & Scripts', 'Courses', 'Other'];
