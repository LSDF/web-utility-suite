<?php
/**
 * partials/footer.php - every category hub and tool linked from every page
 * (keeps crawl depth at 1), plus the policy pages AdSense reviewers look for.
 * Expects: $toolGroups, $siteName
 */
$cats = wus_categories();
?>
<footer class="site-footer">
  <div class="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
    <div class="grid gap-8 lg:grid-cols-[1.2fr_3fr]">
      <div>
        <a href="/" class="flex items-center gap-2 font-bold text-slate-900 dark:text-white"><span class="logo-mark" aria-hidden="true">SH</span><span class="logo-word"><?= e($siteName) ?></span></a>
        <p class="mt-3 max-w-xs text-sm leading-relaxed text-slate-600 dark:text-slate-400">Free online tools that work instantly. No sign-up, no watermark, and most tools never send your data anywhere.</p>
        <p class="mt-4 text-sm"><a href="/contact" class="font-semibold text-brand-600 hover:underline dark:text-brand-400">Suggest a tool &rarr;</a></p>
        <p class="mt-4 text-sm text-slate-600 dark:text-slate-400">Need a website or app for your business? <a href="/hire/" class="font-semibold text-brand-600 hover:underline dark:text-brand-400">See our prices &rarr;</a></p>
      </div>
      <div class="grid gap-8 sm:grid-cols-3 lg:grid-cols-5">
        <?php foreach ($toolGroups as $category => $items): ?>
        <div>
          <a href="<?= e(wus_category_url($category)) ?>" class="footer-head"><?= e($cats[$category]['nav'] ?? $category) ?></a>
          <ul class="mt-2 space-y-1.5">
            <?php foreach (wus_top_tools($items, 4) as $item): ?>
            <li><a href="/<?= e($item['slug']) ?>"><?= e($item['nav']) ?></a></li>
            <?php endforeach; ?>
            <li><a href="<?= e(wus_category_url($category)) ?>">All <?= count($items) ?> &rarr;</a></li>
          </ul>
        </div>
        <?php endforeach; ?>
        <div>
          <p class="footer-head">Company</p>
          <ul class="mt-2 space-y-1.5">
            <li><a href="/about">About</a></li>
            <li><a href="/shehan-dinushan">Shehan Dinushan</a></li>
            <li><a href="/contact">Contact</a></li>
            <li><a href="/hire/">Hire us</a></li>
            <?php foreach (site_pages() as $sp): ?><li><a href="/<?= e($sp['slug']) ?>"><?= e($sp['nav']) ?></a></li><?php endforeach; ?>
            <li><a href="/blog">Blog</a></li>
            <li><a href="/education-guides">Education guides</a></li>
            <?php $shopOn = env('SHOP_ENABLED', false); if (($shopOn === true || $shopOn === 'true' || $shopOn === '1') && (string) env('DB_NAME', '') !== ''): ?>
            <li><a href="/shop">Shop</a></li>
            <li><a href="/sell">Sell on Shehanly</a></li>
            <li><a href="/account">My account</a></li>
            <?php endif; ?>
          </ul>
        </div>
      </div>
    </div>
    <div class="mt-10 flex flex-wrap items-center gap-x-5 gap-y-2 border-t border-slate-200 pt-6 text-sm dark:border-slate-800">
      <a href="/privacy-policy">Privacy Policy</a>
      <a href="/terms">Terms of Service</a>
      <a href="/disclaimer">Disclaimer</a>
      <a href="#" data-consent-settings>Privacy and cookie settings</a>
      <?php if (site_settings()['footer_note'] !== ''): ?><span class="text-xs text-slate-500"><?= e(site_settings()['footer_note']) ?></span><?php endif; ?>
      <span class="sm:ml-auto text-xs text-slate-500">&copy; <?= date('Y') ?> <?= e($siteName) ?>. Free tools supported by advertising.</span>
    </div>
  </div>
  <script>
    document.addEventListener('click', function (ev) {
      var a = ev.target.closest && ev.target.closest('[data-consent-settings]');
      if (!a) return;
      ev.preventDefault();
      window.googlefc = window.googlefc || {};
      window.googlefc.callbackQueue = window.googlefc.callbackQueue || [];
      window.googlefc.callbackQueue.push(function () { window.googlefc.showRevocationMessage(); });
    });
  </script>
</footer>
