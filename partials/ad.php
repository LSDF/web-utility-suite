<?php
/**
 * partials/ad.php - one labelled, responsive AdSense unit.
 * ---------------------------------------------------------------------------
 * Usage:  <?php wus_ad('top'); ?>
 *
 * Positions: top (below the page intro), after_tool, in_article, bottom,
 * sidebar (sticky unit in the right rail on wide screens, tool pages only).
 * Each one reads its slot ID from config/secrets.php or env:
 *   ADSENSE_SLOT_TOP, ADSENSE_SLOT_AFTER_TOOL, ADSENSE_SLOT_IN_ARTICLE,
 *   ADSENSE_SLOT_BOTTOM, ADSENSE_SLOT_SIDEBAR
 * Create the units in AdSense > Ads > By ad unit > Display ads, copy the
 * data-ad-slot number into the matching key.
 *
 * If a slot is empty nothing is printed and Auto ads (turned on in the
 * AdSense dashboard) decides placement instead, so the site works either way.
 *
 * Placement rules kept here on purpose (AdSense policy):
 *   - never inside the tool UI, never next to a button that could be misclicked
 *   - always labelled "Advertisement"
 *   - at most 4 manual units on any page (tool pages: after_tool,
 *     in_article, bottom, sidebar; top is only used on home and blog)
 */

if (!function_exists('wus_ad')) {
    function wus_ad(string $position): void
    {
        $client = (string) env('ADSENSE_CLIENT', 'ca-pub-8874510977651498');
        // Public slot IDs (they appear in the page HTML anyway); secrets.php can override.
        $defaults = ['sidebar' => '4982714308'];
        $slot   = (string) env('ADSENSE_SLOT_' . strtoupper($position), $defaults[$position] ?? '');
        if ($client === '' || !preg_match('/^\d{6,12}$/', $slot)) {
            return;
        }
        if ($position === 'in_article') {
            $format = 'data-ad-layout="in-article" data-ad-format="fluid" style="display:block;text-align:center"';
        } elseif ($position === 'sidebar') {
            $format = 'style="display:inline-block;width:300px;height:600px"';
        } else {
            $format = 'data-ad-format="auto" data-full-width-responsive="true" style="display:block"';
        }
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
