<?php
/**
 * partials/head-common.php
 * ---------------------------------------------------------------------------
 * Everything that must be in <head> on EVERY page (tools, blog, legal pages):
 *   - Google Analytics 4
 *   - Google AdSense loader + site verification meta
 *   - the self-hosted Inter font and the compiled stylesheet
 *
 * IDs can be overridden from config/secrets.php or env vars:
 *   ADSENSE_CLIENT  ca-pub-xxxxxxxxxxxxxxxx   (must match ads.txt)
 *   GA_ID           G-XXXXXXXXXX
 *
 * Consent (GDPR / UK / Switzerland): turn on Google's certified CMP in
 * AdSense > Privacy & messaging > European regulations. It is served by the
 * same adsbygoogle.js tag below, so no extra code is needed here.
 */

$adsClient = (string) env('ADSENSE_CLIENT', 'ca-pub-8874510977651498');
$gaId      = (string) env('GA_ID', 'G-9GZ7KX95GX');
$cssVer    = @filemtime(WUS_ROOT . '/assets/css/app.css') ?: 1;
?>
<script>(function(){try{var s=localStorage.getItem('wus-theme');var d=s?s==='dark':window.matchMedia('(prefers-color-scheme: dark)').matches;document.documentElement.classList.toggle('dark',d);}catch(e){}})();</script>
<meta name="color-scheme" content="light dark">
<meta name="google-adsense-account" content="<?= e($adsClient) ?>">
<?php /* No ad code on pages without publisher content (404, login, cart, checkout, admin): AdSense policy. */ ?>
<?php if ($adsClient !== '' && empty($GLOBALS['WUS_NO_ADS'])): ?>
<script async src="https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=<?= e($adsClient) ?>" crossorigin="anonymous"></script>
<?php endif; ?>
<?php if ($gaId !== ''): ?>
<script async src="https://www.googletagmanager.com/gtag/js?id=<?= e($gaId) ?>"></script>
<script>
  window.dataLayer = window.dataLayer || [];
  function gtag(){dataLayer.push(arguments);}
  gtag('js', new Date());
  gtag('config', '<?= e($gaId) ?>');
</script>
<?php endif; ?>
<link rel="icon" href="/assets/img/favicon.svg" type="image/svg+xml">
<link rel="icon" href="/assets/img/icon-192.png" sizes="192x192" type="image/png">
<link rel="apple-touch-icon" href="/assets/img/apple-touch-icon.png">
<link rel="manifest" href="/manifest.webmanifest">
<!-- Inter is self-hosted (assets/fonts): no render-blocking request to Google Fonts -->
<link rel="preload" href="/assets/fonts/inter-latin-wght-normal.woff2" as="font" type="font/woff2" crossorigin>
<link rel="stylesheet" href="/assets/css/app.css?v=<?= (int) $cssVer ?>">
<link rel="stylesheet" href="/assets/css/styles.css?v=<?= (int) (@filemtime(WUS_ROOT . '/assets/css/styles.css') ?: 1) ?>">
<?= site_head_css() ?>
