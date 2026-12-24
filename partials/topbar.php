<?php
/**
 * partials/topbar.php - site header used on every page.
 * ---------------------------------------------------------------------------
 *   - logo, the "All tools" mega menu, quick links to the busiest category
 *     hubs, Blog, search and the theme toggle
 *   - the mega menu is server rendered (real <a href> links to every tool
 *     and every category hub), so crawlers and AdSense reviewers can reach
 *     the whole site from any page; on phones the same panel is the menu
 *   - search uses window.__TOOLS__ (see partials/scripts.php)
 *
 * Expects: $toolGroups (category => tools, ordered), $route, $siteName
 */
$cats = wus_categories();
$quick = ['File Converters', 'Image Tools', 'Document Converters', 'Mac Tools'];
?>
<?= site_banner_html() ?>
<header class="site-header" data-site-header>
  <div class="mx-auto flex h-16 max-w-7xl items-center gap-2 px-4 sm:px-6 lg:px-8">

    <a href="/" class="mr-2 flex flex-none items-center gap-2 font-bold text-slate-900 dark:text-white" aria-label="<?= e($siteName) ?> home">
      <span class="logo-mark" aria-hidden="true">SH</span>
      <span class="logo-word"><?= e($siteName) ?></span>
    </a>

    <nav aria-label="Main" class="topnav hidden items-center gap-1 lg:flex">
      <button type="button" class="topnav-link" data-mega-toggle aria-expanded="false" aria-controls="mega">
        All tools <span class="nav-count"><?= number_format(array_sum(array_map('count', $toolGroups))) ?></span>
        <svg class="h-4 w-4 transition-transform" data-mega-caret viewBox="0 0 20 20" fill="currentColor" aria-hidden="true"><path d="M5.3 7.3a1 1 0 011.4 0L10 10.6l3.3-3.3a1 1 0 111.4 1.4l-4 4a1 1 0 01-1.4 0l-4-4a1 1 0 010-1.4z"/></svg>
      </button>
      <a class="topnav-link" href="/blog">Blog</a>
<?php if (in_array(env('SHOP_ENABLED', false), [true, 1, '1', 'true'], true)): ?><a class="topnav-link" href="/shop">Shop</a><?php endif; ?>
      <?php foreach (site_settings()['nav_links'] as $nl): ?>
      <a class="topnav-link" href="<?= e($nl['url']) ?>"><?= e($nl['label']) ?></a>
      <?php endforeach; ?>
      <?php foreach ($quick as $q): if (empty($cats[$q])) continue; ?>
      <a class="topnav-link" href="/<?= e($cats[$q]['slug']) ?>"><?= e($cats[$q]['nav']) ?></a>
      <?php endforeach; ?>
    </nav>

    <div class="ml-auto flex items-center gap-1">
      <div class="site-search hidden md:block" data-search>
        <label for="site-search" class="sr-only">Search tools</label>
        <?= wus_icon('search', 'pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400') ?>
        <input id="site-search" type="search" autocomplete="off" placeholder="Search tools..." class="site-search-input" data-search-input>
        <kbd class="site-search-kbd" aria-hidden="true">/</kbd>
        <div class="search-results hidden" data-search-results role="listbox"></div>
      </div>

      <button type="button" class="icon-btn md:hidden" data-search-open aria-label="Search tools">
        <?= wus_icon('search', 'h-5 w-5') ?>
      </button>

      <div class="mytools" data-mytools>
        <button type="button" class="mytools-btn" data-mytools-toggle aria-expanded="false" aria-controls="mytools-panel"><?= wus_icon('pin', 'h-5 w-5') ?><span>My tools</span></button>
        <div class="mytools-panel hidden" id="mytools-panel" data-mytools-panel></div>
      </div>

      <button type="button" data-theme-toggle class="icon-btn" aria-label="Toggle dark mode">
        <svg class="h-5 w-5 dark:hidden" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M21 12.8A9 9 0 1111.2 3a7 7 0 009.8 9.8z"/></svg>
        <svg class="hidden h-5 w-5 dark:block" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4"/></svg>
      </button>

      <button type="button" class="icon-btn lg:hidden" data-mega-toggle aria-expanded="false" aria-controls="mega" aria-label="Open menu">
        <svg class="h-6 w-6" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><path d="M4 6h16M4 12h16M4 18h16"/></svg>
      </button>
    </div>
  </div>

  <!-- Mega menu: every category hub and every tool, rendered on the server -->
  <div id="mega" class="mega hidden" data-mega>
    <div class="mx-auto max-w-7xl px-4 py-6 sm:px-6 lg:px-8">
      <div class="site-search mb-5 md:hidden" data-search>
        <label for="site-search-m" class="sr-only">Search tools</label>
        <?= wus_icon('search', 'pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400') ?>
        <input id="site-search-m" type="search" autocomplete="off" placeholder="Search tools..." class="site-search-input" data-search-input>
        <div class="search-results hidden" data-search-results role="listbox"></div>
      </div>
      <div class="grid gap-x-6 gap-y-6 sm:grid-cols-2 lg:grid-cols-6">
        <?php foreach ($toolGroups as $category => $items): $c = $cats[$category] ?? null; $hasActive = in_array($route['slug'] ?? null, array_column($items, 'slug'), true); ?>
        <details class="mega-cat" open<?= $hasActive ? ' data-active' : '' ?>>
          <summary class="mega-head">
            <span class="tool-icon tool-icon-sm tool-icon-<?= e($c['icon'] ?? 'spark') ?>"><?= wus_icon($c['icon'] ?? 'spark', 'h-4 w-4') ?></span>
            <span class="flex-1"><?= e($c['nav'] ?? $category) ?></span>
            <span class="mega-count"><?= count($items) ?></span>
            <svg class="mega-chevron h-4 w-4" viewBox="0 0 20 20" fill="currentColor" aria-hidden="true"><path d="M5.3 7.3a1 1 0 011.4 0L10 10.6l3.3-3.3a1 1 0 111.4 1.4l-4 4a1 1 0 01-1.4 0l-4-4a1 1 0 010-1.4z"/></svg>
          </summary>
          <ul class="mt-2 space-y-0.5">
            <?php foreach (wus_top_tools($items, 6, $route['slug'] ?? null) as $item): $active = ($item['slug'] === ($route['slug'] ?? null)); ?>
            <li><a href="/<?= e($item['slug']) ?>" class="mega-link<?= $active ? ' is-active' : '' ?>"<?= $active ? ' aria-current="page"' : '' ?>><?= e($item['nav']) ?></a></li>
            <?php endforeach; ?>
            <li><a href="<?= e(wus_category_url($category)) ?>" class="mega-link mega-all">All <?= count($items) ?> <?= e($c['nav'] ?? $category) ?> &rarr;</a></li>
          </ul>
        </details>
        <?php endforeach; ?>
      </div>
      <div class="mt-6 flex flex-wrap gap-x-5 gap-y-2 border-t border-slate-200 pt-4 text-sm dark:border-slate-800">
        <a class="mega-link" href="/blog">Blog</a>
<?php if (in_array(env('SHOP_ENABLED', false), [true, 1, '1', 'true'], true)): ?><a class="mega-link" href="/shop">Shop</a><?php endif; ?>
<?php foreach (site_settings()['nav_links'] as $nl): ?><a class="mega-link" href="<?= e($nl['url']) ?>"><?= e($nl['label']) ?></a><?php endforeach; ?>
        <a class="mega-link" href="/education-guides">Education guides</a>
        <a class="mega-link" href="/about">About</a>
        <a class="mega-link" href="/contact">Contact</a>
      </div>
    </div>
  </div>
</header>
<div class="mega-backdrop hidden" data-mega-backdrop></div>
