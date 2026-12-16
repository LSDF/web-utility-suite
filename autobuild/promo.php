<?php
/**
 * autobuild/promo.php?key=CRON_KEY - the daily post pack: a ready-made image
 * and caption for every tool the site built, to post on social media in a
 * minute. Private (needs the key) and never indexed.
 */

declare(strict_types=1);
require_once dirname(__DIR__) . '/config/bootstrap.php';

$key = (string) env('CRON_KEY', '');
if ($key === '' || !hash_equals($key, (string) ($_GET['key'] ?? ''))) {
    http_response_code(404);
    exit;
}
header('X-Robots-Tag: noindex, nofollow');
header('Cache-Control: private, no-store');
$file = WUS_ROOT . '/storage/autobuild/promo.json';
$pack = is_file($file) ? (json_decode((string) file_get_contents($file), true) ?: []) : [];
$e = static fn ($s) => htmlspecialchars((string) $s, ENT_QUOTES, 'UTF-8');
?><!DOCTYPE html>
<html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><meta name="robots" content="noindex">
<title>Shehanly post pack</title>
<style>
body{margin:0;background:#0b1220;color:#e2e8f0;font:15px/1.5 system-ui,-apple-system,Segoe UI,Roboto,Arial,sans-serif}
main{max-width:760px;margin:0 auto;padding:24px 16px}h1{font-size:24px}
.post{background:#111a2e;border:1px solid #23304d;border-radius:16px;padding:16px;margin:18px 0}
.post img{width:100%;border-radius:10px;display:block}textarea{width:100%;min-height:170px;margin-top:10px;border-radius:10px;border:1px solid #334155;background:#0b1220;color:inherit;padding:10px;font:inherit}
.row{display:flex;gap:8px;flex-wrap:wrap;margin-top:8px}a.btn,button{background:#2c56c9;color:#fff;border:0;border-radius:10px;padding:9px 14px;font:inherit;font-weight:600;cursor:pointer;text-decoration:none}
.muted{color:#94a3b8;font-size:13px}.ok{color:#4ade80}
</style></head><body><main>
<h1>Your daily post pack</h1>
<p class="muted">Every new tool the site builds gets a ready-made image and caption here. Copy the caption, download the image, post it. Items marked "posted" were already shared automatically.</p>
<?php if (!$pack): ?><p>Nothing yet. The next build will add posts here.</p><?php endif; ?>
<?php foreach ($pack as $i => $p): ?>
<section class="post">
  <p class="muted"><?= $e($p['date']) ?> · <?= $e($p['kind']) ?> · <a style="color:#8bb0ff" href="<?= $e($p['url']) ?>" target="_blank" rel="noopener"><?= $e($p['url']) ?></a>
  <?php if (!empty($p['posted'])): ?> · <span class="ok">posted to <?= $e(implode(' + ', $p['posted'])) ?></span><?php endif; ?></p>
  <?php if (!empty($p['image'])): ?><img src="<?= $e($p['image']) ?>" alt=""><?php endif; ?>
  <textarea id="c<?= $i ?>" readonly><?= $e($p['caption']) ?></textarea>
  <div class="row">
    <button type="button" onclick="navigator.clipboard.writeText(document.getElementById('c<?= $i ?>').value);this.textContent='Copied'">Copy caption</button>
    <?php if (!empty($p['image'])): ?><a class="btn" href="<?= $e($p['image']) ?>" download>Download image</a><?php endif; ?>
  </div>
</section>
<?php endforeach; ?>
</main></body></html>
