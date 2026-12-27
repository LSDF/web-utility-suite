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
    // 19 Dec 2026: the auto-builder wrote two guides on the same topic.
    'restaurant-caption-writing-guide'   => 'restaurant-caption-generator-guide',
    // 27 Dec 2026: the auto-builder's "generator" only showed a number; the real inbox is /temp-mail.
    'temp-mail-generator'                => 'temp-mail',
];
