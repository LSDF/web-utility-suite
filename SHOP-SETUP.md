# Turning on the Shehanly shop

The shop (accounts, digital products, seller marketplace, admin) is in `commerce/`.
Until the steps below are done, `/shop`, `/account`, `/sell` and `/admin` show the normal 404 page,
so nothing half-finished is visible to visitors or to AdSense reviewers.

## 1. Create the database (Hostinger hPanel)
hPanel → Databases → MySQL Databases → create a database and a user with a strong password.
Note the database name, user name, password and host (usually `localhost`).
The tables are created automatically the first time the shop loads.

## 2. Create a PayPal app
1. Log in to https://developer.paypal.com with your PayPal **Business** account.
2. Apps & Credentials → **Sandbox** → Create App. Copy the Client ID and Secret (for testing).
3. Later, switch to **Live** and create a live app for real payments.
4. In the app settings, make sure **Payouts** is enabled. Live payouts may need PayPal to approve your account for Payouts first; until then, use "Run payouts now" in the admin page after PayPal confirms, or pay sellers manually.
5. Optional: add a webhook to `https://shehanly.com/shop/api/paypal-webhook` for the events
   `PAYMENT.CAPTURE.REFUNDED` and `PAYMENT.CAPTURE.REVERSED`, and copy its Webhook ID.

## 3. Fill in `config/secrets.php` on the server
Use hPanel → File Manager (this file is never in GitHub). Add:

```php
'SHOP_ENABLED'     => true,
'DB_HOST'          => 'localhost',
'DB_NAME'          => 'u123_shop',
'DB_USER'          => 'u123_shop',
'DB_PASS'          => '...',
'ADMIN_EMAIL'      => 'shehandinushan7@gmail.com',
'PAYPAL_MODE'      => 'sandbox',   // change to 'live' when you are ready
'PAYPAL_CLIENT_ID' => '...',
'PAYPAL_SECRET'    => '...',
'PAYPAL_WEBHOOK_ID'=> '',          // optional
'SHOP_MAIL_FROM'   => 'Shehanly <no-reply@shehanly.com>',
'CRON_KEY'         => 'a-long-random-string',
```

Defaults you can change: `SHOP_COMMISSION` (20), `SHOP_CURRENCY` (USD, because PayPal does not accept AED),
`SHOP_PAYOUT_HOLD_DAYS` (14), `SHOP_PAYOUT_MIN` (10).

For `SHOP_MAIL_FROM`, create the mailbox `no-reply@shehanly.com` in hPanel → Emails so mail is not marked as spam.

## 4. Create your admin account
Go to `/account/register` and sign up with exactly the `ADMIN_EMAIL` address. Confirm the email link.
That account can open `/admin`.

## 5. Daily payouts (cron)
hPanel → Advanced → Cron Jobs → every day:

    php /home/USER/domains/shehanly.com/public_html/commerce/cron.php

(or, if only URL cron is possible: `https://shehanly.com/commerce/cron.php?key=YOUR_CRON_KEY`).

## 6. Test with sandbox, then go live
1. Add one of your own products from `/admin` → "+ Add product".
2. Buy it with a PayPal **sandbox** buyer account (developer.paypal.com → Sandbox accounts).
3. Check the download works and the order appears in `/admin`.
4. Switch `PAYPAL_MODE` to `live` and put in the live Client ID and Secret.

## How the marketplace works
- Anyone can create an account. Email must be confirmed before buying or selling.
- Sellers apply at `/sell`. You approve or reject them in `/admin`. They get an email either way.
- Every new product, and every edit of a live product, waits for your approval.
- On each seller sale, 20% is yours and 80% is recorded for the seller. After 14 days (refund window),
  the cron job sends sellers their balance to their PayPal email with PayPal Payouts.
- Your own products (added from `/admin` with no seller account) are 100% yours and go live immediately.
- Refunds: refund in PayPal, then press "Mark refunded" in `/admin` (or let the webhook do it). Downloads are blocked
  and the seller share is not paid if the payout has not happened yet.
- Files are stored in `storage/shop/` (blocked from the web) and only sent to buyers who paid.

## Before you go live
- Update the shop copy if you are VAT registered: prices are charged as shown, with no VAT added.
- Upload limit is 20 MB per file (Hostinger PHP limit set in `.htaccess`).
