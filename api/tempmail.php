<?php
/**
 * api/tempmail.php - disposable inbox proxy (mail.tm, with Guerrilla Mail as backup)
 * ---------------------------------------------------------------------------
 * POST { "action": "create" }
 * POST { "action": "messages", "token": "...", "id": "..." }
 * POST { "action": "message",  "token": "...", "id": "<messageId>" }
 *
 * The upstream provider only ever sees this server, never the visitor. The
 * inbox password is generated here with random_bytes and returned to nobody.
 */

declare(strict_types=1);
require __DIR__ . '/../config/bootstrap.php';

require_method('POST');
rate_limit('tempmail', 40);

$body   = json_body(20000);
$action = (string) ($body['action'] ?? '');
$base   = rtrim((string) env('TEMPMAIL_API_BASE', 'https://api.mail.tm'), '/');

switch ($action) {
    case 'create':   ok(create_inbox($base));                                        break;
    case 'messages': ok(list_messages($base, (string) ($body['token'] ?? '')));       break;
    case 'message':  ok(read_message($base, (string) ($body['token'] ?? ''), (string) ($body['id'] ?? ''))); break;
    default:         fail('Unknown action.', 422);
}

/* -------------------------------------------------------------- functions */

/** First public mail.tm domain, or '' when it has none (it runs out now and then). */
function pick_domain(string $base): string
{
    $res = http_json('GET', $base . '/domains?page=1');
    $domains = $res['json']['hydra:member'] ?? $res['json']['member'] ?? $res['json'] ?? [];

    foreach (is_array($domains) ? $domains : [] as $domain) {
        if (is_array($domain) && !empty($domain['isActive']) && empty($domain['isPrivate'])) {
            return (string) $domain['domain'];
        }
    }
    return '';
}

/* Backup provider: Guerrilla Mail. Its tokens carry a "gm." prefix so later
 * calls know where the inbox lives. The visitor's IP is never passed on. */

function gm_call(string $fn, array $params = []): array
{
    $query = http_build_query(['f' => $fn, 'ip' => '127.0.0.1', 'agent' => 'Shehanly'] + $params);
    $res = http_json('GET', 'https://api.guerrillamail.com/ajax.php?' . $query, null, [], 20);
    return $res['status'] >= 200 && $res['status'] < 300 && is_array($res['json']) ? $res['json'] : [];
}

function gm_sid(string $token): string
{
    return strpos($token, 'gm.') === 0 ? substr($token, 3) : '';
}

function gm_create(): array
{
    $j = gm_call('get_email_address', ['lang' => 'en']);
    $address = (string) ($j['email_addr'] ?? '');
    $sid = (string) ($j['sid_token'] ?? '');
    if (!filter_var($address, FILTER_VALIDATE_EMAIL) || !preg_match('/^[A-Za-z0-9\-_]+$/', $sid)) {
        error_log('[tempmail] backup provider gave no address');
        fail('Could not create a disposable inbox right now. Please try again in a minute.', 503);
    }
    return ['address' => $address, 'id' => '', 'token' => 'gm.' . $sid];
}

function gm_plain(string $v): string
{
    return html_entity_decode($v, ENT_QUOTES | ENT_HTML5, 'UTF-8');
}

function gm_messages(string $sid): array
{
    $j = gm_call('check_email', ['seq' => 0, 'sid_token' => $sid]);
    $out = [];
    foreach (is_array($j['list'] ?? null) ? $j['list'] : [] as $item) {
        $from = (string) ($item['mail_from'] ?? '');
        if ($from === 'no-reply@guerrillamail.com') {
            continue; // the provider's own welcome message
        }
        $out[] = [
            'id'      => (string) ($item['mail_id'] ?? ''),
            'subject' => gm_plain((string) ($item['mail_subject'] ?? '')),
            'from'    => gm_plain($from),
            'date'    => !empty($item['mail_timestamp']) ? date('H:i:s', (int) $item['mail_timestamp']) : '',
            'seen'    => !empty($item['mail_read']),
        ];
    }
    return ['messages' => $out];
}

/** HTML mail to plain text, keeping link addresses so confirmation links still work. */
function gm_text(string $html): string
{
    $html = preg_replace('#<(style|script|head)\b.*?</\1>#is', '', $html) ?? '';
    $html = preg_replace('#<a\b[^>]*?href=["\'](https?://[^"\']+)["\'][^>]*>(.*?)</a>#is', '$2 ( $1 )', $html) ?? $html;
    $html = preg_replace('#<br\s*/?>|</(p|div|tr|h[1-6]|li)>#i', "\n", $html) ?? $html;
    $text = gm_plain(strip_tags($html));
    return trim(preg_replace("/[ \t]*\n\s*\n\s*/", "\n\n", $text) ?? $text);
}

function gm_message(string $sid, string $id): array
{
    $j = gm_call('fetch_email', ['email_id' => $id, 'sid_token' => $sid]);
    if (empty($j['mail_id'])) {
        fail('Could not load that message.', 502);
    }
    return ['id' => $id, 'subject' => gm_plain((string) ($j['mail_subject'] ?? '')), 'text' => gm_text((string) ($j['mail_body'] ?? ''))];
}

function random_local_part(): string
{
    return 'wus' . bin2hex(random_bytes(5));
}

function create_inbox(string $base): array
{
    $domain  = pick_domain($base);
    if ($domain === '') {
        return gm_create();
    }
    $address = random_local_part() . '@' . $domain;
    $password = bin2hex(random_bytes(16));

    $created = http_json('POST', $base . '/accounts', [
        'address'  => $address,
        'password' => $password,
    ]);

    if ($created['status'] < 200 || $created['status'] >= 300) {
        error_log('[tempmail] account creation failed: ' . $created['status']);
        return gm_create();
    }

    $auth = http_json('POST', $base . '/token', [
        'address'  => $address,
        'password' => $password,
    ]);

    $token = $auth['json']['token'] ?? '';
    if ($token === '') {
        return gm_create();
    }

    return [
        'address' => $address,
        'id'      => $created['json']['id'] ?? '',
        // Short lived provider token. It only grants access to this throwaway
        // mailbox, which is why it is safe to hand back to the browser.
        'token'   => $token,
    ];
}

function guard_token(string $token): void
{
    if ($token === '' || strlen($token) > 4096 || !preg_match('/^[A-Za-z0-9\.\-_]+$/', $token)) {
        fail('Missing or malformed session token.', 401);
    }
}

function list_messages(string $base, string $token): array
{
    guard_token($token);
    if (gm_sid($token) !== '') {
        return gm_messages(gm_sid($token));
    }

    $res = http_json('GET', $base . '/messages?page=1', null, ['Authorization: Bearer ' . $token], 20);
    if ($res['status'] === 401) {
        fail('This inbox has expired. Generate a new address.', 401);
    }

    $items = $res['json']['hydra:member'] ?? $res['json'] ?? [];
    $out = [];

    foreach ($items as $item) {
        $from = $item['from']['address'] ?? '';
        $name = $item['from']['name'] ?? '';
        $out[] = [
            'id'      => (string) ($item['id'] ?? ''),
            'subject' => (string) ($item['subject'] ?? ''),
            'from'    => trim($name . ' <' . $from . '>', ' <>'),
            'date'    => isset($item['createdAt']) ? date('H:i:s', strtotime((string) $item['createdAt'])) : '',
            'seen'    => (bool) ($item['seen'] ?? false),
        ];
    }

    return ['messages' => $out];
}

function read_message(string $base, string $token, string $id): array
{
    guard_token($token);
    if ($id === '' || !preg_match('/^[A-Za-z0-9\-_]+$/', $id)) {
        fail('Invalid message id.', 422);
    }
    if (gm_sid($token) !== '') {
        return gm_message(gm_sid($token), $id);
    }

    $res = http_json('GET', $base . '/messages/' . rawurlencode($id), null, ['Authorization: Bearer ' . $token], 20);
    if ($res['status'] < 200 || $res['status'] >= 300) {
        fail('Could not load that message.', 502);
    }

    $json = $res['json'] ?? [];
    $html = $json['html'] ?? [];
    $htmlText = is_array($html) ? implode("\n", $html) : (string) $html;

    return [
        'id'      => $id,
        'subject' => (string) ($json['subject'] ?? ''),
        // Plain text only: never hand raw provider HTML back to the DOM.
        'text'    => (string) ($json['text'] ?? strip_tags($htmlText)),
    ];
}
