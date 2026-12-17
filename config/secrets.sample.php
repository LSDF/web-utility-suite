<?php
/**
 * config/secrets.sample.php
 * ---------------------------------------------------------------------------
 * Copy this file to config/secrets.php on the server and fill in real values.
 *
 *   cp config/secrets.sample.php config/secrets.php
 *
 * config/secrets.php is git-ignored and is additionally blocked by .htaccess,
 * so the keys below are NEVER reachable from the browser and never appear in
 * any JavaScript bundle.
 *
 * On Hostinger you can also set these as real environment variables in
 * hPanel > Advanced > PHP Configuration; env() checks getenv() first.
 */

return [

    // ----------------------------------------------------------------- AI
    // Any OpenAI-compatible endpoint works (OpenAI, Groq, Together, OpenRouter,
    // Mistral, a self-hosted vLLM ...). Only the base URL and model change.
    'AI_API_BASE'  => 'https://api.openai.com/v1',
    'AI_API_KEY'   => 'sk-replace-me',
    'AI_MODEL'     => 'gpt-4o-mini',

    // -------------------------------------------------- Document conversion
    // Example: CloudConvert (https://cloudconvert.com/api/v2) or ConvertAPI.
    'CONVERT_PROVIDER' => 'cloudconvert',
    'CONVERT_API_KEY'  => 'replace-me',
    'CONVERT_API_BASE' => 'https://api.cloudconvert.com/v2',

    // ------------------------------------------------------ Temporary email
    // mail.tm is free and needs no key; 1secmail is a keyless fallback.
    'TEMPMAIL_PROVIDER' => 'mail.tm',
    'TEMPMAIL_API_BASE' => 'https://api.mail.tm',

    // -------------------------------------------------------------- Feedback
    // Private summary of the "Did this tool work?" votes:
    // https://shehanly.com/api/feedback.php?key=THIS_VALUE  (leave empty to switch it off)
    'FEEDBACK_KEY' => '',

    // ------------------------------------------------------------- Hardening
    // Requests per IP per minute for every /api endpoint.
    'RATE_LIMIT_PER_MIN' => 20,
    // Only these origins may call the API (leave empty to allow same-origin only).
    'ALLOWED_ORIGINS'    => [],
    // Absolute canonical origin, used for OG tags and the sitemap.
    'SITE_URL'           => 'https://shehanly.com',
    // ------------------------------------------------------------------ Shop
    // Accounts, digital product shop and seller marketplace (commerce/).
    // Everything under /shop, /account, /sell and /admin returns 404 until
    // SHOP_ENABLED is true and the database is filled in. See SHOP-SETUP.md.
    'SHOP_ENABLED'          => false,
    'DB_HOST'               => 'localhost',
    'DB_NAME'               => '',
    'DB_USER'               => '',
    'DB_PASS'               => '',
    'ADMIN_EMAIL'           => '',            // this account becomes admin once its email is confirmed
    'PAYPAL_MODE'           => 'sandbox',     // 'sandbox' to test, 'live' for real money
    'PAYPAL_CLIENT_ID'      => '',
    'PAYPAL_SECRET'         => '',
    'PAYPAL_WEBHOOK_ID'     => '',            // optional: refunds made in PayPal are picked up automatically
    'SHOP_CURRENCY'         => 'USD',         // PayPal does not accept AED
    'SHOP_COMMISSION'       => 20,            // % Shehanly keeps from each seller sale
    'SHOP_PAYOUT_HOLD_DAYS' => 14,            // refund window before a seller is paid
    'SHOP_PAYOUT_MIN'       => 10,            // smallest payout sent
    'SHOP_MAIL_FROM'        => '',            // e.g. 'Shehanly <no-reply@shehanly.com>'
    'SMTP_HOST'             => '',            // e.g. 'smtp.hostinger.com' (send from a real mailbox)
    'SMTP_PORT'             => 465,
    'SMTP_USER'             => '',            // e.g. 'no-reply@shehanly.com'
    'SMTP_PASS'             => '',
    'CRON_KEY'              => '',            // only for a URL cron job

    // ------------------------------------------------------------- Auto-build
    // The site adds new tools and guides by itself (autobuild/). Needs AI_API_KEY.
    'AUTOBUILD_ENABLED'        => false,
    'AUTOBUILD_TOOLS_PER_RUN'  => 1,
    'AUTOBUILD_GUIDES_PER_RUN' => 1,
    'AUTOBUILD_APPS_PER_RUN'   => 1,      // tools whose code the AI writes (run in a locked sandbox)
    'AUTOBUILD_MIN_WORDS'      => 900,
    'AUTOBUILD_MODEL'          => '',     // optional: a stronger model than AI_MODEL for writing

    'ADMIN_CHAT_PIN'     => '',   // PIN for the build chat at /admin/build (admin login needed too)

    // Digital products the site makes for the shop (cron.php products / build chat)
    'PRODUCT_AUTO_PUBLISH' => false,  // false = wait for your Approve in /admin
    'PRODUCT_PRICE_MIN'    => 4,
    'PRODUCT_PRICE_MAX'    => 15,

    // ------------------------------------------------------------- Promotion
    // New pages are auto-posted to a Facebook Page and Instagram (Business/Creator).
    'PROMOTE_AUTOPOST'   => true,
    'META_PAGE_ID'       => '',
    'META_PAGE_TOKEN'    => '',   // long-lived Page access token
    'IG_USER_ID'         => '',   // Instagram account id linked to the Page
    'META_GRAPH_VERSION' => 'v23.0',
];
