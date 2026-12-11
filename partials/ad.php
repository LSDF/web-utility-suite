<?php
/**
 * partials/ad.php - one labelled, responsive AdSense unit.
 * ---------------------------------------------------------------------------
 * Usage:  <?php wus_ad('top'); ?>
 *
 * Positions: top (below the page intro), after_tool, in_article, bottom.
 * Each one reads its slot ID from config/secrets.php or env:
 *   ADSENSE_SLOT_TOP, ADSENSE_SLOT_AFTER_TOOL, ADSENSE_SLOT_IN_ARTICLE,
 *   ADSENSE_SLOT_BOTTOM
 * Create the units in AdSense > Ads > By ad unit > Display ads, copy the
 * data-ad-slot number into the matching key.
 *
 * If a slot is empty nothing is printed and Auto ads (turned on in the
 * AdSense dashboard) decides placement instead, so the site works either way.
 *
 * Placement rules kept here on purpose (AdSense policy):
 *   - never inside the tool UI, never next to a button that could be misclicked
 *   - always labelled "Advertisement"
 *   - max 4 manual units per page
 */

if (!function_exists('wus_ad')) {
    function wus_ad(string $position): void
    {
        $client = (string) env('ADSENSE_CLIENT', 'ca-pub-8874510977651498');
        $slot   = (string) env('ADSENSE_SLOT_' . strtoupper($position), '');
        if ($client === '' || !preg_match('/^\d{6,12}$/', $slot)) {
            return;
        }
        $format = $position === 'in_article'
            ? 'data-ad-layout="in-article" data-ad-format="fluid" style="display:block;text-align:center"'
            : 'data-ad-format="auto" data-full-width-responsive="true" style="display:block"';
        ?>
<aside class="ad-slot ad-slot-<?= e($position) ?>" aria-label="Advertisement">
  <p class="ad-label">Advertisement</p>
  <ins class="adsbygoogle" <?= $format ?>
       data-ad-client="<?= e($client) ?>"
       data-ad-slot="<?= e($slot) ?>"></ins>
  <script>(adsbygoogle = window.adsbygoogle || []).push({});</script>
</aside>
        <?php
    }
}
