<?php
/**
 * commerce/paypal.php - the small part of the PayPal REST API the shop needs:
 * Orders v2 (create, capture), Payouts v1 (pay sellers) and webhook signature
 * verification. Credentials never reach the browser except the public client ID.
 */

declare(strict_types=1);

function paypal_base(): string
{
    $override = (string) env('PAYPAL_API_BASE', ''); // only for local testing
    if ($override !== '') {
        return rtrim($override, '/');
    }
    return (string) env('PAYPAL_MODE', 'sandbox') === 'live' ? 'https://api-m.paypal.com' : 'https://api-m.sandbox.paypal.com';
}

function paypal_ready(): bool
{
    return (string) env('PAYPAL_CLIENT_ID', '') !== '' && (string) env('PAYPAL_SECRET', '') !== '';
}

function paypal_token(): string
{
    $cache = shop_storage('cache') . '/paypal-token.json';
    if (is_file($cache)) {
        $c = json_decode((string) file_get_contents($cache), true);
        if (is_array($c) && ($c['exp'] ?? 0) > time() + 60 && ($c['mode'] ?? '') === env('PAYPAL_MODE', 'sandbox')) {
            return (string) $c['token'];
        }
    }
    $res = http_request('POST', paypal_base() . '/v1/oauth2/token', [
        'headers' => [
            'Authorization: Basic ' . base64_encode(env('PAYPAL_CLIENT_ID') . ':' . env('PAYPAL_SECRET')),
            'Content-Type: application/x-www-form-urlencoded',
        ],
        'body' => 'grant_type=client_credentials',
        'timeout' => 30,
    ]);
    $data = json_decode((string) ($res['body'] ?? ''), true);
    if (($res['status'] ?? 0) !== 200 || empty($data['access_token'])) {
        error_log('[paypal] token failed ' . ($res['status'] ?? 0));
        throw new RuntimeException('Payment service is unavailable. Please try again in a minute.');
    }
    @file_put_contents($cache, json_encode(['token' => $data['access_token'], 'exp' => time() + (int) $data['expires_in'], 'mode' => env('PAYPAL_MODE', 'sandbox')]), LOCK_EX);
    @chmod($cache, 0600);
    return (string) $data['access_token'];
}

/** JSON call to PayPal. Returns [status, decoded body]. */
function paypal_call(string $method, string $path, ?array $payload = null, array $extraHeaders = []): array
{
    $headers = array_merge(['Authorization: Bearer ' . paypal_token(), 'Content-Type: application/json'], $extraHeaders);
    $res = http_request($method, paypal_base() . $path, [
        'headers' => $headers,
        'body' => $payload === null ? ($method === 'POST' ? '{}' : null) : json_encode($payload, JSON_UNESCAPED_SLASHES),
        'timeout' => 60,
    ]);
    return [(int) ($res['status'] ?? 0), json_decode((string) ($res['body'] ?? ''), true) ?: []];
}

function cents_str(int $cents): string { return number_format($cents / 100, 2, '.', ''); }

function paypal_create_order(int $localOrderId, array $items, int $total, string $currency): string
{
    $lines = [];
    foreach ($items as $it) {
        $lines[] = [
            'name' => mb_substr($it['title'], 0, 120),
            'quantity' => '1',
            'category' => 'DIGITAL_GOODS',
            'unit_amount' => ['currency_code' => $currency, 'value' => cents_str((int) $it['price_cents'])],
        ];
    }
    [$status, $body] = paypal_call('POST', '/v2/checkout/orders', [
        'intent' => 'CAPTURE',
        'purchase_units' => [[
            'reference_id' => 'shop-' . $localOrderId,
            'custom_id' => (string) $localOrderId,
            'description' => 'Shehanly digital products',
            'amount' => [
                'currency_code' => $currency,
                'value' => cents_str($total),
                'breakdown' => ['item_total' => ['currency_code' => $currency, 'value' => cents_str($total)]],
            ],
            'items' => $lines,
        ]],
        'application_context' => ['brand_name' => 'Shehanly', 'shipping_preference' => 'NO_SHIPPING', 'user_action' => 'PAY_NOW'],
    ], ['PayPal-Request-Id: shop-order-' . $localOrderId]);
    if ($status < 200 || $status >= 300 || empty($body['id'])) {
        error_log('[paypal] create order failed ' . $status . ' ' . json_encode($body['details'] ?? $body['name'] ?? ''));
        throw new RuntimeException('Could not start the PayPal payment. Please try again.');
    }
    return (string) $body['id'];
}

/** Captures an approved order. Returns [captureId, capturedCents, currency, payerEmail] or throws. */
function paypal_capture_order(string $paypalOrderId): array
{
    [$status, $body] = paypal_call('POST', '/v2/checkout/orders/' . rawurlencode($paypalOrderId) . '/capture', null, ['PayPal-Request-Id: capture-' . $paypalOrderId]);
    if ($status === 422 && (($body['details'][0]['issue'] ?? '') === 'ORDER_ALREADY_CAPTURED')) {
        [$status, $body] = paypal_call('GET', '/v2/checkout/orders/' . rawurlencode($paypalOrderId));
    }
    $cap = $body['purchase_units'][0]['payments']['captures'][0] ?? null;
    if ($status < 200 || $status >= 300 || ($body['status'] ?? '') !== 'COMPLETED' || !$cap || ($cap['status'] ?? '') !== 'COMPLETED') {
        error_log('[paypal] capture failed ' . $status . ' ' . json_encode($body['details'] ?? $body['status'] ?? ''));
        throw new RuntimeException('The payment was not completed. You have not been charged. Please try again.');
    }
    return [
        (string) $cap['id'],
        (int) round(((float) $cap['amount']['value']) * 100),
        (string) $cap['amount']['currency_code'],
        (string) ($body['payer']['email_address'] ?? ''),
    ];
}

/** Sends one payout batch. $items = [[payoutId, email, cents]]. Returns PayPal batch id. */
function paypal_send_payouts(array $items, string $currency): string
{
    $payload = [
        'sender_batch_header' => [
            'sender_batch_id' => 'shehanly-' . date('YmdHis') . '-' . bin2hex(random_bytes(3)),
            'email_subject' => 'You have a payout from Shehanly',
            'email_message' => 'Thanks for selling on Shehanly. Here are your earnings.',
        ],
        'items' => array_map(static fn ($i) => [
            'recipient_type' => 'EMAIL',
            'receiver' => $i[1],
            'amount' => ['currency' => $currency, 'value' => cents_str((int) $i[2])],
            'sender_item_id' => 'payout-' . $i[0],
            'note' => 'Shehanly seller earnings',
        ], $items),
    ];
    [$status, $body] = paypal_call('POST', '/v1/payments/payouts', $payload);
    if ($status < 200 || $status >= 300 || empty($body['batch_header']['payout_batch_id'])) {
        error_log('[paypal] payout failed ' . $status . ' ' . json_encode($body['name'] ?? '') . ' ' . json_encode($body['message'] ?? ''));
        throw new RuntimeException('PayPal refused the payout: ' . ($body['message'] ?? 'unknown error') . '. Payouts must be enabled on your PayPal business account.');
    }
    return (string) $body['batch_header']['payout_batch_id'];
}

function paypal_verify_webhook(string $rawBody): bool
{
    $id = (string) env('PAYPAL_WEBHOOK_ID', '');
    if ($id === '') {
        return false;
    }
    $h = static fn ($k) => $_SERVER['HTTP_' . strtoupper(str_replace('-', '_', $k))] ?? '';
    [$status, $body] = paypal_call('POST', '/v1/notifications/verify-webhook-signature', [
        'auth_algo' => $h('paypal-auth-algo'),
        'cert_url' => $h('paypal-cert-url'),
        'transmission_id' => $h('paypal-transmission-id'),
        'transmission_sig' => $h('paypal-transmission-sig'),
        'transmission_time' => $h('paypal-transmission-time'),
        'webhook_id' => $id,
        'webhook_event' => json_decode($rawBody, true),
    ]);
    return $status === 200 && ($body['verification_status'] ?? '') === 'SUCCESS';
}
