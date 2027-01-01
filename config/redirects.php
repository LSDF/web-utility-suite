<?php
/**
 * config/redirects.php
 * Old blog posts that were merged into stronger guides on 16 Dec 2026.
 * Each old URL answers with a 301 to the guide that now covers it, and the
 * old entry is dropped from routes, the blog index and the sitemap.
 */
return [
    'browser-only-tools-guide'           => 'private-online-tools-guide',
    'client-file-workflow-guide'         => 'private-online-tools-guide',
    'paste-audit-guide'                  => 'private-online-tools-guide',
    'prove-client-side-tool-guide'       => 'private-online-tools-guide',
    'clipboard-hygiene-guide'            => 'private-online-tools-guide',
    'shared-laptop-hygiene-guide'        => 'private-online-tools-guide',
    'redact-before-convert-guide'        => 'private-online-tools-guide',
    'jwt-token-hygiene-guide'            => 'jwt-decoder-guide',
    'explain-code-without-leaking-guide' => 'code-explainer-guide',
    'base64-is-not-encryption-guide'     => 'base64-guide',
    'verify-download-hash-guide'         => 'hash-generator-guide',
    'wifi-qr-code-guide'                 => 'qr-code-guide',

    // 19 Dec 2026: near-duplicate pages the auto-builder made (Search Console
    // "Duplicate, Google chose different canonical than user").
    'restaurant-caption-writing-guide'   => 'restaurant-caption-generator-guide',
    'restaurant-menu-pricing-calculator' => 'food-cost-calculator',
    // 22 Dec 2026: same inputs and outputs as the Dec 21 calculator.
    'barcode-label-sheet-calculator'     => 'barcode-batch-printing-cost-calculator',
    // 25 Dec 2026: computes and checks the same check digit as the Dec 20 validator.
    'barcode-checksum-calculator'        => 'barcode-decoder-validator',
    // 31 Dec 2026: detects the format and checks the digit, like the Dec 20 validator.
    'barcode-symbology-identifier'       => 'barcode-decoder-validator',
    // 27 Dec 2026: the auto-builder's "generator" only showed a number; the real inbox is /temp-mail.
    'temp-mail-generator'                => 'temp-mail',
    'temporary-email-generator-guide'    => 'temp-mail-guide',
];
