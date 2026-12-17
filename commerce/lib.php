<?php
/**
 * commerce/lib.php
 * ---------------------------------------------------------------------------
 * Core of the Shehanly shop: database, sessions, accounts, CSRF, mail,
 * money and file storage. Used only by commerce/index.php and commerce/cron.php.
 *
 * Everything is switched off until config/secrets.php (or env) has:
 *   SHOP_ENABLED   true
 *   DB_HOST, DB_NAME, DB_USER, DB_PASS       (Hostinger hPanel > Databases)
 *   PAYPAL_CLIENT_ID, PAYPAL_SECRET, PAYPAL_MODE ('sandbox' or 'live')
 *   ADMIN_EMAIL    the account that becomes admin when it signs up
 * Optional:
 *   SHOP_COMMISSION (default 20), SHOP_CURRENCY (default USD),
 *   SHOP_PAYOUT_HOLD_DAYS (default 14), SHOP_PAYOUT_MIN (default 10),
 *   SHOP_STORAGE_DIR (default storage/shop, blocked from the web),
 *   SHOP_MAIL_FROM, PAYPAL_WEBHOOK_ID, CRON_KEY
 */

declare(strict_types=1);

require_once dirname(__DIR__) . '/config/bootstrap.php';
require_once dirname(__DIR__) . '/config/layout.php';

const SHOP_MAX_UPLOAD = 20 * 1024 * 1024;
const SHOP_FILE_EXT   = ['zip', 'pdf', 'epub', 'mp3', 'wav', 'mp4', 'png', 'jpg', 'jpeg', 'svg', 'psd', 'ai', 'xlsx', 'docx', 'pptx', 'csv', 'txt', 'json', 'ttf', 'otf', 'woff2', 'lrtemplate', 'xmp', 'cube'];
const SHOP_IMAGE_EXT  = ['jpg', 'jpeg', 'png', 'webp'];

/* -------------------------------------------------------------------------
 * Config
 * ---------------------------------------------------------------------- */

function shop_enabled(): bool
{
    $on = env('SHOP_ENABLED', false);
    return ($on === true || $on === 'true' || $on === '1' || $on === 1) && (string) env('DB_NAME', '') !== '';
}

function shop_commission(): float { return max(0.0, min(100.0, (float) env('SHOP_COMMISSION', 20))); }
function shop_currency(): string { return strtoupper((string) env('SHOP_CURRENCY', 'USD')); }
function shop_site_url(): string { return rtrim((string) env('SITE_URL', 'https://shehanly.com'), '/'); }

function shop_storage(string $sub = ''): string
{
    $dir = (string) env('SHOP_STORAGE_DIR', '');
    if ($dir === '') {
        $dir = WUS_ROOT . '/storage/shop';
    }
    $path = rtrim($dir, '/') . ($sub !== '' ? '/' . $sub : '');
    if (!is_dir($path)) {
        @mkdir($path, 0750, true);
    }
    return $path;
}

/* -------------------------------------------------------------------------
 * Database
 * ---------------------------------------------------------------------- */

function db(bool $reconnect = false): PDO
{
    static $pdo = null;
    if ($reconnect) {
        $pdo = null;
    }
    if ($pdo instanceof PDO) {
        return $pdo;
    }
    $dsn = sprintf('mysql:host=%s;port=%d;dbname=%s;charset=utf8mb4',
        (string) env('DB_HOST', 'localhost'), (int) env('DB_PORT', 3306), (string) env('DB_NAME', ''));
    $pdo = new PDO($dsn, (string) env('DB_USER', ''), (string) env('DB_PASS', ''), [
        PDO::ATTR_ERRMODE            => PDO::ERRMODE_EXCEPTION,
        PDO::ATTR_DEFAULT_FETCH_MODE => PDO::FETCH_ASSOC,
        PDO::ATTR_EMULATE_PREPARES   => false,
    ]);
    if (!$reconnect) {
        shop_migrate($pdo);
    }
    return $pdo;
}

function q(string $sql, array $args = []): PDOStatement
{
    try {
        $st = db()->prepare($sql);
        $st->execute($args);
    } catch (PDOException $e) {
        // The host closes idle connections (e.g. while waiting for Gemini): reconnect once.
        if (!preg_match('/server has gone away|Lost connection|2006|2013/i', $e->getMessage())) {
            throw $e;
        }
        $st = db(true)->prepare($sql);
        $st->execute($args);
    }
    return $st;
}
function row(string $sql, array $args = []): ?array { $r = q($sql, $args)->fetch(); return $r === false ? null : $r; }
function rows(string $sql, array $args = []): array { return q($sql, $args)->fetchAll(); }
function val(string $sql, array $args = []) { $v = q($sql, $args)->fetchColumn(); return $v === false ? null : $v; }

/** Creates the tables on first use. Safe to run every request (cheap check). */
function shop_migrate(PDO $pdo): void
{
    $version = 1;
    $pdo->exec('CREATE TABLE IF NOT EXISTS shop_meta (k VARCHAR(64) PRIMARY KEY, v TEXT NOT NULL) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4');
    $current = (int) ($pdo->query("SELECT v FROM shop_meta WHERE k = 'schema'")->fetchColumn() ?: 0);
    if ($current >= $version) {
        return;
    }
    foreach (array_filter(array_map('trim', explode(';', (string) file_get_contents(__DIR__ . '/schema.sql')))) as $stmt) {
        $pdo->exec($stmt);
    }
    $pdo->prepare("REPLACE INTO shop_meta (k, v) VALUES ('schema', ?)")->execute([(string) $version]);
}

/* -------------------------------------------------------------------------
 * Sessions, CSRF, flash
 * ---------------------------------------------------------------------- */

function shop_session(): void
{
    if (session_status() === PHP_SESSION_ACTIVE) {
        return;
    }
    $secure = (($_SERVER['HTTPS'] ?? '') === 'on') || (($_SERVER['HTTP_X_FORWARDED_PROTO'] ?? '') === 'https');
    session_name('shehanly_sid');
    session_set_cookie_params(['lifetime' => 0, 'path' => '/', 'secure' => $secure, 'httponly' => true, 'samesite' => 'Lax']);
    $dir = shop_storage('sessions');
    if (is_writable($dir)) {
        session_save_path($dir);
    }
    session_start();
}

function csrf_token(): string
{
    shop_session();
    if (empty($_SESSION['csrf'])) {
        $_SESSION['csrf'] = bin2hex(random_bytes(32));
    }
    return $_SESSION['csrf'];
}
function csrf_field(): string { return '<input type="hidden" name="_csrf" value="' . e(csrf_token()) . '">'; }
function csrf_check(): void
{
    $sent = (string) ($_POST['_csrf'] ?? $_SERVER['HTTP_X_CSRF_TOKEN'] ?? '');
    if ($sent === '' || !hash_equals(csrf_token(), $sent)) {
        http_response_code(419);
        exit('Your session expired. Please go back, reload the page and try again.');
    }
}

function flash(string $type, string $msg): void { shop_session(); $_SESSION['flash'][] = [$type, $msg]; }
function flashes(): array { shop_session(); $f = $_SESSION['flash'] ?? []; unset($_SESSION['flash']); return $f; }

function redirect(string $to): void { header('Location: ' . $to, true, 303); exit; }

/* -------------------------------------------------------------------------
 * Accounts
 * ---------------------------------------------------------------------- */

function current_user(): ?array
{
    static $user = false;
    if ($user !== false) {
        return $user;
    }
    shop_session();
    $id = (int) ($_SESSION['uid'] ?? 0);
    $user = $id ? row('SELECT * FROM users WHERE id = ? AND status = "active"', [$id]) : null;
    return $user;
}

function login_user(array $u): void
{
    shop_session();
    session_regenerate_id(true);
    $_SESSION['uid'] = (int) $u['id'];
    q('UPDATE users SET last_login_at = NOW() WHERE id = ?', [$u['id']]);
}

function logout_user(): void
{
    shop_session();
    $_SESSION = [];
    session_regenerate_id(true);
}

function require_login(bool $verified = true): array
{
    $u = current_user();
    if (!$u) {
        flash('info', 'Please log in first.');
        redirect('/account/login?next=' . rawurlencode($_SERVER['REQUEST_URI'] ?? '/account'));
    }
    if ($verified && empty($u['email_verified_at'])) {
        flash('info', 'Please confirm your email address first. We sent you a link when you signed up.');
        redirect('/account');
    }
    return $u;
}

function is_admin(?array $u = null): bool
{
    $u = $u ?? current_user();
    return $u !== null && $u['role'] === 'admin';
}

function require_admin(): array
{
    $u = require_login();
    if (!is_admin($u)) {
        http_response_code(403);
        exit('Not allowed.');
    }
    return $u;
}

function seller_for(int $userId): ?array { return row('SELECT * FROM sellers WHERE user_id = ?', [$userId]); }

/** A random token for a link, and the hash we store. */
function new_token(): array { $t = bin2hex(random_bytes(32)); return [$t, hash('sha256', $t)]; }

/* -------------------------------------------------------------------------
 * Mail (PHP mail(), which Hostinger supports)
 * ---------------------------------------------------------------------- */

function send_mail(string $to, string $subject, string $text): bool
{
    $from = (string) env('SHOP_MAIL_FROM', '');
    if ($from === '') {
        $from = 'Shehanly <no-reply@' . (parse_url(shop_site_url(), PHP_URL_HOST) ?: 'shehanly.com') . '>';
    }
    $body = $text . "\n\n-- \nShehanly\n" . shop_site_url();
    $encSubject = '=?UTF-8?B?' . base64_encode($subject) . '?=';
    if ((string) env('SMTP_HOST', '') !== '' && (string) env('SMTP_PASS', '') !== '') {
        $ok = smtp_send($to, $from, $encSubject, $body);
    } else {
        $headers = "From: {$from}\r\nReply-To: " . shop_contact_email() . "\r\nContent-Type: text/plain; charset=utf-8\r\nX-Mailer: Shehanly";
        $ok = @mail($to, $encSubject, $body, $headers);
    }
    if (!$ok) {
        error_log('[shop] mail to ' . $to . ' failed: ' . $subject);
    }
    return $ok;
}

/**
 * Minimal SMTP client (implicit TLS on 465, or STARTTLS on 587) so mail is
 * sent from a real mailbox, e.g. no-reply@shehanly.com on smtp.hostinger.com.
 * Settings: SMTP_HOST, SMTP_PORT, SMTP_USER, SMTP_PASS.
 */
function smtp_send(string $to, string $from, string $subject, string $body): bool
{
    $host = (string) env('SMTP_HOST');
    $port = (int) env('SMTP_PORT', 465);
    $user = (string) env('SMTP_USER', '');
    $pass = (string) env('SMTP_PASS', '');
    preg_match('/<([^>]+)>/', $from, $m);
    $fromAddr = $m[1] ?? $from;
    $fp = @stream_socket_client(($port === 465 ? 'ssl://' : 'tcp://') . $host . ':' . $port, $errno, $errstr, 15);
    if (!$fp) {
        error_log('[smtp] connect failed: ' . $errstr);
        return false;
    }
    stream_set_timeout($fp, 15);
    $read = static function () use ($fp): string {
        $out = '';
        while (($line = fgets($fp, 1024)) !== false) {
            $out .= $line;
            if (strlen($line) < 4 || $line[3] === ' ') {
                break;
            }
        }
        return $out;
    };
    $cmd = static function (string $c, array $okCodes) use ($fp, $read): bool {
        if ($c !== '') {
            fwrite($fp, $c . "\r\n");
        }
        $r = $read();
        if (!in_array((int) substr($r, 0, 3), $okCodes, true)) {
            error_log('[smtp] ' . (stripos($c, 'AUTH') === 0 || $c === '' ? 'step' : $c) . ' -> ' . trim($r));
            return false;
        }
        return true;
    };
    $ehlo = 'EHLO ' . (parse_url(shop_site_url(), PHP_URL_HOST) ?: 'localhost');
    $ok = $cmd('', [220]) && $cmd($ehlo, [250]);
    if ($ok && $port !== 465) {
        $ok = $cmd('STARTTLS', [220]) && stream_socket_enable_crypto($fp, true, STREAM_CRYPTO_METHOD_TLS_CLIENT) && $cmd($ehlo, [250]);
    }
    $ok = $ok && $cmd('AUTH LOGIN', [334]) && $cmd(base64_encode($user), [334]) && $cmd(base64_encode($pass), [235])
        && $cmd('MAIL FROM:<' . $fromAddr . '>', [250]) && $cmd('RCPT TO:<' . $to . '>', [250, 251]) && $cmd('DATA', [354]);
    if ($ok) {
        $headers = 'From: ' . $from . "\r\nTo: <{$to}>\r\nSubject: {$subject}\r\nReply-To: " . shop_contact_email()
            . "\r\nDate: " . date('r') . "\r\nMessage-ID: <" . bin2hex(random_bytes(12)) . '@' . (parse_url(shop_site_url(), PHP_URL_HOST) ?: 'shehanly.com') . ">"
            . "\r\nMIME-Version: 1.0\r\nContent-Type: text/plain; charset=utf-8\r\nContent-Transfer-Encoding: 8bit";
        $data = preg_replace('/^\./m', '..', str_replace(["\r\n", "\r"], "\n", $body));
        $ok = $cmd($headers . "\r\n\r\n" . str_replace("\n", "\r\n", $data) . "\r\n.", [250]);
    }
    @fwrite($fp, "QUIT\r\n");
    fclose($fp);
    return $ok;
}

/** Where customers and sellers write to. */
function shop_contact_email(): string
{
    $e = (string) env('ADMIN_EMAIL', '');
    return $e !== '' ? $e : 'shehandinushan7@gmail.com';
}

function notify_admin(string $subject, string $text): void
{
    $to = (string) env('ADMIN_EMAIL', '');
    if ($to !== '') {
        send_mail($to, '[Shehanly shop] ' . $subject, $text);
    }
}

/* -------------------------------------------------------------------------
 * Money and text helpers
 * ---------------------------------------------------------------------- */

function money_fmt(int $cents, ?string $cur = null): string { return ($cur ?? shop_currency()) . ' ' . number_format($cents / 100, 2); }
function to_cents($value): int { return (int) round(((float) str_replace(',', '', (string) $value)) * 100); }
function slugify(string $s): string
{
    $s = strtolower(trim(preg_replace('/[^a-z0-9]+/i', '-', iconv('UTF-8', 'ASCII//TRANSLIT//IGNORE', $s) ?: $s), '-'));
    return substr($s !== '' ? $s : 'item', 0, 80);
}
function unique_slug(string $table, string $base, int $exceptId = 0): string
{
    $slug = slugify($base);
    $try = $slug;
    for ($i = 2; val("SELECT id FROM {$table} WHERE slug = ? AND id <> ?", [$try, $exceptId]); $i++) {
        $try = $slug . '-' . $i;
    }
    return $try;
}
function post(string $k, int $max = 5000): string { return mb_substr(trim((string) ($_POST[$k] ?? '')), 0, $max); }
function valid_email(string $e): bool { return (bool) filter_var($e, FILTER_VALIDATE_EMAIL) && strlen($e) <= 190; }

/** Throttle a sensitive action per IP (login, sign up, reset). */
function shop_throttle(string $bucket, int $max, int $seconds): bool
{
    $file = shop_storage('throttle') . '/' . hash('sha256', $bucket . '|' . client_ip()) . '.json';
    $now = time();
    $hits = is_file($file) ? (json_decode((string) file_get_contents($file), true) ?: []) : [];
    $hits = array_values(array_filter($hits, static fn ($t) => $t > $now - $seconds));
    if (count($hits) >= $max) {
        return false;
    }
    $hits[] = $now;
    @file_put_contents($file, json_encode($hits), LOCK_EX);
    return true;
}

/* -------------------------------------------------------------------------
 * Uploads
 * ---------------------------------------------------------------------- */

/** Validates and stores an uploaded file. Returns [path, originalName, size] or throws. */
function store_upload(string $field, array $allowedExt, string $sub): ?array
{
    $f = $_FILES[$field] ?? null;
    if (!$f || ($f['error'] ?? UPLOAD_ERR_NO_FILE) === UPLOAD_ERR_NO_FILE) {
        return null;
    }
    if ($f['error'] !== UPLOAD_ERR_OK) {
        throw new RuntimeException('The upload failed. Files must be under ' . (SHOP_MAX_UPLOAD / 1048576) . ' MB.');
    }
    if ($f['size'] > SHOP_MAX_UPLOAD) {
        throw new RuntimeException('Files must be under ' . (SHOP_MAX_UPLOAD / 1048576) . ' MB.');
    }
    $name = basename((string) $f['name']);
    $ext = strtolower(pathinfo($name, PATHINFO_EXTENSION));
    if (!in_array($ext, $allowedExt, true)) {
        throw new RuntimeException('That file type is not allowed. Allowed: ' . implode(', ', $allowedExt) . '.');
    }
    if (in_array($ext, SHOP_IMAGE_EXT, true) && $allowedExt === SHOP_IMAGE_EXT && !@getimagesize($f['tmp_name'])) {
        throw new RuntimeException('That does not look like a valid image.');
    }
    $stored = bin2hex(random_bytes(16)) . '.' . $ext;
    $dest = shop_storage($sub) . '/' . $stored;
    if (!move_uploaded_file($f['tmp_name'], $dest)) {
        throw new RuntimeException('Could not save the file. Please try again.');
    }
    return [$sub . '/' . $stored, preg_replace('/[^\w.\- ]+/u', '_', $name), (int) $f['size']];
}

/** Streams a stored file safely (no path traversal, no execution). */
function send_stored_file(string $rel, string $downloadName, bool $inline = false): void
{
    $base = realpath(shop_storage());
    $path = realpath(shop_storage() . '/' . $rel);
    if (!$base || !$path || strpos($path, $base . DIRECTORY_SEPARATOR) !== 0 || !is_file($path)) {
        http_response_code(404);
        exit('File not found.');
    }
    $ext = strtolower(pathinfo($path, PATHINFO_EXTENSION));
    $types = ['jpg' => 'image/jpeg', 'jpeg' => 'image/jpeg', 'png' => 'image/png', 'webp' => 'image/webp'];
    header('Content-Type: ' . ($inline && isset($types[$ext]) ? $types[$ext] : 'application/octet-stream'));
    header('Content-Length: ' . filesize($path));
    header('X-Content-Type-Options: nosniff');
    header('Content-Disposition: ' . ($inline ? 'inline' : 'attachment') . '; filename="' . str_replace('"', '', $downloadName) . '"');
    header('Cache-Control: ' . ($inline ? 'public, max-age=86400' : 'private, no-store'));
    while (ob_get_level()) {
        ob_end_clean();
    }
    readfile($path);
    exit;
}
