<?php
/**
 * config/noindex.php - pages that stay on the site (menus, search, links all
 * work) but are held back from Google: they get <meta name="robots"
 * content="noindex, follow"> and are left out of /sitemap.xml.
 *
 * Why (19 Dec 2026): the 45 tools added on 16 Dec (config/tools-growth.php)
 * each have only about 100-200 words of their own text, and about 60% of each
 * page is the same as its neighbours (shared blocks, related-tool cards).
 * Search Console reported "Duplicate, Google chose different canonical than
 * user" on 17 Dec, and AdSense asks for more original content. Holding these
 * back keeps the stronger pages in front of Google and the AdSense reviewer.
 *
 * Read by wus_is_held() in config/layout.php, which already holds the 22 Dec
 * batch, the kits and auto-built pages; this file adds the 16 Dec batch. To
 * release a page, give it real how-to, examples and FAQ text (aim for 500+
 * words of its own), then add its slug to config/reviewed.php or delete its
 * line here. The owner's choice on /admin/tools always wins.
 */
return [
    'compound-interest-calculator',
    'savings-goal-calculator',
    'mortgage-calculator',
    'hourly-wage-calculator',
    'aed-usd-converter',
    'freelance-rate-calculator',
    'roi-calculator',
    'working-days-calculator',
    'profit-margin-calculator',
    'markup-calculator',
    'break-even-calculator',
    'invoice-generator',
    'email-signature-generator',
    'whatsapp-link-generator',
    'utm-builder',
    'roas-calculator',
    'cpm-calculator',
    'conversion-rate-calculator',
    'customer-lifetime-value-calculator',
    'meta-tag-generator',
    'social-character-counter',
    'instagram-fonts',
    'engagement-rate-calculator',
    'social-media-image-resizer',
    'hashtag-generator',
    'instagram-bio-generator',
    'youtube-title-generator',
    'product-description-generator',
    'email-writer',
    'ad-copy-generator',
    'blog-outline-generator',
    'paraphrasing-tool',
    'grammar-checker',
    'business-name-generator',
    'regex-tester',
    'csv-json-converter',
    'sql-formatter',
    'markdown-to-html',
    'html-entity-encoder',
    'slug-generator',
    'image-cropper',
    'rotate-flip-image',
    'add-watermark',
    'image-to-base64',
    'favicon-generator',

];
