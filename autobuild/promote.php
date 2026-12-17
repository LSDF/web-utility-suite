<?php
/**
 * autobuild/promote.php - the site promotes what it builds.
 * ---------------------------------------------------------------------------
 * For every new tool or guide the auto-builder publishes:
 *   1. a share image (1200x630) is drawn for link previews and social posts
 *      -> assets/img/og/<slug>.png and .jpg
 *   2. a ready-to-post caption with hashtags is saved to the post pack
 *      (storage/autobuild/promo.json, shown at /autobuild/promo.php?key=CRON_KEY)
 *   3. if connected, it is posted to the Facebook Page and Instagram account
 *      Settings: META_PAGE_ID, META_PAGE_TOKEN (Page access token),
 *                IG_USER_ID (Instagram Business/Creator account id),
 *                META_GRAPH_VERSION (default v23.0), PROMOTE_AUTOPOST (true/false)
 */

declare(strict_types=1);

const PROMO_FONT_BOLD = WUS_ROOT . '/assets/vendor/pdfjs/standard_fonts/LiberationSans-Bold.ttf';
const PROMO_FONT = WUS_ROOT . '/assets/vendor/pdfjs/standard_fonts/LiberationSans-Regular.ttf';

/** Word-wraps text to a pixel width for imagettftext. */
function promo_wrap(string $text, string $font, float $size, int $width, int $maxLines): array
{
    $lines = [];
    $line = '';
    foreach (preg_split('/\s+/', trim($text)) as $word) {
        $try = $line === '' ? $word : $line . ' ' . $word;
        $box = imagettfbbox($size, 0, $font, $try);
        if ($box[2] - $box[0] > $width && $line !== '') {
            $lines[] = $line;
            $line = $word;
        } else {
            $line = $try;
        }
    }
    if ($line !== '') {
        $lines[] = $line;
    }
    if (count($lines) > $maxLines) {
        $lines = array_slice($lines, 0, $maxLines);
        $lines[$maxLines - 1] = rtrim($lines[$maxLines - 1], ' .,:;') . '…';
    }
    return $lines;
}

/** Draws the share image. Returns the public JPG URL, or '' if GD is missing. */
function promo_image(string $slug, string $title, string $kicker, string $line2, string $footer = ''): string
{
    if (!function_exists('imagettftext') || !is_file(PROMO_FONT_BOLD)) {
        return '';
    }
    $w = 1200;
    $h = 630;
    $im = imagecreatetruecolor($w, $h);
    $top = [11, 18, 32];
    $bottom = [37, 69, 163];
    for ($y = 0; $y < $h; $y++) {
        $t = $y / $h;
        $c = imagecolorallocate($im, (int) ($top[0] + ($bottom[0] - $top[0]) * $t), (int) ($top[1] + ($bottom[1] - $top[1]) * $t), (int) ($top[2] + ($bottom[2] - $top[2]) * $t));
        imageline($im, 0, $y, $w, $y, $c);
    }
    $white = imagecolorallocate($im, 255, 255, 255);
    $soft = imagecolorallocate($im, 184, 208, 255);
    $badge = imagecolorallocate($im, 92, 140, 245);
    imagefilledrectangle($im, 70, 70, 140, 140, $badge);
    imagettftext($im, 30, 0, 82, 120, $white, PROMO_FONT_BOLD, 'SH');
    imagettftext($im, 30, 0, 160, 118, $white, PROMO_FONT_BOLD, 'Shehanly');
    imagettftext($im, 24, 0, 70, 215, $soft, PROMO_FONT_BOLD, mb_strtoupper($kicker));
    $y = 300;
    foreach (promo_wrap($title, PROMO_FONT_BOLD, 54, 1060, 3) as $l) {
        imagettftext($im, 54, 0, 70, $y, $white, PROMO_FONT_BOLD, $l);
        $y += 74;
    }
    foreach (promo_wrap($line2, PROMO_FONT, 26, 1060, 2) as $l) {
        imagettftext($im, 26, 0, 70, $y + 10, $soft, PROMO_FONT, $l);
        $y += 40;
    }
    imagettftext($im, 26, 0, 70, 585, $white, PROMO_FONT_BOLD, $footer !== '' ? $footer : 'Free at shehanly.com/' . $slug);
    $dir = WUS_ROOT . '/assets/img/og';
    if (!is_dir($dir)) {
        @mkdir($dir, 0755, true);
    }
    imagepng($im, "$dir/$slug.png", 6);
    imagejpeg($im, "$dir/$slug.jpg", 88);
    imagedestroy($im);
    return rtrim((string) env('SITE_URL', 'https://shehanly.com'), '/') . '/assets/img/og/' . $slug . '.jpg';
}

function promo_hashtags(string $keywords, string $category): string
{
    $tags = [];
    foreach (array_slice(array_filter(array_map('trim', explode(',', $keywords))), 0, 6) as $k) {
        $t = preg_replace('/[^a-z0-9]/i', '', ucwords(strtolower($k)));
        if ($t !== '' && strlen($t) <= 30) {
            $tags[] = '#' . $t;
        }
    }
    $tags[] = '#' . preg_replace('/[^a-z0-9]/i', '', ucwords(strtolower($category)));
    $tags = array_merge($tags, ['#FreeTools', '#Shehanly', '#Dubai', '#UAE']);
    return implode(' ', array_unique($tags));
}

/**
 * Builds and stores the promotion for one published item, then auto-posts.
 * $item: ['slug','kind' => 'tool'|'guide','title','h1','intro','keywords','category','nav']
 */
function promo_item(array $item, string $guideSlug = ''): void
{
    $site = rtrim((string) env('SITE_URL', 'https://shehanly.com'), '/');
    $url = $site . '/' . $item['slug'];
    $isTool = $item['kind'] === 'tool';
    $img = promo_image($item['slug'], $item['h1'], $isTool ? 'New free tool' : 'New guide', $isTool ? 'No sign-up. Runs in your browser.' : 'Practical, step by step.');
    $hook = $isTool ? "New free tool on Shehanly: {$item['nav']} 🚀" : "New guide: {$item['h1']} 📘";
    $caption = $hook . "\n\n" . $item['intro'] . "\n\n"
        . ($isTool ? 'Try it free, no sign-up: ' : 'Read it here: ') . $url
        . ($guideSlug !== '' ? "\nGuide: {$site}/{$guideSlug}" : '')
        . "\n\n" . promo_hashtags((string) ($item['keywords'] ?? ''), (string) ($item['category'] ?? 'Guides'));

    $packFile = WUS_ROOT . '/storage/autobuild/promo.json';
    $pack = is_file($packFile) ? (json_decode((string) file_get_contents($packFile), true) ?: []) : [];
    $entry = ['date' => date('Y-m-d'), 'slug' => $item['slug'], 'kind' => $item['kind'], 'title' => $item['h1'], 'url' => $url, 'image' => $img, 'caption' => $caption, 'posted' => []];
    $entry['posted'] = promo_autopost($caption, $img, $url);
    array_unshift($pack, $entry);
    file_put_contents($packFile, json_encode(array_slice($pack, 0, 60), JSON_PRETTY_PRINT | JSON_UNESCAPED_SLASHES | JSON_UNESCAPED_UNICODE), LOCK_EX);
}

/** Posts to the Facebook Page and Instagram if connected. Returns what was posted. */
function promo_autopost(string $caption, string $img, string $url): array
{
    $on = env('PROMOTE_AUTOPOST', true);
    if (!($on === true || $on === 'true' || $on === '1' || $on === 1)) {
        return [];
    }
    $token = (string) env('META_PAGE_TOKEN', '');
    if ($token === '') {
        return [];
    }
    $v = (string) (env('META_GRAPH_VERSION', '') ?: 'v23.0');
    $graph = 'https://graph.facebook.com/' . $v;
    $done = [];
    $page = (string) env('META_PAGE_ID', '');
    auto_progress('Posting to Facebook' . (env('IG_USER_ID', '') ? ' and Instagram' : '') . '...');
    if ($page !== '') {
        $res = $img !== ''
            ? http_request('POST', "$graph/$page/photos", ['body' => http_build_query(['url' => $img, 'caption' => $caption, 'access_token' => $token]), 'timeout' => 60])
            : http_request('POST', "$graph/$page/feed", ['body' => http_build_query(['message' => $caption, 'link' => $url, 'access_token' => $token]), 'timeout' => 60]);
        $ok = $res['status'] >= 200 && $res['status'] < 300;
        auto_log('Facebook post: HTTP ' . $res['status'] . ($ok ? '' : ' ' . substr((string) $res['body'], 0, 200)));
        if ($ok) {
            $done[] = 'facebook';
        }
    }
    $ig = (string) env('IG_USER_ID', '');
    if ($ig !== '' && $img !== '') {
        $res = http_request('POST', "$graph/$ig/media", ['body' => http_build_query(['image_url' => $img, 'caption' => mb_substr($caption, 0, 2200), 'access_token' => $token]), 'timeout' => 60]);
        $id = (string) (json_decode((string) $res['body'], true)['id'] ?? '');
        if ($id !== '') {
            sleep(5); // let Instagram fetch the image
            $pub = http_request('POST', "$graph/$ig/media_publish", ['body' => http_build_query(['creation_id' => $id, 'access_token' => $token]), 'timeout' => 60]);
            $ok = $pub['status'] >= 200 && $pub['status'] < 300;
            auto_log('Instagram post: HTTP ' . $pub['status'] . ($ok ? '' : ' ' . substr((string) $pub['body'], 0, 200)));
            if ($ok) {
                $done[] = 'instagram';
            }
        } else {
            auto_log('Instagram media failed: HTTP ' . $res['status'] . ' ' . substr((string) $res['body'], 0, 200));
        }
    }
    return $done;
}
