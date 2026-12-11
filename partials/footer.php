<?php
/**
 * partials/footer.php - static internal links help crawl depth stay at 1.
 * Expects: $groups, $siteName
 */
?>
<footer class="mt-12 border-t border-slate-200 bg-white px-4 py-10 sm:px-6 lg:px-8 dark:border-slate-800 dark:bg-slate-900">
  <div class="mx-auto grid max-w-5xl gap-8 sm:grid-cols-2 lg:grid-cols-4">
    <?php foreach ($groups as $category => $items): ?>
      <div>
        <p class="text-sm font-semibold text-slate-900 dark:text-white"><?= e($category) ?></p>
        <ul class="mt-2 space-y-1 text-sm text-slate-600 dark:text-slate-400">
          <?php foreach ($items as $item): ?>
            <li><a href="/<?= e($item['slug']) ?>" data-spa class="hover:text-brand-600"><?= e($item['nav']) ?></a></li>
          <?php endforeach; ?>
        </ul>
      </div>
    <?php endforeach; ?>
  </div>
  <div class="mx-auto mt-8 flex max-w-5xl flex-wrap gap-x-5 gap-y-2 border-t border-slate-200 pt-6 text-sm text-slate-600 dark:border-slate-800 dark:text-slate-400">
    <a href="/about" class="hover:text-brand-600">About</a>
    <a href="/contact" class="hover:text-brand-600">Contact</a>
    <a href="/privacy-policy" class="hover:text-brand-600">Privacy Policy</a>
    <a href="/terms" class="hover:text-brand-600">Terms of Service</a>
    <a href="/disclaimer" class="hover:text-brand-600">Disclaimer</a>
    <a href="/blog" class="hover:text-brand-600">Blog</a>
    <a href="#" data-consent-settings class="hover:text-brand-600">Privacy and cookie settings</a>
  </div>
  <p class="mx-auto mt-4 max-w-5xl text-xs text-slate-500 dark:text-slate-500">
    &copy; <?= date('Y') ?> <?= e($siteName) ?>. Free tools supported by advertising. Client side tools never upload your data; server side tools proxy through PHP so no API key is ever exposed to the browser.
  </p>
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
