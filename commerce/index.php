<?php
/**
 * commerce/index.php - front controller for /shop, /account, /sell and /admin.
 * .htaccess sends those paths here. When the shop is not configured
 * (see commerce/lib.php), every path falls through to the normal 404 page.
 */

declare(strict_types=1);

require __DIR__ . '/lib.php';

if (!shop_enabled()) {
    require WUS_ROOT . '/index.php';
    exit;
}

require __DIR__ . '/paypal.php';
require __DIR__ . '/views.php';
require __DIR__ . '/admin.php';

$path   = '/' . trim((string) parse_url($_SERVER['REQUEST_URI'] ?? '/', PHP_URL_PATH), '/');
$method = $_SERVER['REQUEST_METHOD'] ?? 'GET';
$isPost = $method === 'POST';

try {
    db();
} catch (Throwable $e) {
    error_log('[shop] database: ' . $e->getMessage());
    http_response_code(503);
    exit('The shop is temporarily unavailable. Please try again later.');
}
shop_session();

if ($isPost && $path !== '/shop/api/paypal-webhook') {
    csrf_check();
}

/* =========================================================================
 * Routing
 * ====================================================================== */
$m = [];
switch (true) {
    case $path === '/shop':                                         page_shop(); break;
    case (bool) preg_match('#^/shop/p/([a-z0-9-]+)$#', $path, $m):  page_product($m[1]); break;
    case (bool) preg_match('#^/shop/img/(\d+)$#', $path, $m):       serve_cover((int) $m[1]); break;
    case (bool) preg_match('#^/shop/seller/([a-z0-9-]+)$#', $path, $m): page_store($m[1]); break;
    case $path === '/shop/cart':                                    $isPost ? cart_post() : page_cart(); break;
    case $path === '/shop/checkout':                                page_checkout(); break;
    case $path === '/shop/api/create-order' && $isPost:             api_create_order(); break;
    case $path === '/shop/api/capture-order' && $isPost:            api_capture_order(); break;
    case $path === '/shop/api/paypal-webhook' && $isPost:           api_webhook(); break;
    case (bool) preg_match('#^/shop/download/(\d+)$#', $path, $m):  download_item((int) $m[1]); break;
    case $path === '/shop/thanks':                                  page_thanks(); break;

    case $path === '/account':                                      page_account(); break;
    case $path === '/account/register':                             $isPost ? register_post() : page_register(); break;
    case $path === '/account/login':                                $isPost ? login_post() : page_login(); break;
    case $path === '/account/logout' && $isPost:                    logout_user(); flash('ok', 'You are logged out.'); redirect('/'); break;
    case $path === '/account/verify':                               verify_email(); break;
    case $path === '/account/resend' && $isPost:                    resend_verification(); break;
    case $path === '/account/forgot':                               $isPost ? forgot_post() : page_forgot(); break;
    case $path === '/account/reset':                                $isPost ? reset_post() : page_reset(); break;
    case $path === '/account/settings':                             $isPost ? settings_post() : page_settings(); break;

    case $path === '/sell':                                         $isPost ? sell_apply_post() : page_sell(); break;
    case $path === '/sell/dashboard':                               page_seller_dashboard(); break;
    case $path === '/sell/product/new':                             $isPost ? product_save(0) : page_product_form(0); break;
    case (bool) preg_match('#^/sell/product/(\d+)$#', $path, $m):   $isPost ? product_save((int) $m[1]) : page_product_form((int) $m[1]); break;

    case $path === '/admin':                                        page_admin_home(); break;
    case $path === '/admin/tools':                                  $isPost ? admin_tools_post() : page_admin_tools(); break;
    case $path === '/admin/site':                                   $isPost ? admin_site_post() : page_admin_site(); break;
    case $path === '/admin/feedback':                               $isPost ? admin_feedback_post() : page_admin_feedback(); break;
    case $path === '/admin/builder':                                $isPost ? admin_builder_post() : page_admin_builder(); break;
    case $path === '/admin/users':                                  $isPost ? admin_users_post() : page_admin_users(); break;
    case $path === '/admin/activity':                               page_admin_activity(); break;
    case $path === '/admin/pack' && $isPost:                       admin_pack_post(); break;
    case $path === '/admin/shop':                                   page_admin(); break;
    case $path === '/admin/seller' && $isPost:                      admin_seller_post(); break;
    case $path === '/admin/product' && $isPost:                     admin_product_post(); break;
    case $path === '/admin/payouts' && $isPost:                     admin_payouts_post(); break;
    case $path === '/admin/order' && $isPost:                       admin_order_post(); break;
    case $path === '/admin/build':                                  $isPost ? admin_build_post() : page_admin_build(); break;

    default:
        require WUS_ROOT . '/index.php';
}
exit;

/* =========================================================================
 * Shop pages
 * ====================================================================== */

function approved_products_sql(): string
{
    return "SELECT p.*, s.store_name, s.slug AS seller_slug FROM products p LEFT JOIN sellers s ON s.id = p.seller_id
            WHERE p.status = 'approved' AND (p.seller_id IS NULL OR s.status = 'approved')";
}

function page_shop(): void
{
    $cat = (string) ($_GET['c'] ?? '');
    $search = mb_substr(trim((string) ($_GET['q'] ?? '')), 0, 80);
    $sql = approved_products_sql();
    $args = [];
    if ($cat !== '' && in_array($cat, SHOP_CATEGORIES, true)) { $sql .= ' AND p.category = ?'; $args[] = $cat; }
    if ($search !== '') { $sql .= ' AND (p.title LIKE ? OR p.summary LIKE ?)'; $args[] = '%' . $search . '%'; $args[] = '%' . $search . '%'; }
    $products = rows($sql . ' ORDER BY p.sales_count DESC, p.created_at DESC LIMIT 120', $args);
    shop_page('Templates, spreadsheets and digital products', static function () use ($products, $cat, $search) { ?>
<p class="lead">Templates, kits, guides and other digital products made by me and by independent sellers I have checked personally. Pay securely with PayPal or a card and download straight away.</p>
<form method="get" action="/shop" class="mt-4 flex flex-wrap gap-2">
  <input class="field max-w-xs" type="search" name="q" value="<?= e($search) ?>" placeholder="Search products">
  <select class="field max-w-xs" name="c"><option value="">All categories</option><?php foreach (SHOP_CATEGORIES as $c): ?><option<?= $c === $cat ? ' selected' : '' ?>><?= e($c) ?></option><?php endforeach; ?></select>
  <button class="btn btn-primary" type="submit">Filter</button>
</form>
<div class="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
<?php foreach ($products as $p) { echo product_card($p); } ?>
</div>
<?php if (!$products): ?><p class="hint mt-6">No products here yet. Check back soon.</p><?php endif; ?>
<section class="card mt-10"><h2 class="text-lg font-semibold">Sell your digital products on Shehanly</h2>
<p class="mt-2 text-sm">Designers, creators and developers can apply to sell here. I review every seller and every product before it goes live. You keep <?= e((string) (100 - shop_commission())) ?>% of each sale.</p>
<a class="btn btn-ghost mt-3" href="/sell">Apply to sell</a></section>
<?php }, ['wide' => true, 'crumbs' => [['Shop', null]], 'noindex' => $cat !== '' || $search !== '', 'description' => 'Buy spreadsheet templates, social media kits, guides and other digital products from Shehanly and verified sellers. Secure PayPal checkout and instant download.']);
}

function find_product(string $slug): ?array
{
    return row(approved_products_sql() . ' AND p.slug = ?', [$slug]);
}

function page_product(string $slug): void
{
    $p = find_product($slug);
    $u = current_user();
    if (!$p) {
        // Owners and admin can preview a product that is not approved yet.
        $p = row('SELECT p.*, s.store_name, s.slug AS seller_slug, s.user_id FROM products p LEFT JOIN sellers s ON s.id = p.seller_id WHERE p.slug = ?', [$slug]);
        if (!$p || !$u || !(is_admin($u) || (int) ($p['user_id'] ?? 0) === (int) $u['id'])) {
            require WUS_ROOT . '/index.php';
            exit;
        }
        flash('info', 'Preview only: this product is ' . $p['status'] . ' and not visible to customers.');
    }
    $owned = $u ? (bool) val("SELECT oi.id FROM order_items oi JOIN orders o ON o.id = oi.order_id WHERE o.user_id = ? AND o.status = 'paid' AND oi.product_id = ?", [$u['id'], $p['id']]) : false;
    shop_page($p['title'], static function () use ($p, $owned) { ?>
<div class="grid gap-6 md:grid-cols-[1.2fr_1fr]">
  <div><?= $p['cover_path'] ? '<img src="/shop/img/' . (int) $p['id'] . '" alt="' . e($p['title']) . '" class="w-full rounded-xl">' : '<div class="flex aspect-[4/3] items-center justify-center rounded-xl bg-slate-100 text-5xl dark:bg-slate-800">📦</div>' ?></div>
  <div>
    <p class="text-sm text-slate-500"><?= e($p['category']) ?> · by <?= $p['seller_slug'] ? '<a class="underline" href="/shop/seller/' . e($p['seller_slug']) . '">' . e($p['store_name']) . '</a>' : 'Shehanly' ?></p>
    <p class="mt-2 text-lg"><?= e($p['summary']) ?></p>
    <p class="mt-4 text-3xl font-bold"><?= e(money_fmt((int) $p['price_cents'])) ?></p>
    <p class="hint mt-1">Digital download<?= $p['file_size'] ? ' · ' . e(number_format($p['file_size'] / 1048576, 1)) . ' MB' : '' ?> · Instant access after payment</p>
    <?php if ($owned): ?>
      <a class="btn btn-primary mt-4" href="/account">You own this: go to downloads</a>
    <?php elseif ($p['status'] === 'approved'): ?>
      <form method="post" action="/shop/cart" class="mt-4"><?= csrf_field() ?><input type="hidden" name="add" value="<?= (int) $p['id'] ?>"><button class="btn btn-primary" type="submit">Add to cart</button></form>
    <?php endif; ?>
  </div>
</div>
<section class="prose mt-8 max-w-none whitespace-pre-line dark:prose-invert"><?= e($p['description']) ?></section>
<section class="card mt-8 text-sm"><strong>Before you buy:</strong> this is a digital product, delivered as a download in your account straight after payment. If the file does not work or is not as described, email <?= e(shop_contact_email()) ?> within 14 days and I will fix it or refund you.</section>
<?php $more = rows(approved_products_sql() . ' AND p.id <> ? ORDER BY (p.category = ?) DESC, p.sales_count DESC, p.created_at DESC LIMIT 3', [$p['id'], $p['category']]); if ($more): ?>
<section class="mt-10"><h2 class="section-title">More from the shop</h2><div class="mt-4 grid gap-4 sm:grid-cols-2 lg:grid-cols-3"><?php foreach ($more as $m) { echo product_card($m); } ?></div></section>
<?php endif; }, ['wide' => true, 'crumbs' => [['Shop', '/shop'], [$p['title'], null]], 'description' => $p['summary'], 'noindex' => $p['status'] !== 'approved',
        'image' => $p['cover_path'] ? shop_site_url() . '/shop/img/' . (int) $p['id'] : null,
        'product' => ['@context' => 'https://schema.org', '@type' => 'Product', 'name' => $p['title'], 'description' => $p['summary'], 'category' => $p['category'], 'sku' => 'SH-' . (int) $p['id'],
            'brand' => ['@type' => 'Brand', 'name' => $p['store_name'] ?? 'Shehanly'],
            'offers' => ['@type' => 'Offer', 'price' => number_format($p['price_cents'] / 100, 2, '.', ''), 'priceCurrency' => shop_currency(), 'availability' => 'https://schema.org/InStock', 'url' => shop_site_url() . '/shop/p/' . $p['slug']]]
            + ($p['cover_path'] ? ['image' => shop_site_url() . '/shop/img/' . (int) $p['id']] : [])]);
}

function serve_cover(int $id): void
{
    $p = row('SELECT cover_path, status FROM products WHERE id = ?', [$id]);
    if (!$p || !$p['cover_path']) {
        http_response_code(404);
        exit;
    }
    send_stored_file($p['cover_path'], 'cover.' . pathinfo($p['cover_path'], PATHINFO_EXTENSION), true);
}

function page_store(string $slug): void
{
    $s = row("SELECT * FROM sellers WHERE slug = ? AND status = 'approved'", [$slug]);
    if (!$s) { require WUS_ROOT . '/index.php'; exit; }
    $products = rows(approved_products_sql() . ' AND p.seller_id = ? ORDER BY p.created_at DESC', [$s['id']]);
    shop_page($s['store_name'], static function () use ($s, $products) { ?>
<p class="lead whitespace-pre-line"><?= e($s['bio']) ?></p>
<?php if ($s['website']): ?><p class="mt-2 text-sm"><a class="underline" rel="nofollow noopener" target="_blank" href="<?= e($s['website']) ?>"><?= e($s['website']) ?></a></p><?php endif; ?>
<p class="hint mt-2">Verified seller on Shehanly</p>
<div class="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-3"><?php foreach ($products as $p) { echo product_card($p); } ?></div>
<?php }, ['wide' => true, 'crumbs' => [['Shop', '/shop'], [$s['store_name'], null]], 'description' => mb_substr($s['bio'], 0, 160)]);
}

/* ------------------------------- Cart ---------------------------------- */

function cart_ids(): array { return array_values(array_unique(array_map('intval', $_SESSION['cart'] ?? []))); }

function cart_items(): array
{
    $ids = cart_ids();
    if (!$ids) return [];
    $in = implode(',', array_fill(0, count($ids), '?'));
    return rows(approved_products_sql() . " AND p.id IN ($in)", $ids);
}

function cart_post(): void
{
    if (isset($_POST['add'])) {
        $id = (int) $_POST['add'];
        if (val("SELECT id FROM products WHERE id = ? AND status = 'approved'", [$id])) {
            $_SESSION['cart'] = array_values(array_unique(array_merge(cart_ids(), [$id])));
            flash('ok', 'Added to your cart.');
        }
    }
    if (isset($_POST['remove'])) {
        $_SESSION['cart'] = array_values(array_diff(cart_ids(), [(int) $_POST['remove']]));
    }
    redirect('/shop/cart');
}

function page_cart(): void
{
    $items = cart_items();
    $total = array_sum(array_map(static fn ($p) => (int) $p['price_cents'], $items));
    shop_page('Your cart', static function () use ($items, $total) {
        if (!$items) { echo '<p class="mt-4">Your cart is empty. <a class="underline" href="/shop">Browse the shop</a>.</p>'; return; } ?>
<div class="mt-4 space-y-3">
<?php foreach ($items as $p): ?>
  <div class="card flex items-center justify-between gap-3">
    <div><a class="font-semibold" href="/shop/p/<?= e($p['slug']) ?>"><?= e($p['title']) ?></a><p class="hint"><?= e($p['store_name'] ?? 'Shehanly') ?></p></div>
    <div class="flex items-center gap-3"><span class="font-bold"><?= e(money_fmt((int) $p['price_cents'])) ?></span>
      <form method="post" action="/shop/cart"><?= csrf_field() ?><input type="hidden" name="remove" value="<?= (int) $p['id'] ?>"><button class="btn btn-ghost btn-sm" type="submit">Remove</button></form></div>
  </div>
<?php endforeach; ?>
</div>
<p class="mt-4 text-right text-xl font-bold">Total: <?= e(money_fmt($total)) ?></p>
<p class="mt-4 text-right"><a class="btn btn-primary" href="/shop/checkout">Checkout</a></p>
<?php }, ['crumbs' => [['Shop', '/shop'], ['Cart', null]], 'noindex' => true]);
}

/* ----------------------------- Checkout -------------------------------- */

function page_checkout(): void
{
    $u = require_login();
    $items = cart_items();
    if (!$items) { redirect('/shop/cart'); }
    if (!paypal_ready()) {
        shop_page('Checkout', static function () { echo '<p class="mt-4">Payments are not set up yet. Please check back soon.</p>'; }, ['noindex' => true]);
    }
    $total = array_sum(array_map(static fn ($p) => (int) $p['price_cents'], $items));
    $sdk = 'https://www.paypal.com/sdk/js?client-id=' . rawurlencode((string) env('PAYPAL_CLIENT_ID')) . '&currency=' . shop_currency() . '&intent=capture&components=buttons';
    $foot = '<script src="' . e($sdk) . '" data-namespace="paypal"></script><script>
(function(){var csrf=' . json_encode(csrf_token()) . ';var msg=document.getElementById("pay-msg");
function call(url,data){return fetch(url,{method:"POST",headers:{"Content-Type":"application/json","X-CSRF-Token":csrf},body:JSON.stringify(data||{})}).then(function(r){return r.json().then(function(j){if(!r.ok)throw new Error(j.error||"Something went wrong");return j;});});}
paypal.Buttons({style:{layout:"vertical",shape:"rect",label:"pay"},
createOrder:function(){msg.textContent="";return call("/shop/api/create-order").then(function(j){return j.id;});},
onApprove:function(d){msg.textContent="Confirming your payment...";return call("/shop/api/capture-order",{orderID:d.orderID}).then(function(j){location.href=j.redirect;});},
onCancel:function(){msg.textContent="Payment cancelled. You have not been charged.";},
onError:function(e){msg.textContent=(e&&e.message)||"The payment did not go through. You have not been charged.";}
}).render("#paypal-buttons");})();</script>';
    shop_page('Checkout', static function () use ($items, $total, $u) { ?>
<div class="card mt-4">
<?php foreach ($items as $p): ?><div class="flex justify-between py-1"><span><?= e($p['title']) ?></span><span><?= e(money_fmt((int) $p['price_cents'])) ?></span></div><?php endforeach; ?>
<div class="mt-2 flex justify-between border-t pt-2 text-lg font-bold"><span>Total</span><span><?= e(money_fmt($total)) ?></span></div>
</div>
<p class="mt-4 text-sm">Your downloads will be in your account (<?= e($u['email']) ?>) as soon as the payment is confirmed. Pay with your PayPal account or a debit or credit card.</p>
<div id="paypal-buttons" class="mt-4 max-w-md"></div>
<p id="pay-msg" class="mt-3 font-semibold" role="status"></p>
<p class="hint mt-4">By paying you agree to the <a class="underline" href="/terms">terms</a>. Digital products are delivered instantly; if a file is broken or not as described, contact me within 14 days for a fix or refund.</p>
<?php }, ['crumbs' => [['Shop', '/shop'], ['Checkout', null]], 'noindex' => true, 'foot' => $foot]);
}

function api_json($data, int $code = 200): void
{
    http_response_code($code);
    header('Content-Type: application/json');
    header('Cache-Control: no-store');
    echo json_encode($data);
    exit;
}

function api_create_order(): void
{
    $u = current_user();
    if (!$u || empty($u['email_verified_at'])) api_json(['error' => 'Please log in with a confirmed email first.'], 401);
    if (!shop_throttle('create-order', 20, 600)) api_json(['error' => 'Too many attempts. Please wait a few minutes.'], 429);
    $items = cart_items();
    if (!$items) api_json(['error' => 'Your cart is empty.'], 422);
    $owned = rows("SELECT DISTINCT oi.product_id FROM order_items oi JOIN orders o ON o.id = oi.order_id WHERE o.user_id = ? AND o.status = 'paid'", [$u['id']]);
    $ownedIds = array_map('intval', array_column($owned, 'product_id'));
    $items = array_values(array_filter($items, static fn ($p) => !in_array((int) $p['id'], $ownedIds, true)));
    if (!$items) api_json(['error' => 'You already own everything in your cart. Find it in your account.'], 422);
    $total = array_sum(array_map(static fn ($p) => (int) $p['price_cents'], $items));
    $cur = shop_currency();
    $pdo = db();
    $pdo->beginTransaction();
    q('INSERT INTO orders (user_id, status, total_cents, currency) VALUES (?, "created", ?, ?)', [$u['id'], $total, $cur]);
    $orderId = (int) $pdo->lastInsertId();
    $rate = shop_commission() / 100;
    foreach ($items as $p) {
        $price = (int) $p['price_cents'];
        $commission = $p['seller_id'] ? (int) round($price * $rate) : $price;
        q('INSERT INTO order_items (order_id, product_id, seller_id, title, price_cents, commission_cents, seller_cents) VALUES (?, ?, ?, ?, ?, ?, ?)',
            [$orderId, $p['id'], $p['seller_id'], $p['title'], $price, $commission, $price - $commission]);
    }
    $pdo->commit();
    try {
        $ppId = paypal_create_order($orderId, $items, $total, $cur);
    } catch (Throwable $e) {
        q('UPDATE orders SET status = "failed" WHERE id = ?', [$orderId]);
        api_json(['error' => $e->getMessage()], 502);
    }
    q('UPDATE orders SET paypal_order_id = ? WHERE id = ?', [$ppId, $orderId]);
    api_json(['id' => $ppId]);
}

function api_capture_order(): void
{
    $u = current_user();
    if (!$u) api_json(['error' => 'Please log in.'], 401);
    $in = json_decode((string) file_get_contents('php://input'), true) ?: [];
    $ppId = preg_replace('/[^A-Z0-9]/i', '', (string) ($in['orderID'] ?? ''));
    $order = row('SELECT * FROM orders WHERE paypal_order_id = ? AND user_id = ?', [$ppId, $u['id']]);
    if (!$order) api_json(['error' => 'Order not found.'], 404);
    if ($order['status'] === 'paid') api_json(['redirect' => '/shop/thanks?o=' . $order['id']]);
    try {
        [$captureId, $cents, $cur, $payer] = paypal_capture_order($ppId);
    } catch (Throwable $e) {
        api_json(['error' => $e->getMessage()], 502);
    }
    if ($cents !== (int) $order['total_cents'] || $cur !== $order['currency']) {
        error_log('[shop] amount mismatch on order ' . $order['id']);
        notify_admin('Payment amount mismatch', 'Order #' . $order['id'] . ' captured ' . $cur . ' ' . ($cents / 100) . ' but expected ' . $order['currency'] . ' ' . ($order['total_cents'] / 100) . '. Check PayPal capture ' . $captureId . '.');
        q('UPDATE orders SET status = "failed", paypal_capture_id = ? WHERE id = ?', [$captureId, $order['id']]);
        api_json(['error' => 'Payment amount did not match. I have been notified and will sort it out.'], 409);
    }
    mark_order_paid((int) $order['id'], $captureId, $payer);
    $_SESSION['cart'] = [];
    api_json(['redirect' => '/shop/thanks?o=' . $order['id']]);
}

function mark_order_paid(int $orderId, string $captureId, string $payer): void
{
    $pdo = db();
    $pdo->beginTransaction();
    $done = q('UPDATE orders SET status = "paid", paypal_capture_id = ?, payer_email = ?, paid_at = NOW() WHERE id = ? AND status = "created"', [$captureId, $payer, $orderId])->rowCount();
    if ($done) {
        q('UPDATE products p JOIN order_items oi ON oi.product_id = p.id SET p.sales_count = p.sales_count + 1 WHERE oi.order_id = ?', [$orderId]);
    }
    $pdo->commit();
    if (!$done) return;
    $o = row('SELECT o.*, u.email, u.name FROM orders o JOIN users u ON u.id = o.user_id WHERE o.id = ?', [$orderId]);
    $items = rows('SELECT oi.*, s.user_id AS seller_user, su.email AS seller_email FROM order_items oi LEFT JOIN sellers s ON s.id = oi.seller_id LEFT JOIN users su ON su.id = s.user_id WHERE oi.order_id = ?', [$orderId]);
    $list = implode("\n", array_map(static fn ($i) => '- ' . $i['title'] . ' (' . money_fmt((int) $i['price_cents'], $o['currency']) . ')', $items));
    send_mail($o['email'], 'Your Shehanly order #' . $orderId, "Hi {$o['name']},\n\nThank you for your order. Your downloads are ready in your account:\n" . shop_site_url() . "/account\n\n{$list}\n\nTotal paid: " . money_fmt((int) $o['total_cents'], $o['currency']) . "\nPayPal transaction: {$captureId}\n\nIf anything is wrong with a file, just reply to this email.");
    foreach ($items as $i) {
        if ($i['seller_email']) {
            send_mail($i['seller_email'], 'You made a sale on Shehanly', "Good news: \"{$i['title']}\" just sold.\n\nYour earnings: " . money_fmt((int) $i['seller_cents'], $o['currency']) . "\nThey become payable after the " . (int) env('SHOP_PAYOUT_HOLD_DAYS', 14) . "-day refund window.\n\nSee your dashboard: " . shop_site_url() . '/sell/dashboard');
        }
    }
    notify_admin('New order #' . $orderId, "{$o['email']} paid " . money_fmt((int) $o['total_cents'], $o['currency']) . "\n{$list}");
}

function page_thanks(): void
{
    $u = require_login(false);
    $o = row('SELECT * FROM orders WHERE id = ? AND user_id = ?', [(int) ($_GET['o'] ?? 0), $u['id']]);
    shop_page('Thank you', static function () use ($o) {
        if (!$o || $o['status'] !== 'paid') { echo '<p class="mt-4">We could not find a completed payment for this order. If you were charged, email me and I will help straight away.</p>'; return; } ?>
<p class="mt-4 text-lg">Your payment of <strong><?= e(money_fmt((int) $o['total_cents'], $o['currency'])) ?></strong> is confirmed. A receipt is on its way to your email.</p>
<p class="mt-4"><a class="btn btn-primary" href="/account">Go to my downloads</a></p>
<?php }, ['noindex' => true]);
}

function download_item(int $itemId): void
{
    $u = require_login();
    $it = row("SELECT oi.*, p.file_path, p.file_name FROM order_items oi JOIN orders o ON o.id = oi.order_id JOIN products p ON p.id = oi.product_id
               WHERE oi.id = ? AND o.user_id = ? AND o.status = 'paid'", [$itemId, $u['id']]);
    if (!$it || !$it['file_path']) {
        http_response_code(404);
        exit('Download not found.');
    }
    if ((int) $it['download_count'] >= 50) {
        http_response_code(429);
        exit('This download limit has been reached. Email me and I will reset it.');
    }
    q('UPDATE order_items SET download_count = download_count + 1, last_download_at = NOW() WHERE id = ?', [$itemId]);
    send_stored_file($it['file_path'], $it['file_name'] ?: 'download');
}

function api_webhook(): void
{
    $raw = (string) file_get_contents('php://input');
    if (!paypal_ready() || !paypal_verify_webhook($raw)) {
        http_response_code(400);
        exit;
    }
    $ev = json_decode($raw, true) ?: [];
    $type = (string) ($ev['event_type'] ?? '');
    if (in_array($type, ['PAYMENT.CAPTURE.REFUNDED', 'PAYMENT.CAPTURE.REVERSED'], true)) {
        $captureId = (string) ($ev['resource']['id'] ?? '');
        // For refunds, the resource is the refund and links "up" to the capture.
        foreach ($ev['resource']['links'] ?? [] as $l) {
            if (($l['rel'] ?? '') === 'up' && preg_match('#/captures/([A-Z0-9]+)#', (string) $l['href'], $mm)) { $captureId = $mm[1]; }
        }
        $o = row('SELECT * FROM orders WHERE paypal_capture_id = ?', [$captureId]);
        if ($o && $o['status'] === 'paid') {
            q('UPDATE orders SET status = "refunded", refunded_at = NOW() WHERE id = ?', [$o['id']]);
            $paidOut = (int) val('SELECT COUNT(*) FROM order_items WHERE order_id = ? AND payout_id IS NOT NULL', [$o['id']]);
            notify_admin('Order #' . $o['id'] . ' refunded', 'PayPal reports ' . $type . ' for order #' . $o['id'] . '. Downloads are now blocked.' . ($paidOut ? ' Warning: the seller was already paid for this order; recover it manually.' : ' The seller share will not be paid out.'));
        }
    }
    http_response_code(200);
    echo 'ok';
    exit;
}

/* =========================================================================
 * Accounts
 * ====================================================================== */

function page_register(array $old = []): void
{
    if (current_user()) redirect('/account');
    shop_page('Create your account', static function () use ($old) { ?>
<p class="mt-2">An account keeps your purchases and downloads in one place. It is only needed for the shop: every tool on Shehanly stays free with no sign-up.</p>
<form method="post" action="/account/register" class="card mt-6"><?= csrf_field() ?>
<?= field_input('name', 'Your name', $old['name'] ?? '', ['required' => true, 'maxlength' => 120, 'autocomplete' => 'name']) ?>
<?= field_input('email', 'Email', $old['email'] ?? '', ['type' => 'email', 'required' => true, 'autocomplete' => 'email']) ?>
<?= field_input('password', 'Password', '', ['type' => 'password', 'required' => true, 'minlength' => 10, 'autocomplete' => 'new-password', 'hint' => 'At least 10 characters. A long passphrase is best.']) ?>
<label class="mb-4 flex items-start gap-2 text-sm"><input type="checkbox" name="terms" value="1" required> <span>I agree to the <a class="underline" href="/terms">terms</a> and <a class="underline" href="/privacy-policy">privacy policy</a>.</span></label>
<div style="position:absolute;left:-9999px" aria-hidden="true"><input type="text" name="website" tabindex="-1" autocomplete="off"></div>
<button class="btn btn-primary" type="submit">Create account</button>
<p class="hint mt-3">Already have an account? <a class="underline" href="/account/login">Log in</a></p>
</form>
<?php }, ['noindex' => true, 'crumbs' => [['Account', null]]]);
}

function register_post(): void
{
    $name = post('name', 120); $email = strtolower(post('email', 190)); $pass = (string) ($_POST['password'] ?? '');
    if (post('website') !== '') redirect('/');
    if (!shop_throttle('register', 5, 3600)) { flash('error', 'Too many sign-ups from this network. Try again later.'); page_register(compact('name', 'email')); }
    $err = null;
    if ($name === '' || !valid_email($email)) $err = 'Please enter your name and a valid email.';
    elseif (strlen($pass) < 10 || strlen($pass) > 200) $err = 'Your password must be at least 10 characters.';
    elseif (empty($_POST['terms'])) $err = 'Please accept the terms to continue.';
    elseif (val('SELECT id FROM users WHERE email = ?', [$email])) $err = 'An account with this email already exists. Try logging in or resetting your password.';
    if ($err) { flash('error', $err); page_register(compact('name', 'email')); }
    [$token, $hash] = new_token();
    $role = strcasecmp($email, (string) env('ADMIN_EMAIL', '')) === 0 ? 'admin' : 'customer';
    q('INSERT INTO users (email, name, password_hash, role, verify_token_hash) VALUES (?, ?, ?, ?, ?)', [$email, $name, password_hash($pass, PASSWORD_DEFAULT), $role, $hash]);
    $u = row('SELECT * FROM users WHERE email = ?', [$email]);
    send_mail($email, 'Confirm your Shehanly account', "Hi {$name},\n\nPlease confirm your email address by opening this link:\n" . shop_site_url() . '/account/verify?t=' . $token . "\n\nIf you did not create this account, you can ignore this email.");
    login_user($u);
    flash('ok', 'Account created. We sent a confirmation link to ' . $email . '. Please open it to start buying or selling.');
    redirect('/account');
}

function page_login(): void
{
    if (current_user()) redirect('/account');
    $next = (string) ($_GET['next'] ?? '/account');
    shop_page('Log in', static function () use ($next) { ?>
<form method="post" action="/account/login" class="card mt-6"><?= csrf_field() ?>
<input type="hidden" name="next" value="<?= e($next) ?>">
<?= field_input('email', 'Email', '', ['type' => 'email', 'required' => true, 'autocomplete' => 'email']) ?>
<?= field_input('password', 'Password', '', ['type' => 'password', 'required' => true, 'autocomplete' => 'current-password']) ?>
<button class="btn btn-primary" type="submit">Log in</button>
<p class="hint mt-3"><a class="underline" href="/account/forgot">Forgot your password?</a> · <a class="underline" href="/account/register">Create an account</a></p>
</form>
<?php }, ['noindex' => true, 'crumbs' => [['Account', null]]]);
}

function login_post(): void
{
    $email = strtolower(post('email', 190)); $pass = (string) ($_POST['password'] ?? '');
    $next = (string) ($_POST['next'] ?? '/account');
    if (!preg_match('#^/(shop|account|sell|admin)#', $next)) $next = '/account';
    if (!shop_throttle('login', 10, 900) || !shop_throttle('login-' . $email, 8, 900)) { flash('error', 'Too many attempts. Please wait 15 minutes.'); redirect('/account/login'); }
    $u = row('SELECT * FROM users WHERE email = ?', [$email]);
    if (!$u || !password_verify($pass, $u['password_hash']) || $u['status'] !== 'active') {
        flash('error', 'Wrong email or password.');
        redirect('/account/login?next=' . rawurlencode($next));
    }
    if (password_needs_rehash($u['password_hash'], PASSWORD_DEFAULT)) q('UPDATE users SET password_hash = ? WHERE id = ?', [password_hash($pass, PASSWORD_DEFAULT), $u['id']]);
    if ($u['role'] !== 'admin' && strcasecmp($email, (string) env('ADMIN_EMAIL', '')) === 0 && $u['email_verified_at']) q('UPDATE users SET role = "admin" WHERE id = ?', [$u['id']]);
    login_user($u);
    redirect($next);
}

function verify_email(): void
{
    $t = (string) ($_GET['t'] ?? '');
    $u = $t !== '' ? row('SELECT * FROM users WHERE verify_token_hash = ?', [hash('sha256', $t)]) : null;
    if (!$u) { flash('error', 'That confirmation link is invalid or has already been used.'); redirect('/account'); }
    q('UPDATE users SET email_verified_at = NOW(), verify_token_hash = NULL WHERE id = ?', [$u['id']]);
    login_user($u);
    flash('ok', 'Your email is confirmed. You can now buy and sell on Shehanly.');
    redirect('/account');
}

function resend_verification(): void
{
    $u = require_login(false);
    if ($u['email_verified_at']) redirect('/account');
    if (!shop_throttle('resend-' . $u['id'], 3, 3600)) { flash('error', 'Please wait a while before asking again.'); redirect('/account'); }
    [$token, $hash] = new_token();
    q('UPDATE users SET verify_token_hash = ? WHERE id = ?', [$hash, $u['id']]);
    send_mail($u['email'], 'Confirm your Shehanly account', "Hi {$u['name']},\n\nConfirm your email address here:\n" . shop_site_url() . '/account/verify?t=' . $token);
    flash('ok', 'A new confirmation link is on its way. Check your spam folder too.');
    redirect('/account');
}

function page_forgot(): void
{
    shop_page('Reset your password', static function () { ?>
<form method="post" action="/account/forgot" class="card mt-6"><?= csrf_field() ?>
<?= field_input('email', 'Your account email', '', ['type' => 'email', 'required' => true]) ?>
<button class="btn btn-primary" type="submit">Send reset link</button></form>
<?php }, ['noindex' => true]);
}

function forgot_post(): void
{
    $email = strtolower(post('email', 190));
    if (shop_throttle('forgot', 5, 3600) && ($u = row('SELECT * FROM users WHERE email = ? AND status = "active"', [$email]))) {
        [$token, $hash] = new_token();
        q('UPDATE users SET reset_token_hash = ?, reset_expires = DATE_ADD(NOW(), INTERVAL 1 HOUR) WHERE id = ?', [$hash, $u['id']]);
        send_mail($email, 'Reset your Shehanly password', "Hi {$u['name']},\n\nUse this link within one hour to choose a new password:\n" . shop_site_url() . '/account/reset?t=' . $token . "\n\nIf you did not ask for this, ignore this email; your password stays the same.");
    }
    flash('ok', 'If that email has an account, a reset link is on its way.');
    redirect('/account/login');
}

function page_reset(): void
{
    $t = (string) ($_GET['t'] ?? '');
    shop_page('Choose a new password', static function () use ($t) { ?>
<form method="post" action="/account/reset" class="card mt-6"><?= csrf_field() ?><input type="hidden" name="t" value="<?= e($t) ?>">
<?= field_input('password', 'New password', '', ['type' => 'password', 'required' => true, 'minlength' => 10, 'autocomplete' => 'new-password']) ?>
<button class="btn btn-primary" type="submit">Save password</button></form>
<?php }, ['noindex' => true]);
}

function reset_post(): void
{
    $t = (string) ($_POST['t'] ?? ''); $pass = (string) ($_POST['password'] ?? '');
    $u = $t !== '' ? row('SELECT * FROM users WHERE reset_token_hash = ? AND reset_expires > NOW()', [hash('sha256', $t)]) : null;
    if (!$u) { flash('error', 'That reset link has expired. Please ask for a new one.'); redirect('/account/forgot'); }
    if (strlen($pass) < 10) { flash('error', 'Your password must be at least 10 characters.'); redirect('/account/reset?t=' . rawurlencode($t)); }
    q('UPDATE users SET password_hash = ?, reset_token_hash = NULL, reset_expires = NULL, email_verified_at = COALESCE(email_verified_at, NOW()) WHERE id = ?', [password_hash($pass, PASSWORD_DEFAULT), $u['id']]);
    login_user($u);
    flash('ok', 'Your password has been changed.');
    redirect('/account');
}

function page_settings(): void
{
    $u = require_login(false);
    shop_page('Account settings', static function () use ($u) { ?>
<form method="post" action="/account/settings" class="card mt-6"><?= csrf_field() ?>
<?= field_input('name', 'Name', $u['name'], ['required' => true, 'maxlength' => 120]) ?>
<?= field_input('current', 'Current password (needed to change your password)', '', ['type' => 'password', 'autocomplete' => 'current-password']) ?>
<?= field_input('password', 'New password (leave empty to keep it)', '', ['type' => 'password', 'minlength' => 10, 'autocomplete' => 'new-password']) ?>
<button class="btn btn-primary" type="submit">Save</button></form>
<p class="hint mt-4">To delete your account and personal data, email <?= e(shop_contact_email()) ?> from <?= e($u['email']) ?>. Order records are kept as required for tax and accounting.</p>
<?php }, ['noindex' => true, 'crumbs' => [['Account', '/account'], ['Settings', null]]]);
}

function settings_post(): void
{
    $u = require_login(false);
    $name = post('name', 120);
    if ($name !== '') q('UPDATE users SET name = ? WHERE id = ?', [$name, $u['id']]);
    $new = (string) ($_POST['password'] ?? '');
    if ($new !== '') {
        if (!password_verify((string) ($_POST['current'] ?? ''), $u['password_hash'])) { flash('error', 'Your current password is wrong.'); redirect('/account/settings'); }
        if (strlen($new) < 10) { flash('error', 'Your new password must be at least 10 characters.'); redirect('/account/settings'); }
        q('UPDATE users SET password_hash = ? WHERE id = ?', [password_hash($new, PASSWORD_DEFAULT), $u['id']]);
        session_regenerate_id(true);
    }
    flash('ok', 'Saved.');
    redirect('/account');
}

function page_account(): void
{
    $u = require_login(false);
    $items = rows("SELECT oi.id, oi.title, oi.price_cents, oi.download_count, o.id AS order_id, o.paid_at, o.currency, p.slug, p.file_path
                   FROM order_items oi JOIN orders o ON o.id = oi.order_id JOIN products p ON p.id = oi.product_id
                   WHERE o.user_id = ? AND o.status = 'paid' ORDER BY o.paid_at DESC", [$u['id']]);
    $seller = seller_for((int) $u['id']);
    shop_page('My account', static function () use ($u, $items, $seller) { ?>
<p class="mt-2">Hi <?= e($u['name']) ?> (<?= e($u['email']) ?>) · <a class="underline" href="/account/settings">Settings</a></p>
<?php if (!$u['email_verified_at']): ?>
<div class="alert alert-info mt-4">Please confirm your email to buy or sell. Check your inbox (and spam) for our link.
<form method="post" action="/account/resend" class="mt-2"><?= csrf_field() ?><button class="btn btn-ghost btn-sm" type="submit">Send the link again</button></form></div>
<?php endif; ?>
<h2 class="section-title mt-8">My downloads</h2>
<?php if (!$items): ?><p class="mt-2">No purchases yet. <a class="underline" href="/shop">Visit the shop</a>.</p><?php endif; ?>
<div class="mt-3 space-y-2">
<?php foreach ($items as $i): ?>
<div class="card flex flex-wrap items-center justify-between gap-3">
  <div><a class="font-semibold" href="/shop/p/<?= e($i['slug']) ?>"><?= e($i['title']) ?></a><p class="hint">Order #<?= (int) $i['order_id'] ?> · <?= e(date('j M Y', strtotime((string) $i['paid_at']))) ?> · <?= e(money_fmt((int) $i['price_cents'], $i['currency'])) ?></p></div>
  <?php if ($i['file_path']): ?><a class="btn btn-primary btn-sm" href="/shop/download/<?= (int) $i['id'] ?>">Download</a><?php endif; ?>
</div>
<?php endforeach; ?>
</div>
<h2 class="section-title mt-8">Selling</h2>
<?php if (!$seller): ?><p class="mt-2">Want to sell your own templates, kits or guides? <a class="underline" href="/sell">Apply to become a seller</a>.</p>
<?php else: ?><p class="mt-2">Seller status: <?= status_badge($seller['status']) ?> <?php if ($seller['status'] === 'approved'): ?>· <a class="underline" href="/sell/dashboard">Seller dashboard</a><?php endif; ?></p><?php endif; ?>
<?php if (is_admin($u)): ?><p class="mt-6"><a class="btn btn-ghost" href="/admin">Open admin</a></p><?php endif; ?>
<?php }, ['noindex' => true, 'crumbs' => [['Account', null]]]);
}

/* =========================================================================
 * Sellers
 * ====================================================================== */

function page_sell(): void
{
    $u = current_user();
    $seller = $u ? seller_for((int) $u['id']) : null;
    if ($seller && $seller['status'] === 'approved') redirect('/sell/dashboard');
    $keep = 100 - shop_commission();
    shop_page('Sell your digital products on Shehanly', static function () use ($u, $seller, $keep) { ?>
<p class="lead mt-2">If you make templates, social media kits, e-books, presets, fonts, spreadsheets or code, you can sell them to Shehanly's visitors.</p>
<ul class="mt-4 list-disc space-y-1 pl-6">
<li>You keep <strong><?= e((string) $keep) ?>%</strong> of every sale. Shehanly keeps <?= e((string) shop_commission()) ?>% to cover payments, hosting and promotion.</li>
<li>Buyers pay with PayPal or a card. Your earnings are sent to your PayPal account automatically after a <?= (int) env('SHOP_PAYOUT_HOLD_DAYS', 14) ?>-day refund window.</li>
<li>I personally review every seller and every product before it goes live, so buyers can trust what they get.</li>
<li>Only sell work you created or have the rights to sell. No copied, illegal, adult or misleading products.</li>
</ul>
<?php if (!$u): ?>
<p class="mt-6"><a class="btn btn-primary" href="/account/register">Create an account to apply</a> <a class="btn btn-ghost" href="/account/login?next=/sell">Log in</a></p>
<?php elseif (!$u['email_verified_at']): ?>
<p class="alert alert-info mt-6">Please confirm your email address first, then come back to apply.</p>
<?php elseif ($seller && $seller['status'] === 'pending'): ?>
<p class="alert alert-info mt-6">Thanks, your application is being reviewed. You will get an email when it is approved, usually within 2 to 3 days.</p>
<?php elseif ($seller && in_array($seller['status'], ['rejected', 'suspended'], true)): ?>
<p class="alert alert-error mt-6">Your seller account is <?= e($seller['status']) ?>.<?= $seller['admin_note'] ? ' Note: ' . e($seller['admin_note']) : '' ?> Email me if you have questions.</p>
<?php else: ?>
<form method="post" action="/sell" class="card mt-6"><?= csrf_field() ?>
<h2 class="text-lg font-semibold">Seller application</h2>
<?= field_input('store_name', 'Store name', '', ['required' => true, 'maxlength' => 80]) ?>
<?= field_input('bio', 'About you and what you sell', '', ['type' => 'textarea', 'required' => true, 'maxlength' => 2000, 'hint' => 'This is shown on your store page.']) ?>
<?= field_input('sample_info', 'Links to examples of your work', '', ['type' => 'textarea', 'rows' => 3, 'required' => true, 'maxlength' => 2000, 'hint' => 'Portfolio, Behance, Instagram, Gumroad, Etsy, GitHub... This helps me verify you.']) ?>
<?= field_input('website', 'Website or main social profile (optional)', '', ['type' => 'url', 'maxlength' => 255]) ?>
<?= field_input('paypal_email', 'PayPal email for payouts', '', ['type' => 'email', 'required' => true, 'hint' => 'Your earnings are sent here. It must be a PayPal account that can receive payments.']) ?>
<label class="mb-4 flex items-start gap-2 text-sm"><input type="checkbox" name="rights" value="1" required> <span>I confirm I own or have the rights to sell everything I upload, and I agree to the seller terms above.</span></label>
<button class="btn btn-primary" type="submit">Send application</button>
</form>
<?php endif; ?>
<?php }, ['crumbs' => [['Shop', '/shop'], ['Sell', null]], 'description' => 'Sell templates, kits, e-books and other digital products on Shehanly. Verified sellers keep ' . $keep . '% of every sale with automatic PayPal payouts.']);
}

function sell_apply_post(): void
{
    $u = require_login();
    if (seller_for((int) $u['id'])) redirect('/sell');
    $store = post('store_name', 80); $bio = post('bio', 2000); $sample = post('sample_info', 2000);
    $web = post('website', 255); $pp = strtolower(post('paypal_email', 190));
    if ($store === '' || $bio === '' || $sample === '' || !valid_email($pp) || empty($_POST['rights'])) { flash('error', 'Please fill in every required field and confirm the rights checkbox.'); redirect('/sell'); }
    if ($web !== '' && !preg_match('#^https?://#i', $web)) $web = 'https://' . $web;
    if ($web !== '' && !filter_var($web, FILTER_VALIDATE_URL)) $web = '';
    q('INSERT INTO sellers (user_id, store_name, slug, bio, paypal_email, website, sample_info) VALUES (?, ?, ?, ?, ?, ?, ?)',
        [$u['id'], $store, unique_slug('sellers', $store), $bio, $pp, $web, $sample]);
    notify_admin('New seller application: ' . $store, "{$u['name']} <{$u['email']}> applied to sell.\n\nAbout: {$bio}\n\nSamples: {$sample}\nWebsite: {$web}\nPayPal: {$pp}\n\nReview: " . shop_site_url() . '/admin');
    flash('ok', 'Application sent. I will review it and email you, usually within 2 to 3 days.');
    redirect('/sell');
}

function require_seller(): array
{
    $u = require_login();
    $s = seller_for((int) $u['id']);
    if (!$s || $s['status'] !== 'approved') redirect('/sell');
    return [$u, $s];
}

function seller_balance(int $sellerId): array
{
    $hold = (int) env('SHOP_PAYOUT_HOLD_DAYS', 14);
    $ready = (int) val("SELECT COALESCE(SUM(oi.seller_cents),0) FROM order_items oi JOIN orders o ON o.id = oi.order_id WHERE oi.seller_id = ? AND oi.payout_id IS NULL AND o.status = 'paid' AND o.paid_at <= DATE_SUB(NOW(), INTERVAL $hold DAY)", [$sellerId]);
    $held = (int) val("SELECT COALESCE(SUM(oi.seller_cents),0) FROM order_items oi JOIN orders o ON o.id = oi.order_id WHERE oi.seller_id = ? AND oi.payout_id IS NULL AND o.status = 'paid' AND o.paid_at > DATE_SUB(NOW(), INTERVAL $hold DAY)", [$sellerId]);
    $paid = (int) val("SELECT COALESCE(SUM(amount_cents),0) FROM payouts WHERE seller_id = ? AND status = 'sent'", [$sellerId]);
    return compact('ready', 'held', 'paid');
}

function page_seller_dashboard(): void
{
    [$u, $s] = require_seller();
    $products = rows('SELECT * FROM products WHERE seller_id = ? ORDER BY created_at DESC', [$s['id']]);
    $bal = seller_balance((int) $s['id']);
    $sales = rows("SELECT oi.title, oi.price_cents, oi.seller_cents, o.paid_at, o.status FROM order_items oi JOIN orders o ON o.id = oi.order_id WHERE oi.seller_id = ? AND o.status IN ('paid','refunded') ORDER BY o.paid_at DESC LIMIT 50", [$s['id']]);
    $payouts = rows('SELECT * FROM payouts WHERE seller_id = ? ORDER BY created_at DESC LIMIT 20', [$s['id']]);
    shop_page('Seller dashboard', static function () use ($s, $products, $bal, $sales, $payouts) { ?>
<p class="mt-2"><?= e($s['store_name']) ?> · <a class="underline" href="/shop/seller/<?= e($s['slug']) ?>">View your store</a> · Payouts go to <?= e($s['paypal_email']) ?></p>
<div class="mt-4 grid gap-3 sm:grid-cols-3">
<div class="stat"><p class="stat-label">Ready for payout</p><p class="stat-value is-accent"><?= e(money_fmt($bal['ready'])) ?></p></div>
<div class="stat"><p class="stat-label">In refund window</p><p class="stat-value"><?= e(money_fmt($bal['held'])) ?></p></div>
<div class="stat"><p class="stat-label">Paid to you so far</p><p class="stat-value"><?= e(money_fmt($bal['paid'])) ?></p></div>
</div>
<p class="hint mt-2">Payouts are sent automatically to your PayPal once your ready balance is at least <?= e(money_fmt(to_cents(env('SHOP_PAYOUT_MIN', 10)))) ?>.</p>
<div class="mt-8 flex items-center justify-between"><h2 class="section-title">Your products</h2><a class="btn btn-primary btn-sm" href="/sell/product/new">+ New product</a></div>
<div class="mt-3 space-y-2">
<?php foreach ($products as $p): ?>
<div class="card flex flex-wrap items-center justify-between gap-3"><div><a class="font-semibold" href="/sell/product/<?= (int) $p['id'] ?>"><?= e($p['title']) ?></a> <?= status_badge($p['status']) ?>
<p class="hint"><?= e(money_fmt((int) $p['price_cents'])) ?> · <?= (int) $p['sales_count'] ?> sales<?= $p['admin_note'] && $p['status'] === 'rejected' ? ' · Note: ' . e($p['admin_note']) : '' ?></p></div>
<a class="btn btn-ghost btn-sm" href="/shop/p/<?= e($p['slug']) ?>">View</a></div>
<?php endforeach; ?>
<?php if (!$products): ?><p>No products yet. Add your first one.</p><?php endif; ?>
</div>
<h2 class="section-title mt-8">Recent sales</h2>
<div class="mt-3 overflow-x-auto"><table class="w-full text-sm"><tr class="text-left"><th>Date</th><th>Product</th><th>Price</th><th>Your share</th><th></th></tr>
<?php foreach ($sales as $x): ?><tr><td><?= e(date('j M Y', strtotime((string) $x['paid_at']))) ?></td><td><?= e($x['title']) ?></td><td><?= e(money_fmt((int) $x['price_cents'])) ?></td><td><?= e(money_fmt((int) $x['seller_cents'])) ?></td><td><?= status_badge($x['status']) ?></td></tr><?php endforeach; ?>
</table></div>
<h2 class="section-title mt-8">Payouts</h2>
<div class="mt-3 overflow-x-auto"><table class="w-full text-sm"><tr class="text-left"><th>Date</th><th>Amount</th><th>Status</th></tr>
<?php foreach ($payouts as $x): ?><tr><td><?= e(date('j M Y', strtotime((string) $x['created_at']))) ?></td><td><?= e(money_fmt((int) $x['amount_cents'], $x['currency'])) ?></td><td><?= status_badge($x['status']) ?></td></tr><?php endforeach; ?>
</table></div>
<?php }, ['wide' => true, 'noindex' => true, 'crumbs' => [['Sell', '/sell'], ['Dashboard', null]]]);
}

function product_owned_by_current(int $id): ?array
{
    $u = current_user();
    $p = row('SELECT p.*, s.user_id FROM products p LEFT JOIN sellers s ON s.id = p.seller_id WHERE p.id = ?', [$id]);
    if (!$p) return null;
    if (is_admin($u) || (int) ($p['user_id'] ?? 0) === (int) $u['id']) return $p;
    return null;
}

function page_product_form(int $id): void
{
    $u = require_login();
    $s = seller_for((int) $u['id']);
    if (!is_admin($u) && (!$s || $s['status'] !== 'approved')) redirect('/sell');
    $p = $id ? product_owned_by_current($id) : null;
    if ($id && !$p) { http_response_code(404); exit('Not found'); }
    $p = $p ?: ['title' => '', 'summary' => '', 'description' => '', 'category' => 'Templates', 'price_cents' => 900, 'status' => 'draft', 'file_name' => '', 'cover_path' => '', 'admin_note' => ''];
    shop_page($id ? 'Edit product' : 'New product', static function () use ($p, $id) { ?>
<?php if ($id): ?><p class="mt-2">Status: <?= status_badge($p['status']) ?><?= $p['admin_note'] ? ' · Note from review: ' . e($p['admin_note']) : '' ?></p><?php endif; ?>
<form method="post" enctype="multipart/form-data" action="<?= $id ? '/sell/product/' . $id : '/sell/product/new' ?>" class="card mt-4"><?= csrf_field() ?>
<?= field_input('title', 'Product title', $p['title'], ['required' => true, 'maxlength' => 160]) ?>
<?= field_input('summary', 'One-line summary', $p['summary'], ['required' => true, 'maxlength' => 255]) ?>
<?= field_input('description', 'Full description', $p['description'], ['type' => 'textarea', 'rows' => 10, 'required' => true, 'maxlength' => 10000, 'hint' => 'What is included, file formats, how to use it, and any requirements (for example, Canva free account or Photoshop 2023).']) ?>
<?= field_input('category', 'Category', $p['category'], ['type' => 'select', 'options' => array_combine(SHOP_CATEGORIES, SHOP_CATEGORIES)]) ?>
<?= field_input('price', 'Price (' . shop_currency() . ')', number_format($p['price_cents'] / 100, 2, '.', ''), ['type' => 'number', 'step' => '0.01', 'min' => '1', 'required' => true, 'hint' => 'Minimum ' . shop_currency() . ' 1.00.']) ?>
<?= field_input('cover', 'Cover image (JPG, PNG or WebP)' . ($p['cover_path'] ? ' - leave empty to keep the current one' : ''), '', ['type' => 'file', 'accept' => '.jpg,.jpeg,.png,.webp']) ?>
<?= field_input('file', 'Product file' . ($p['file_name'] ? ' (current: ' . $p['file_name'] . ') - leave empty to keep it' : ''), '', ['type' => 'file', 'hint' => 'Up to ' . (SHOP_MAX_UPLOAD / 1048576) . ' MB. For several files, upload one ZIP. Allowed: ' . implode(', ', SHOP_FILE_EXT)]) ?>
<div class="flex flex-wrap gap-2">
<button class="btn btn-primary" type="submit" name="action" value="submit">Save and send for review</button>
<button class="btn btn-ghost" type="submit" name="action" value="draft">Save as draft</button>
<?php if ($id && $p['status'] === 'approved'): ?><button class="btn btn-ghost" type="submit" name="action" value="unlist">Unlist</button><?php endif; ?>
</div>
<p class="hint mt-3">Every new product and every change to an approved product is reviewed before customers see it.</p>
</form>
<?php }, ['noindex' => true, 'crumbs' => [['Sell', '/sell/dashboard'], [$id ? 'Edit product' : 'New product', null]]]);
}

function product_save(int $id): void
{
    $u = require_login();
    $s = seller_for((int) $u['id']);
    $admin = is_admin($u);
    if (!$admin && (!$s || $s['status'] !== 'approved')) redirect('/sell');
    $p = $id ? product_owned_by_current($id) : null;
    if ($id && !$p) { http_response_code(404); exit('Not found'); }
    $back = $id ? '/sell/product/' . $id : '/sell/product/new';
    $title = post('title', 160); $summary = post('summary', 255); $desc = post('description', 10000);
    $cat = in_array(post('category'), SHOP_CATEGORIES, true) ? post('category') : 'Other';
    $price = to_cents($_POST['price'] ?? 0);
    if ($title === '' || $summary === '' || $desc === '' || $price < 100 || $price > 100000000) { flash('error', 'Please fill in title, summary, description and a price of at least 1.00.'); redirect($back); }
    try {
        $file = store_upload('file', SHOP_FILE_EXT, 'files');
        $cover = store_upload('cover', SHOP_IMAGE_EXT, 'covers');
    } catch (RuntimeException $e) {
        flash('error', $e->getMessage());
        redirect($back);
    }
    $action = (string) ($_POST['action'] ?? 'submit');
    // Shehanly's own products (added by the admin with no seller account) are approved straight away.
    $ownProduct = $admin && (!$p ? !$s || $s['status'] !== 'approved' : $p['seller_id'] === null);
    $status = $action === 'draft' ? 'draft' : ($action === 'unlist' ? 'unlisted' : ($ownProduct ? 'approved' : 'pending'));
    if (!$id) {
        if ($status !== 'draft' && !$file) { flash('error', 'Please upload the product file.'); redirect($back); }
        q('INSERT INTO products (seller_id, title, slug, summary, description, category, price_cents, file_path, file_name, file_size, cover_path, status) VALUES (?,?,?,?,?,?,?,?,?,?,?,?)',
            [$ownProduct ? null : $s['id'], $title, unique_slug('products', $title), $summary, $desc, $cat, $price, $file[0] ?? null, $file[1] ?? null, $file[2] ?? 0, $cover[0] ?? null, $status]);
        $id = (int) db()->lastInsertId();
    } else {
        if ($status !== 'draft' && !$file && !$p['file_path']) { flash('error', 'Please upload the product file.'); redirect($back); }
        q('UPDATE products SET title=?, summary=?, description=?, category=?, price_cents=?, status=?, admin_note=NULL' . ($file ? ', file_path=?, file_name=?, file_size=?' : '') . ($cover ? ', cover_path=?' : '') . ' WHERE id=?',
            array_merge([$title, $summary, $desc, $cat, $price, $status], $file ? [$file[0], $file[1], $file[2]] : [], $cover ? [$cover[0]] : [], [$id]));
    }
    if ($status === 'pending') {
        notify_admin('Product to review: ' . $title, ($s['store_name'] ?? 'Seller') . " submitted \"{$title}\" at " . money_fmt($price) . ".\nReview: " . shop_site_url() . '/admin');
        flash('ok', 'Saved and sent for review. You will get an email when it is live.');
    } else {
        flash('ok', $status === 'approved' ? 'Saved and live in the shop.' : 'Saved.');
    }
    redirect($ownProduct ? '/admin/shop' : '/sell/dashboard');
}

/* =========================================================================
 * Admin (Shehan)
 * ====================================================================== */

function page_admin(): void
{
    require_admin();
    $pendingSellers = rows("SELECT s.*, u.email, u.name FROM sellers s JOIN users u ON u.id = s.user_id WHERE s.status = 'pending' ORDER BY s.created_at");
    $pendingProducts = rows("SELECT p.*, s.store_name FROM products p LEFT JOIN sellers s ON s.id = p.seller_id WHERE p.status = 'pending' ORDER BY p.updated_at");
    $sellers = rows("SELECT s.*, u.email FROM sellers s JOIN users u ON u.id = s.user_id WHERE s.status <> 'pending' ORDER BY s.store_name");
    $own = rows('SELECT * FROM products WHERE seller_id IS NULL ORDER BY created_at DESC');
    $orders = rows('SELECT o.*, u.email FROM orders o JOIN users u ON u.id = o.user_id WHERE o.status <> "created" ORDER BY o.id DESC LIMIT 50');
    $stats = [
        'revenue' => (int) val("SELECT COALESCE(SUM(total_cents),0) FROM orders WHERE status = 'paid'"),
        'commission' => (int) val("SELECT COALESCE(SUM(oi.commission_cents),0) FROM order_items oi JOIN orders o ON o.id = oi.order_id WHERE o.status = 'paid'"),
        'owed' => (int) val("SELECT COALESCE(SUM(oi.seller_cents),0) FROM order_items oi JOIN orders o ON o.id = oi.order_id WHERE o.status = 'paid' AND oi.payout_id IS NULL"),
        'users' => (int) val('SELECT COUNT(*) FROM users'),
    ];
    admin_page('Shop', static function () use ($pendingSellers, $pendingProducts, $sellers, $own, $orders, $stats) { ?>
<div class="mt-4 grid gap-3 sm:grid-cols-4">
<div class="stat"><p class="stat-label">Sales (paid)</p><p class="stat-value"><?= e(money_fmt($stats['revenue'])) ?></p></div>
<div class="stat"><p class="stat-label">Your income</p><p class="stat-value is-accent"><?= e(money_fmt($stats['commission'])) ?></p></div>
<div class="stat"><p class="stat-label">Owed to sellers</p><p class="stat-value"><?= e(money_fmt($stats['owed'])) ?></p></div>
<div class="stat"><p class="stat-label">Accounts</p><p class="stat-value"><?= (int) $stats['users'] ?></p></div>
</div>
<?php if (!paypal_ready()): ?><p class="alert alert-error mt-4">PayPal is not configured yet: add PAYPAL_CLIENT_ID and PAYPAL_SECRET to config/secrets.php.</p><?php endif; ?>

<h2 class="section-title mt-8">Seller applications (<?= count($pendingSellers) ?>)</h2>
<?php foreach ($pendingSellers as $s): ?>
<div class="card mt-3"><p class="font-semibold"><?= e($s['store_name']) ?> · <?= e($s['name']) ?> &lt;<?= e($s['email']) ?>&gt;</p>
<p class="mt-2 whitespace-pre-line text-sm"><?= e($s['bio']) ?></p>
<p class="mt-2 whitespace-pre-line text-sm"><strong>Samples:</strong> <?= e($s['sample_info']) ?></p>
<p class="text-sm"><strong>Website:</strong> <?= e($s['website']) ?> · <strong>PayPal:</strong> <?= e($s['paypal_email']) ?></p>
<form method="post" action="/admin/seller" class="mt-3 flex flex-wrap items-center gap-2"><?= csrf_field() ?><input type="hidden" name="id" value="<?= (int) $s['id'] ?>">
<input class="field max-w-md" name="note" placeholder="Note to the seller (shown if rejected)">
<button class="btn btn-primary btn-sm" name="do" value="approve">Approve</button><button class="btn btn-ghost btn-sm" name="do" value="reject">Reject</button></form></div>
<?php endforeach; ?>

<h2 class="section-title mt-8">Products to review (<?= count($pendingProducts) ?>)</h2>
<?php foreach ($pendingProducts as $p): ?>
<div class="card mt-3"><p class="font-semibold"><a class="underline" href="/shop/p/<?= e($p['slug']) ?>" target="_blank"><?= e($p['title']) ?></a> · <?= e($p['store_name'] ?? 'Shehanly') ?> · <?= e(money_fmt((int) $p['price_cents'])) ?></p>
<p class="text-sm"><?= e($p['summary']) ?></p><p class="hint">File: <?= e((string) $p['file_name']) ?> (<?= e(number_format($p['file_size'] / 1048576, 2)) ?> MB) · Category: <?= e($p['category']) ?></p>
<form method="post" action="/admin/product" class="mt-3 flex flex-wrap items-center gap-2"><?= csrf_field() ?><input type="hidden" name="id" value="<?= (int) $p['id'] ?>">
<input class="field max-w-md" name="note" placeholder="Note to the seller (shown if rejected)">
<button class="btn btn-ghost btn-sm" name="do" value="file">Download file to check</button>
<button class="btn btn-primary btn-sm" name="do" value="approve">Approve</button><button class="btn btn-ghost btn-sm" name="do" value="reject">Reject</button></form></div>
<?php endforeach; ?>

<section class="card mt-8"><h2 class="font-semibold">Add a product pack</h2>
<p class="mt-1 text-sm">A pack is one ZIP file with many finished products inside: files, covers, texts and prices. Products you already have are updated, never added twice.</p>
<form method="post" action="/admin/pack" enctype="multipart/form-data" class="mt-3 flex flex-wrap items-center gap-2"><?= csrf_field() ?><input class="field max-w-md" type="file" name="pack" accept=".zip" required aria-label="Product pack (ZIP)">
<button class="btn btn-primary btn-sm" name="do" value="live">Add and put on sale</button><button class="btn btn-ghost btn-sm" name="do" value="draft">Add as drafts</button></form></section>

<div class="mt-8 flex items-center justify-between"><h2 class="section-title">Shehanly's own products</h2><a class="btn btn-primary btn-sm" href="/sell/product/new">+ Add product</a></div>
<?php foreach ($own as $p): ?><p class="mt-2"><a class="underline" href="/sell/product/<?= (int) $p['id'] ?>"><?= e($p['title']) ?></a> <?= status_badge($p['status']) ?> · <?= e(money_fmt((int) $p['price_cents'])) ?> · <?= (int) $p['sales_count'] ?> sales</p><?php endforeach; ?>

<h2 class="section-title mt-8">Seller payouts</h2>
<p class="mt-2 text-sm">Payouts run automatically every day (see the cron setup). You can also run them now. Sellers are paid for sales older than <?= (int) env('SHOP_PAYOUT_HOLD_DAYS', 14) ?> days once they have at least <?= e(money_fmt(to_cents(env('SHOP_PAYOUT_MIN', 10)))) ?>.</p>
<form method="post" action="/admin/payouts" class="mt-2"><?= csrf_field() ?><button class="btn btn-ghost btn-sm" type="submit">Run payouts now</button></form>

<h2 class="section-title mt-8">Sellers</h2>
<?php foreach ($sellers as $s): $b = seller_balance((int) $s['id']); ?>
<form method="post" action="/admin/seller" class="mt-2 flex flex-wrap items-center gap-2 text-sm"><?= csrf_field() ?><input type="hidden" name="id" value="<?= (int) $s['id'] ?>">
<span><a class="underline" href="/shop/seller/<?= e($s['slug']) ?>"><?= e($s['store_name']) ?></a> (<?= e($s['email']) ?>) <?= status_badge($s['status']) ?> · ready <?= e(money_fmt($b['ready'])) ?> · held <?= e(money_fmt($b['held'])) ?></span>
<?php if ($s['status'] === 'approved'): ?><button class="btn btn-ghost btn-sm" name="do" value="suspend">Suspend</button><?php else: ?><button class="btn btn-ghost btn-sm" name="do" value="approve">Re-approve</button><?php endif; ?></form>
<?php endforeach; ?>

<h2 class="section-title mt-8">Recent orders</h2>
<div class="mt-3 overflow-x-auto"><table class="w-full text-sm"><tr class="text-left"><th>#</th><th>Date</th><th>Customer</th><th>Total</th><th>Status</th><th>PayPal</th><th></th></tr>
<?php foreach ($orders as $o): ?><tr><td><?= (int) $o['id'] ?></td><td><?= e((string) ($o['paid_at'] ?? $o['created_at'])) ?></td><td><?= e($o['email']) ?></td><td><?= e(money_fmt((int) $o['total_cents'], $o['currency'])) ?></td><td><?= status_badge($o['status']) ?></td><td class="mono text-xs"><?= e((string) $o['paypal_capture_id']) ?></td>
<td><?php if ($o['status'] === 'paid'): ?><form method="post" action="/admin/order" onsubmit="return confirm('Mark as refunded? Refund the money in PayPal first. Downloads will be blocked.')"><?= csrf_field() ?><input type="hidden" name="id" value="<?= (int) $o['id'] ?>"><button class="btn btn-ghost btn-sm" name="do" value="refunded">Mark refunded</button></form><?php endif; ?></td></tr><?php endforeach; ?>
</table></div>
<?php }, ['wide' => true, 'noindex' => true, 'crumbs' => [['Admin', null]]]);
}

/** Reads products.json, files and covers from a ZIP and adds them as Shehanly's own products. */
function admin_pack_post(): void
{
    require_admin();
    $up = $_FILES['pack'] ?? null;
    $fail = static function (string $m): void { flash('error', $m); redirect('/admin/shop'); };
    if (!class_exists('ZipArchive')) { $fail('This server cannot open ZIP files. Turn on the PHP "zip" extension in Hostinger.'); }
    if (!$up || $up['error'] !== UPLOAD_ERR_OK || !is_uploaded_file($up['tmp_name'])) { $fail('The upload did not arrive. The file may be larger than the server allows.'); }
    $zip = new ZipArchive();
    if ($zip->open($up['tmp_name']) !== true) { $fail('That is not a ZIP file.'); }
    $list = json_decode((string) $zip->getFromName('products.json', 2000000), true);
    if (!is_array($list) || !$list) { $fail('There is no products.json in this ZIP, so it is not a product pack.'); }
    $status = ($_POST['do'] ?? '') === 'live' ? 'approved' : 'draft';
    $new = $upd = 0;
    $bad = [];
    $store = static function (string $name, array $exts, string $dir) use ($zip): ?array {
        $ext = strtolower(pathinfo($name, PATHINFO_EXTENSION));
        $st = $zip->statName($name);
        if (!in_array($ext, $exts, true) || !$st || $st['size'] < 1 || $st['size'] > SHOP_MAX_UPLOAD) { return null; }
        $bin = $zip->getFromName($name);
        $rel = $dir . '/' . bin2hex(random_bytes(16)) . '.' . $ext;
        return $bin !== false && file_put_contents(shop_storage($dir) . '/' . basename($rel), $bin, LOCK_EX) !== false ? [$rel, basename($name), strlen($bin)] : null;
    };
    foreach (array_slice($list, 0, 100) as $x) {
        $t = static fn (string $k, int $max): string => mb_substr(trim((string) ($x[$k] ?? '')), 0, $max);
        $title = $t('title', 160); $sum = $t('summary', 255); $desc = $t('description', 10000);
        $price = to_cents($x['price'] ?? 0);
        $cat = in_array($x['category'] ?? '', SHOP_CATEGORIES, true) ? $x['category'] : 'Other';
        $file = $title !== '' && $sum !== '' && $desc !== '' && $price >= 100 ? $store((string) ($x['file'] ?? ''), SHOP_FILE_EXT, 'files') : null;
        if (!$file) { $bad[] = $title !== '' ? $title : 'a product without a title'; continue; }
        $cover = $store((string) ($x['cover'] ?? ''), SHOP_IMAGE_EXT, 'covers');
        $old = row('SELECT * FROM products WHERE seller_id IS NULL AND LOWER(title) = LOWER(?)', [$title]);
        if ($old) {
            // Keep the price and status the owner may have changed.
            q('UPDATE products SET summary=?, description=?, category=?, file_path=?, file_name=?, file_size=?, cover_path=? WHERE id=?', [$sum, $desc, $cat, $file[0], $file[1], $file[2], $cover[0] ?? $old['cover_path'], $old['id']]);
            $upd++;
        } else {
            q('INSERT INTO products (seller_id, title, slug, summary, description, category, price_cents, file_path, file_name, file_size, cover_path, status) VALUES (NULL,?,?,?,?,?,?,?,?,?,?,?)',
                [$title, unique_slug('products', $title), $sum, $desc, $cat, $price, $file[0], $file[1], $file[2], $cover[0] ?? null, $status]);
            $new++;
        }
    }
    $zip->close();
    site_audit('shop.pack', ['added' => $new, 'updated' => $upd, 'skipped' => count($bad)]);
    flash($bad ? 'error' : 'ok', "$new added" . ($new ? ($status === 'approved' ? ' and on sale' : ' as drafts') : '') . ", $upd updated." . ($bad ? ' Skipped: ' . implode(', ', array_slice($bad, 0, 5)) . '.' : ''));
    redirect('/admin/shop');
}

function admin_seller_post(): void
{
    require_admin();
    $s = row('SELECT s.*, u.email, u.name FROM sellers s JOIN users u ON u.id = s.user_id WHERE s.id = ?', [(int) ($_POST['id'] ?? 0)]);
    if (!$s) redirect('/admin/shop');
    $do = (string) ($_POST['do'] ?? ''); $note = post('note', 1000);
    $map = ['approve' => 'approved', 'reject' => 'rejected', 'suspend' => 'suspended'];
    if (!isset($map[$do])) redirect('/admin/shop');
    q('UPDATE sellers SET status = ?, admin_note = ?, reviewed_at = NOW() WHERE id = ?', [$map[$do], $note ?: null, $s['id']]);
    if ($do === 'approve') {
        send_mail($s['email'], 'You are approved to sell on Shehanly', "Hi {$s['name']},\n\nGood news: your seller account \"{$s['store_name']}\" is approved.\nAdd your first product here: " . shop_site_url() . "/sell/dashboard\n\nEach product is reviewed before it goes live.");
    } elseif ($do === 'reject') {
        send_mail($s['email'], 'Your Shehanly seller application', "Hi {$s['name']},\n\nThank you for applying to sell on Shehanly. I am not able to approve the application right now." . ($note ? "\n\nNote: {$note}" : '') . "\n\nYou are welcome to reply with any questions.");
    }
    flash('ok', 'Seller ' . $map[$do] . '.');
    redirect('/admin/shop');
}

function admin_product_post(): void
{
    require_admin();
    $p = row('SELECT p.*, u.email, u.name FROM products p LEFT JOIN sellers s ON s.id = p.seller_id LEFT JOIN users u ON u.id = s.user_id WHERE p.id = ?', [(int) ($_POST['id'] ?? 0)]);
    if (!$p) redirect('/admin/shop');
    $do = (string) ($_POST['do'] ?? ''); $note = post('note', 1000);
    if ($do === 'file' && $p['file_path']) send_stored_file($p['file_path'], $p['file_name'] ?: 'file');
    if (!in_array($do, ['approve', 'reject'], true)) redirect('/admin/shop');
    q('UPDATE products SET status = ?, admin_note = ? WHERE id = ?', [$do === 'approve' ? 'approved' : 'rejected', $note ?: null, $p['id']]);
    if ($p['email']) {
        send_mail($p['email'], $do === 'approve' ? 'Your product is live on Shehanly' : 'Your product needs changes',
            $do === 'approve' ? "Hi {$p['name']},\n\n\"{$p['title']}\" is now live:\n" . shop_site_url() . '/shop/p/' . $p['slug']
                : "Hi {$p['name']},\n\n\"{$p['title']}\" was not approved yet." . ($note ? "\n\nWhat to change: {$note}" : '') . "\n\nEdit it here and send it again: " . shop_site_url() . '/sell/product/' . $p['id']);
    }
    if ($do === 'approve') {
        try {
            require_once WUS_ROOT . '/autobuild/product.php';
            product_promote((int) $p['id']);
        } catch (Throwable $e) {
        }
    }
    flash('ok', 'Product ' . ($do === 'approve' ? 'approved and promoted' : 'rejected') . '.');
    redirect('/admin/shop');
}

function admin_order_post(): void
{
    require_admin();
    if (($_POST['do'] ?? '') === 'refunded') {
        q('UPDATE orders SET status = "refunded", refunded_at = NOW() WHERE id = ? AND status = "paid"', [(int) ($_POST['id'] ?? 0)]);
        flash('ok', 'Order marked as refunded. Downloads are blocked and the seller share will not be paid out.');
    }
    redirect('/admin/shop');
}

function admin_payouts_post(): void
{
    require_admin();
    require_once __DIR__ . '/payouts.php';
    try {
        $sent = run_payouts();
        flash('ok', $sent ? 'Payouts sent: ' . $sent . '.' : 'No seller has a payable balance right now.');
    } catch (Throwable $e) {
        flash('error', $e->getMessage());
    }
    redirect('/admin/shop');
}


/* =========================================================================
 * Admin build chat (/admin/build): the owner types what to build and the
 * site writes it with the AI, using the same safety checks as the daily run.
 * Needs the admin account AND the chat PIN (ADMIN_CHAT_PIN in secrets.php).
 * Five wrong PINs lock the chat for 15 minutes.
 * ====================================================================== */

function chat_store(string $name): string
{
    $dir = WUS_ROOT . '/storage/autobuild';
    if (!is_dir($dir)) {
        @mkdir($dir, 0755, true);
    }
    return $dir . '/' . $name;
}

function chat_read(string $name): array
{
    $f = chat_store($name);
    return is_file($f) ? (json_decode((string) file_get_contents($f), true) ?: []) : [];
}

function chat_write(string $name, array $data): void
{
    file_put_contents(chat_store($name), json_encode($data, JSON_PRETTY_PRINT | JSON_UNESCAPED_SLASHES | JSON_UNESCAPED_UNICODE), LOCK_EX);
}

function chat_unlocked(): bool
{
    shop_session();
    return isset($_SESSION['chat_ok']) && (time() - (int) $_SESSION['chat_ok']) < 7200;
}

function chat_locked_until(): int
{
    $l = chat_read('pin-lock.json');
    return (int) ($l['until'] ?? 0) > time() ? (int) $l['until'] : 0;
}

function page_admin_build(): void
{
    require_admin();
    if (isset($_GET['preview'])) {
        $secure = (($_SERVER['HTTPS'] ?? '') === 'on') || (($_SERVER['HTTP_X_FORWARDED_PROTO'] ?? '') === 'https');
        $opts = ['path' => '/', 'secure' => $secure, 'httponly' => true, 'samesite' => 'Lax'];
        require_once WUS_ROOT . '/autobuild/site-editor.php';
        $d = site_draft();
        if ($_GET['preview'] === 'on' && $d && chat_unlocked()) {
            setcookie('site_preview', (string) $d['token'], $opts + ['expires' => time() + 3600]);
            redirect('/');
        }
        setcookie('site_preview', '', $opts + ['expires' => time() - 3600]);
        redirect('/admin/build');
    }
    if (isset($_GET['progress'])) {
        header('Content-Type: application/json');
        header('Cache-Control: no-store');
        if (!chat_unlocked()) {
            exit('{}');
        }
        session_write_close();
        $f = WUS_ROOT . '/storage/autobuild/progress.json';
        $d = is_file($f) ? (json_decode((string) file_get_contents($f), true) ?: []) : [];
        $d['now'] = time();
        require_once WUS_ROOT . '/autobuild/jobs.php';
        $d['running'] = job_running() !== null;
        exit(json_encode($d, JSON_UNESCAPED_UNICODE | JSON_UNESCAPED_SLASHES));
    }
    $pinSet = (string) env('ADMIN_CHAT_PIN', '') !== '';
    $unlocked = $pinSet && chat_unlocked();
    $lockedUntil = chat_locked_until();
    $history = array_slice(chat_read('chat.json'), -30);
    $draft = null;
    if ($unlocked) {
        require_once WUS_ROOT . '/autobuild/site-editor.php';
        $draft = site_draft();
    }
    $previewing = isset($_COOKIE['site_preview']);
    admin_page('Build chat', static function () use ($pinSet, $unlocked, $lockedUntil, $history, $draft, $previewing): void { ?>
<p class="mt-1 text-slate-600 dark:text-slate-400">Tell the site what to build. It writes the tool with Gemini, checks it, and publishes it straight away.</p>
<?php if (!$pinSet): ?>
  <div class="card mt-6"><p>The chat is off until you add <code>'ADMIN_CHAT_PIN' => 'your PIN',</code> to <code>config/secrets.php</code> and Deploy.</p></div>
<?php elseif ($lockedUntil): ?>
  <div class="card mt-6"><p>Too many wrong PINs. The chat is locked until <?= e(date('H:i', $lockedUntil)) ?> (server time).</p></div>
<?php elseif (!$unlocked): ?>
  <form method="post" action="/admin/build" class="card mt-6 max-w-sm">
    <?= csrf_field() ?><input type="hidden" name="do" value="pin">
    <label class="block text-sm font-semibold" for="pin">Chat PIN</label>
    <input class="field mt-2 w-full" id="pin" name="pin" type="password" inputmode="numeric" autocomplete="off" required autofocus>
    <button class="btn btn-primary mt-3" type="submit">Open the chat</button>
  </form>
<?php else: ?>
  <div class="card mt-6 space-y-3" id="chatlog">
    <?php if (!$history): ?><p class="text-sm text-slate-500">No messages yet. Try: <em>"a gym membership cost calculator"</em>, <em>"a tool that turns a list of names into random teams"</em>, <em>"product: 30-day Instagram caption pack for restaurants"</em>, <em>"make the theme dark green with round buttons"</em>, <em>"add a banner: 20% off in the shop this week"</em>, <em>"add a Services page"</em>, <em>"undo"</em>, <em>"list"</em> or <em>"remove some-page-slug"</em>.</p><?php endif; ?>
    <?php foreach ($history as $m): ?>
      <div class="<?= $m['who'] === 'you' ? 'ml-auto bg-brand-600 text-white' : 'bg-slate-100 dark:bg-slate-800' ?> max-w-[85%] rounded-2xl px-4 py-2 text-sm" style="<?= $m['who'] === 'you' ? 'margin-left:auto' : '' ?>">
        <p class="whitespace-pre-line"><?= e($m['text']) ?></p>
        <?php foreach ($m['links'] ?? [] as $l): ?><a class="mt-1 block font-semibold underline" href="<?= e($l) ?>" target="_blank" rel="noopener">shehanly.com<?= e($l) ?></a><?php endforeach; ?>
        <p class="mt-1 text-[11px] opacity-70"><?= e($m['at']) ?></p>
      </div>
    <?php endforeach; ?>
  </div>
  <?php if ($draft): ?>
  <div class="card mt-4" style="border:2px solid #f59e0b">
    <p class="text-sm font-semibold">Draft waiting (not public yet)</p>
    <p class="mt-1 text-sm">You asked: <em><?= e($draft['instruction']) ?></em></p>
    <p class="mt-1 text-sm"><?= e($draft['reply']) ?></p>
    <p class="mt-1 text-xs text-slate-500">Changes: <?= e(implode(', ', array_merge($draft['changed'], array_map(static fn ($x) => 'page /' . $x, array_keys($draft['pages'])), array_map(static fn ($x) => 'DELETE page /' . $x, $draft['delete']))) ?: 'none') ?></p>
    <div class="mt-3 flex flex-wrap gap-2">
      <a class="btn btn-ghost btn-sm" href="/admin/build?preview=on">Preview on the site</a>
      <form method="post" action="/admin/build"><?= csrf_field() ?><input type="hidden" name="do" value="publish"><button class="btn btn-primary btn-sm" type="submit"<?= $draft['delete'] ? ' onclick="return confirm(\'This draft deletes pages. Publish anyway?\')"' : '' ?>>Publish</button></form>
      <form method="post" action="/admin/build"><?= csrf_field() ?><input type="hidden" name="do" value="discard"><button class="btn btn-ghost btn-sm" type="submit">Discard</button></form>
      <?php if ($previewing): ?><a class="btn btn-ghost btn-sm" href="/admin/build?preview=off">Exit preview</a><?php endif; ?>
    </div>
  </div>
  <?php endif; ?>
  <form method="post" action="/admin/build" class="card mt-4" id="buildform">
    <?= csrf_field() ?><input type="hidden" name="do" value="say">
    <label class="block text-sm font-semibold" for="msg">What should the site build or change?</label>
    <textarea class="field mt-2 w-full" id="msg" name="msg" rows="3" maxlength="600" required placeholder="e.g. a calculator for how much to charge a restaurant client per month for social media"></textarea>
    <div class="mt-3 flex flex-wrap items-center gap-4 text-sm">
      <label>Type <select class="field ml-1" name="mode"><option value="auto">Let the site decide</option><option value="tool">Calculator (numbers and formulas)</option><option value="app">Code-written tool</option><option value="product">Digital product to sell (PDF)</option><option value="site">Change the site (design, homepage, pages, menus)</option><option value="guides">Write guides for tools that have none</option></select></label>
      <label><input type="checkbox" name="guide" value="1" checked> Also write a guide (calculators only)</label>
    </div>
    <button class="btn btn-primary mt-3" type="submit" id="buildbtn">Build it</button>
    <p class="mt-2 text-xs text-slate-500">Building takes about 1-3 minutes. A live terminal shows every step and the time left. Keep this page open.</p>
  </form>
  <form method="post" action="/admin/build" class="mt-2"><?= csrf_field() ?><input type="hidden" name="do" value="lock"><button class="btn btn-ghost btn-sm" type="submit">Lock the chat</button></form>
  <form method="post" action="/admin/build" class="mt-2" onsubmit="return confirm('Clear all messages in this chat? (The audit log keeps its record.)')"><?= csrf_field() ?><input type="hidden" name="do" value="clear"><button class="btn btn-ghost btn-sm" type="submit">Clear chat</button></form>
  <div id="term" class="mt-4" hidden style="background:#0b0f14;border:1px solid #1f2937;border-radius:14px;overflow:hidden;font:13px/1.55 ui-monospace,SFMono-Regular,Menlo,Consolas,monospace;color:#d1fae5">
    <div style="display:flex;align-items:center;gap:8px;padding:8px 12px;background:#111827;color:#9ca3af;font-size:12px">
      <span style="width:10px;height:10px;border-radius:50%;background:#ef4444"></span><span style="width:10px;height:10px;border-radius:50%;background:#f59e0b"></span><span style="width:10px;height:10px;border-radius:50%;background:#22c55e"></span>
      <span style="margin-left:6px">shehanly-builder</span><span id="tclock" style="margin-left:auto;color:#fbbf24"></span><button type="button" id="tstop" style="margin-left:10px;background:#dc2626;color:#fff;border:0;border-radius:8px;padding:3px 10px;font:600 12px system-ui,sans-serif;cursor:pointer">■ Stop</button>
    </div>
    <div style="height:6px;background:#1f2937"><div id="tbar" style="height:6px;width:2%;background:linear-gradient(90deg,#22c55e,#3b82f6);transition:width .8s"></div></div>
    <pre id="tout" style="margin:0;padding:12px 14px;height:340px;overflow:auto;white-space:pre-wrap;word-break:break-word"></pre>
  </div>
  <script>
  (function(){
    var form=document.getElementById('buildform'),btn=document.getElementById('buildbtn'),term=document.getElementById('term'),out=document.getElementById('tout'),bar=document.getElementById('tbar'),clock=document.getElementById('tclock');
    var c=document.getElementById('chatlog');c.scrollTop=c.scrollHeight;
    var shown=0,queue=[],typing=false,state=null,poll=null,tick=null,t0=0;
    function fmt(s){s=Math.max(0,Math.round(s));return Math.floor(s/60)+':'+('0'+s%60).slice(-2);}
    function type(){if(typing||!queue.length)return;typing=true;var line=queue.shift(),i=0,span=document.createElement('div');
      span.style.color=/^\s*(Error|✖)|rejected/.test(line)?'#fca5a5':(/^\$/.test(line)?'#93c5fd':(/^\s*[|§+=]/.test(line)?'#a7f3d0':'#e5e7eb'));out.appendChild(span);
      (function step(){i+=Math.max(1,Math.ceil(line.length/40));span.textContent=line.slice(0,i);out.scrollTop=out.scrollHeight;if(i<line.length){setTimeout(step,12);}else{typing=false;type();}})();}
    function render(){if(!state||!state.start)return;var el=(Date.now()/1000)-t0;var left=state.done?0:(state.eta-el);
      var pct=state.done?100:Math.max(state.pct||2,Math.min(95,el/state.eta*100));bar.style.width=pct+'%';
      clock.textContent=state.done?('done in '+fmt(el)):((left>5?('about '+fmt(left)+' left'):'taking a bit longer than usual...')+'  ·  '+fmt(el)+' elapsed');}
    function fetchProgress(){return fetch('/admin/build?progress=1',{credentials:'same-origin',cache:'no-store'}).then(function(r){return r.json();}).then(function(d){
      if(!d||!d.start)return d;if(!state||d.start!==state.start){if(state)shown=0;t0=Date.now()/1000-((d.now||d.start)-d.start);}state=d;
      var lines=d.lines||[];for(;shown<lines.length;shown++){queue.push('['+fmt(lines[shown].t)+'] '+lines[shown].m);}type();render();return d;}).catch(function(){});}
    var csrf=form.querySelector('input[name=_csrf]').value,deadline=0;
    function post(data){var fd=new FormData();fd.append('_csrf',csrf);for(var k in data)fd.append(k,data[k]);
      return fetch('/admin/build',{method:'POST',body:fd,credentials:'same-origin',headers:{'X-Requested-With':'fetch'}}).then(function(r){if(!r.ok)throw new Error('HTTP '+r.status);return r.json();});}
    function finish(){clearInterval(poll);clearInterval(tick);fetchProgress().then(function(){queue.push('Opening the result...');type();setTimeout(function(){location.reload();},2200);});}
    var stopped=false;
    document.getElementById('tstop').addEventListener('click',function(){if(stopped||!confirm('Stop this build? Anything not saved yet is thrown away.'))return;stopped=true;this.disabled=true;this.textContent='Stopping...';
      post({do:'stop'}).then(function(){queue.push('■ Stop requested. Wrapping up...');type();setTimeout(finish,1200);}).catch(function(){location.reload();});});
    function step(){if(stopped)return;if(Date.now()>deadline){queue.push('Stopped waiting after 12 minutes. Reload the page later to see the result.');type();return;}
      post({do:'step'}).then(function(r){if(stopped)return;if(r.error){location.reload();return;}if(r.done){finish();return;}setTimeout(step,r.busy?3000:300);})
      .catch(function(e){queue.push('  (connection hiccup: '+e.message+', carrying on...)');type();setTimeout(step,4000);});}
    function watch(){term.hidden=false;btn.disabled=true;btn.textContent='Building...';deadline=Date.now()+12*60000;
      poll=setInterval(fetchProgress,1200);tick=setInterval(render,1000);fetchProgress();step();}
    form.addEventListener('submit',function(ev){ev.preventDefault();btn.disabled=true;btn.textContent='Starting...';
      var data={do:'say',msg:form.msg.value,mode:form.mode.value};if(form.guide&&form.guide.checked)data.guide='1';
      post(data).then(function(r){if(!r.job){location.reload();return;}out.textContent='';shown=0;state=null;
        queue.push('$ build "'+form.msg.value.trim().slice(0,120)+'"');type();term.scrollIntoView({behavior:'smooth',block:'center'});watch();})
      .catch(function(){form.submit();});
    });
    fetchProgress().then(function(d){if(d&&d.running){out.textContent='';shown=0;state=null;queue.push('$ resuming the build that is running...');type();watch();}});
  })();
  </script>
<?php endif; ?>
<?php }, ['noindex' => true, 'crumbs' => [['Admin', '/admin'], ['Build chat', null]]]);
}

function admin_build_post(): void
{
    require_admin();
    csrf_check();
    $do = (string) ($_POST['do'] ?? '');
    $pin = (string) env('ADMIN_CHAT_PIN', '');
    if ($pin === '') {
        redirect('/admin/build');
    }
    if ($do === 'lock') {
        unset($_SESSION['chat_ok']);
        site_audit('chat.lock', []);
        redirect('/admin/build');
    }
    if ($do === 'pin') {
        if (chat_locked_until()) {
            redirect('/admin/build');
        }
        if (hash_equals($pin, (string) ($_POST['pin'] ?? ''))) {
            session_regenerate_id(true);
            $_SESSION['chat_ok'] = time();
            site_audit('chat.unlock', []);
            chat_write('pin-lock.json', []);
        } else {
            $l = chat_read('pin-lock.json');
            $fails = array_values(array_filter($l['fails'] ?? [], static fn ($t) => $t > time() - 900));
            $fails[] = time();
            $l = ['fails' => $fails];
            if (count($fails) >= 5) {
                $l = ['fails' => [], 'until' => time() + 900];
                notify_admin('Build chat locked', 'Five wrong PINs were entered on /admin/build from ' . ($_SERVER['REMOTE_ADDR'] ?? '?') . '. It is locked for 15 minutes.');
            }
            chat_write('pin-lock.json', $l);
            site_audit('chat.wrong_pin', []);
            flash('error', 'Wrong PIN.');
        }
        redirect('/admin/build');
    }
    $ajax = ($_SERVER['HTTP_X_REQUESTED_WITH'] ?? '') === 'fetch';
    $json = static function (array $d): void {
        header('Content-Type: application/json');
        header('Cache-Control: no-store');
        exit(json_encode($d));
    };
    if (!chat_unlocked()) {
        $ajax ? $json(['error' => 'locked']) : redirect('/admin/build');
    }
    session_write_close();
    require_once WUS_ROOT . '/autobuild/jobs.php';
    $say = static function (string $who, string $text, array $links = []): void {
        $h = chat_read('chat.json');
        $h[] = ['who' => $who, 'text' => mb_substr($text, 0, 1500), 'links' => $links, 'at' => date('Y-m-d H:i')];
        chat_write('chat.json', array_slice($h, -100));
    };
    if ($do === 'step') {
        $json(job_step(static function (string $reply, array $links) use ($say): void {
            $say('site', $reply, $links);
            site_audit('chat.result', ['reply' => mb_substr($reply, 0, 300), 'links' => $links]);
        }));
    }
    if ($do === 'clear' || preg_match('/^\s*(clear|clear chat|clear the chat)\s*$/i', (string) ($_POST['msg'] ?? ''))) {
        chat_write('chat.json', []);
        site_audit('chat.clear', []);
        $ajax ? $json(['job' => false]) : redirect('/admin/build');
    }
    if ($do === 'stop') {
        $m = job_stop();
        site_audit('chat.stop', ['result' => $m]);
        $say('site', $m);
        $ajax ? $json(['stopped' => true]) : redirect('/admin/build');
    }
    if ($do === 'publish' || $do === 'discard') {
        require_once WUS_ROOT . '/autobuild/site-editor.php';
        if ($do === 'publish') {
            [$m, $links] = site_publish();
            $say('site', $m, $links);
        } else {
            $say('site', site_discard());
        }
        redirect('/admin/build');
    }
    // Rate limit: 40 chat messages per hour per IP, even for the admin.
    if (!shop_throttle('build-chat', 40, 3600)) {
        $say('site', 'Too many messages in the last hour. Wait a bit and try again.');
        $ajax ? $json(['job' => false]) : redirect('/admin/build');
    }
    $msg = mb_substr(trim((string) ($_POST['msg'] ?? '')), 0, 1200);
    site_audit('chat.message', ['msg' => $msg, 'mode' => (string) ($_POST['mode'] ?? 'auto')]);
    if (preg_match('/^(history|audit|log)\b/i', $msg)) {
        $lines = [];
        foreach (site_audit_tail(15) as $a) {
            $lines[] = substr((string) ($a['at'] ?? ''), 0, 16) . '  ' . ($a['user']['email'] ?? (is_string($a['user'] ?? null) ? $a['user'] : '?')) . '  ' . ($a['ip'] ?? '') . '  ' . ($a['action'] ?? '') . '  ' . mb_substr(json_encode($a['detail'] ?? [], JSON_UNESCAPED_SLASHES | JSON_UNESCAPED_UNICODE), 0, 120);
        }
        $say('you', $msg);
        $say('site', $lines ? "Last admin actions (newest first):\n" . implode("\n", $lines) : 'No actions logged yet.');
        $ajax ? $json(['job' => false]) : redirect('/admin/build');
    }
    if (preg_match('/^(confirm\s+)?(remove|delete|take down)\s+\/?([a-z0-9-]+)\s*$/i', $msg, $m)) {
        $say('you', $msg);
        if (trim($m[1]) === '') {
            $say('site', 'Removing /' . strtolower($m[3]) . ' takes it off the site. To confirm, type: confirm remove ' . strtolower($m[3]) . '  (you can bring it back later with: restore ' . strtolower($m[3]) . ')');
        } else {
            $r = auto_remove($m[3]);
            site_audit('page.remove', ['slug' => strtolower($m[3]), 'result' => $r]);
            $say('site', $r);
        }
        $ajax ? $json(['job' => false]) : redirect('/admin/build');
    }
    if (preg_match('/^(restore|bring back|unremove)\s+\/?([a-z0-9-]+)\s*$/i', $msg, $m)) {
        $slug = strtolower($m[2]);
        $done = false;
        foreach (['tools', 'guides'] as $d) {
            $f = WUS_ROOT . "/storage/autobuild/$d/$slug.json";
            if (preg_match('/^[a-z0-9-]{3,80}$/', $slug) && is_file($f)) {
                $sp = json_decode((string) file_get_contents($f), true) ?: [];
                unset($sp['disabled']);
                file_put_contents($f, json_encode($sp, JSON_PRETTY_PRINT | JSON_UNESCAPED_SLASHES | JSON_UNESCAPED_UNICODE), LOCK_EX);
                $done = true;
            }
        }
        site_audit('page.restore', ['slug' => $slug, 'ok' => $done]);
        $say('you', $msg);
        $say('site', $done ? "Restored /$slug, it is live again." : "I only restore pages the builder made, and /$slug is not one of them.", $done ? ['/' . $slug] : []);
        $ajax ? $json(['job' => false]) : redirect('/admin/build');
    }
    if (preg_match('/^(list|show|what did you build)\b/i', $msg)) {
        $items = [];
        foreach (['tools', 'guides'] as $d) {
            foreach (glob(WUS_ROOT . "/storage/autobuild/$d/*.json") ?: [] as $f) {
                $sp = json_decode((string) file_get_contents($f), true) ?: [];
                if (!empty($sp['slug']) && empty($sp['disabled'])) {
                    $items[filemtime($f) . $sp['slug']] = '/' . $sp['slug'];
                }
            }
        }
        krsort($items);
        $links = array_slice(array_values($items), 0, 20);
        $say('you', $msg);
        $say('site', $links ? 'Newest pages the site built (' . count($items) . ' live in total). To take one down, type: remove its-slug' : 'The site has not built anything yet.', $links);
        $ajax ? $json(['job' => false]) : redirect('/admin/build');
    }
    $mode = (string) ($_POST['mode'] ?? 'auto');
    if ($mode === 'auto' && preg_match('/^\s*(undo|revert|reset the (design|theme|look))\b|\b(theme|colou?r|font|banner|home ?page|headline|hero|footer|menu|navigation|nav bar|hide|unhide|corners?|dark mode|light mode|css|section|page called|add a page|new page|about page|delete the page|layout|style|design|logo text|announcement)\b/i', $msg)
        && !preg_match('/\b(calculator|tool|generator|converter|checker|planner)\b/i', $msg)) {
        $mode = 'site';
    }
    if (preg_match('/\b(write|make|create|add|give)\b.*\bguides?\b.*\b(all|every|each|other|missing|tools)\b|^guides\b/i', $msg)) {
        $mode = 'guides';
    }
    if (preg_match('/^(site|design|change)\s*:\s*/i', $msg)) {
        $mode = 'site';
        $msg = (string) preg_replace('/^(site|design|change)\s*:\s*/i', '', $msg);
    }
    if (preg_match('/^(product|sell)\s*:\s*/i', $msg)) {
        $mode = 'product';
        $msg = (string) preg_replace('/^(product|sell)\s*:\s*/i', '', $msg);
    }
    $say('you', ($mode === 'product' ? 'product: ' : '') . $msg);
    $err = job_create($msg, $mode, !empty($_POST['guide']));
    if ($err !== '') {
        $say('site', $err);
        $ajax ? $json(['job' => false]) : redirect('/admin/build');
    }
    if ($ajax) {
        $json(['job' => true]);
    }
    // Without JavaScript: run the steps here (may hit the host's time limit on long builds).
    for ($i = 0; $i < 12; $i++) {
        $r = job_step(static function (string $reply, array $links) use ($say): void {
            $say('site', $reply, $links);
        });
        if ($r['done']) {
            break;
        }
    }
    redirect('/admin/build');
}

