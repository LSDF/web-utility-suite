<?php
/**
 * api/app.php?s=<slug> - serves a tool whose code was written by the
 * auto-builder, inside a locked sandbox:
 *   - CSP "sandbox allow-scripts allow-downloads": opaque origin, so the code
 *     can never read Shehanly cookies, storage, the shop or the admin
 *   - default-src 'none' + connect-src 'none' + form-action 'none': no network
 *     requests, no form posts, no external scripts, styles, images or fonts
 * The page is only ever shown in an <iframe sandbox> on the tool page.
 */

declare(strict_types=1);
require __DIR__ . '/../config/bootstrap.php';

$slug = (string) ($_GET['s'] ?? '');
$file = WUS_ROOT . '/storage/autobuild/apps/' . $slug . '.html';
if (!preg_match('/^[a-z0-9]+(-[a-z0-9]+){1,6}$/', $slug) || !is_file($file)) {
    http_response_code(404);
    exit;
}

header('Content-Type: text/html; charset=utf-8');
header("Content-Security-Policy: sandbox allow-scripts allow-downloads; default-src 'none'; script-src 'unsafe-inline'; style-src 'unsafe-inline'; img-src data: blob:; media-src data: blob:; font-src data:; connect-src 'none'; form-action 'none'; base-uri 'none'; frame-ancestors 'self'");
header('X-Content-Type-Options: nosniff');
header('Referrer-Policy: no-referrer');
header('Cache-Control: public, max-age=600');

$body = (string) file_get_contents($file);
?><!DOCTYPE html>
<html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">
<style>
*{box-sizing:border-box}body{margin:0;padding:4px;font:15px/1.5 Inter,system-ui,-apple-system,Segoe UI,Roboto,Arial,sans-serif;color:#1e293b;background:transparent}
body.dark{color:#e2e8f0}label{display:block;font-size:13px;font-weight:600;margin:10px 0 4px}
input,select,textarea{width:100%;padding:9px 11px;border:1px solid #cbd5e1;border-radius:10px;font:inherit;background:#fff;color:inherit}
body.dark input,body.dark select,body.dark textarea{background:#0f172a;border-color:#334155}
textarea{min-height:120px;font-family:ui-monospace,Menlo,Consolas,monospace;font-size:13px}
button{cursor:pointer;padding:9px 16px;border-radius:10px;border:1px solid #cbd5e1;background:#fff;color:inherit;font:inherit;font-weight:600;margin:6px 6px 0 0}
button.primary,.primary{background:#2c56c9;border-color:#2c56c9;color:#fff}body.dark button{background:#1e293b;border-color:#334155}
.card{border:1px solid #e2e8f0;border-radius:14px;padding:14px;margin-top:12px}body.dark .card{border-color:#334155}
.result{font-size:22px;font-weight:750;color:#2c56c9}.row{display:flex;flex-wrap:wrap;gap:10px}.row>*{flex:1 1 200px}
table{border-collapse:collapse;width:100%}td,th{border-bottom:1px solid #e2e8f0;padding:6px;text-align:left}
</style></head><body>
<?= $body ?>
<script>
(function(){
  var p = window.parent;
  function h(){ try { p.postMessage({ shehanlyApp: 'height', h: document.documentElement.scrollHeight }, '*'); } catch (e) {} }
  window.addEventListener('error', function(){ try { p.postMessage({ shehanlyApp: 'error' }, '*'); } catch (e) {} });
  window.addEventListener('message', function(e){ if (e.data && e.data.shehanlyTheme) document.body.classList.toggle('dark', e.data.shehanlyTheme === 'dark'); });
  window.addEventListener('load', function(){ h(); try { p.postMessage({ shehanlyApp: 'ready' }, '*'); } catch (e) {} });
  if (window.ResizeObserver) new ResizeObserver(h).observe(document.body); else setInterval(h, 800);
})();
</script>
</body></html>
