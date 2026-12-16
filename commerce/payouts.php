<?php
/**
 * commerce/payouts.php - pays approved sellers their share through PayPal Payouts.
 * A seller is paid for sales that are older than the refund window
 * (SHOP_PAYOUT_HOLD_DAYS, default 14) once the total reaches SHOP_PAYOUT_MIN.
 * Called from the admin page and from commerce/cron.php once a day.
 */

declare(strict_types=1);

/** Returns the number of sellers paid. Throws if PayPal refuses the batch. */
function run_payouts(): int
{
    if (!paypal_ready()) {
        throw new RuntimeException('PayPal is not configured.');
    }
    $hold = (int) env('SHOP_PAYOUT_HOLD_DAYS', 14);
    $min = to_cents(env('SHOP_PAYOUT_MIN', 10));
    $cur = shop_currency();
    $due = rows("SELECT s.id, s.paypal_email, s.store_name, SUM(oi.seller_cents) AS cents
                 FROM order_items oi JOIN orders o ON o.id = oi.order_id JOIN sellers s ON s.id = oi.seller_id
                 WHERE oi.payout_id IS NULL AND o.status = 'paid' AND o.currency = ? AND s.status = 'approved'
                   AND o.paid_at <= DATE_SUB(NOW(), INTERVAL $hold DAY)
                 GROUP BY s.id, s.paypal_email, s.store_name HAVING cents >= ?", [$cur, $min]);
    if (!$due) {
        return 0;
    }
    $pdo = db();
    $items = [];
    $pdo->beginTransaction();
    foreach ($due as $d) {
        q('INSERT INTO payouts (seller_id, amount_cents, currency, status) VALUES (?, ?, ?, "pending")', [$d['id'], $d['cents'], $cur]);
        $pid = (int) $pdo->lastInsertId();
        q("UPDATE order_items oi JOIN orders o ON o.id = oi.order_id SET oi.payout_id = ?
           WHERE oi.seller_id = ? AND oi.payout_id IS NULL AND o.status = 'paid' AND o.currency = ? AND o.paid_at <= DATE_SUB(NOW(), INTERVAL $hold DAY)", [$pid, $d['id'], $cur]);
        $cents = (int) val('SELECT COALESCE(SUM(seller_cents),0) FROM order_items WHERE payout_id = ?', [$pid]);
        q('UPDATE payouts SET amount_cents = ? WHERE id = ?', [$cents, $pid]);
        $items[] = [$pid, $d['paypal_email'], $cents, $d['store_name']];
    }
    $pdo->commit();
    try {
        $batch = paypal_send_payouts($items, $cur);
    } catch (Throwable $e) {
        // Release the items so they are paid next time.
        foreach ($items as $i) {
            q('UPDATE order_items SET payout_id = NULL WHERE payout_id = ?', [$i[0]]);
            q('UPDATE payouts SET status = "failed", note = ? WHERE id = ?', [mb_substr($e->getMessage(), 0, 500), $i[0]]);
        }
        notify_admin('Seller payouts failed', $e->getMessage());
        throw $e;
    }
    foreach ($items as $i) {
        q('UPDATE payouts SET status = "sent", paypal_batch_id = ?, sent_at = NOW() WHERE id = ?', [$batch, $i[0]]);
    }
    notify_admin('Seller payouts sent', implode("\n", array_map(static fn ($i) => $i[3] . ': ' . money_fmt($i[2], $cur) . ' to ' . $i[1], $items)) . "\nPayPal batch: {$batch}");
    return count($items);
}
