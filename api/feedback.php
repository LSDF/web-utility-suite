<?php
/**
 * api/feedback.php - "Did this tool work for you?" votes and comments
 * ---------------------------------------------------------------------------
 * POST { "tool": "pdf-to-word", "rating": "up"|"down", "reason": "...", "comment": "..." }
 *   Appends one JSON line to storage/feedback.jsonl (no IP address, no cookies).
 *
 * GET /api/feedback.php?key=FEEDBACK_KEY
 *   A private summary page for the site owner: votes per tool and the latest
 *   comments. Set FEEDBACK_KEY in config/secrets.php (any long random string).
 *   Without a key the page does not exist (404).
 */

declare(strict_types=1);
require __DIR__ . '/../config/bootstrap.php';

const FEEDBACK_FILE = WUS_ROOT . '/storage/feedback.jsonl';
const MAX_FILE_BYTES = 5 * 1024 * 1024;

if (($_SERVER['REQUEST_METHOD'] ?? 'GET') === 'GET') {
    $key = (string) env('FEEDBACK_KEY', '');
    if ($key === '' || !hash_equals($key, (string) ($_GET['key'] ?? ''))) {
        http_response_code(404);
        exit;
    }
    report();
    exit;
}

require_method('POST');
rate_limit('feedback', 10);
$body = json_body(4000);

$tool = strtolower(preg_replace('/[^a-z0-9-]/i', '', (string) ($body['tool'] ?? '')));
$rating = ($body['rating'] ?? '') === 'up' ? 'up' : (($body['rating'] ?? '') === 'down' ? 'down' : '');
if ($tool === '' || strlen($tool) > 60 || $rating === '') {
    fail('Missing tool or rating.', 422);
}
$reason = mb_substr(trim(preg_replace('/\s+/', ' ', (string) ($body['reason'] ?? ''))), 0, 60);
$comment = mb_substr(trim((string) ($body['comment'] ?? '')), 0, 600);

$dir = dirname(FEEDBACK_FILE);
if (!is_dir($dir)) { @mkdir($dir, 0755, true); }
if (is_file(FEEDBACK_FILE) && filesize(FEEDBACK_FILE) > MAX_FILE_BYTES) {
    @rename(FEEDBACK_FILE, FEEDBACK_FILE . '.' . gmdate('Ymd-His'));
}
$line = json_encode([
    't' => gmdate('c'),
    'tool' => $tool,
    'rating' => $rating,
    'reason' => $reason,
    'comment' => $comment,
    'ua' => mb_substr((string) ($_SERVER['HTTP_USER_AGENT'] ?? ''), 0, 160),
], JSON_UNESCAPED_SLASHES | JSON_UNESCAPED_UNICODE);
if (@file_put_contents(FEEDBACK_FILE, $line . "\n", FILE_APPEND | LOCK_EX) === false) {
    fail('Could not save feedback right now.', 500);
}
ok(['saved' => true]);

/* ------------------------------------------------------------- report */

function report(): void
{
    $rows = [];
    if (is_file(FEEDBACK_FILE)) {
        foreach (file(FEEDBACK_FILE, FILE_IGNORE_NEW_LINES | FILE_SKIP_EMPTY_LINES) ?: [] as $l) {
            $r = json_decode($l, true);
            if (is_array($r)) { $rows[] = $r; }
        }
    }
    $by = [];
    foreach ($rows as $r) {
        $t = $r['tool'];
        $by[$t] = $by[$t] ?? ['up' => 0, 'down' => 0, 'reasons' => []];
        $by[$t][$r['rating']]++;
        if ($r['rating'] === 'down' && $r['reason'] !== '') { $by[$t]['reasons'][$r['reason']] = ($by[$t]['reasons'][$r['reason']] ?? 0) + 1; }
    }
    uasort($by, static fn ($a, $b) => ($b['down'] <=> $a['down']) ?: ($b['up'] <=> $a['up']));
    $h = static fn ($s) => htmlspecialchars((string) $s, ENT_QUOTES, 'UTF-8');
    header('Content-Type: text/html; charset=utf-8');
    header('X-Robots-Tag: noindex, nofollow');
    header('Cache-Control: no-store');
    echo '<!DOCTYPE html><meta charset="utf-8"><meta name="robots" content="noindex"><title>Tool feedback</title>',
        '<style>body{font:14px system-ui,sans-serif;margin:24px;color:#111}table{border-collapse:collapse;margin:12px 0}td,th{border:1px solid #ddd;padding:6px 10px;text-align:left;vertical-align:top}th{background:#f5f5f5}.bad{color:#b91c1c;font-weight:600}.good{color:#15803d;font-weight:600}</style>',
        '<h1>Tool feedback</h1><p>', count($rows), ' responses. Tools with the most problems first.</p>',
        '<table><tr><th>Tool</th><th>Worked</th><th>Did not work</th><th>Satisfaction</th><th>Reasons given</th></tr>';
    foreach ($by as $tool => $s) {
        $total = $s['up'] + $s['down'];
        arsort($s['reasons']);
        $reasons = implode(', ', array_map(static fn ($k, $v) => $h($k) . ' (' . $v . ')', array_keys($s['reasons']), $s['reasons']));
        echo '<tr><td><a href="/', $h($tool), '">', $h($tool), '</a></td><td class="good">', $s['up'], '</td><td class="bad">', $s['down'], '</td><td>',
            $total ? round($s['up'] / $total * 100) . '%' : '-', '</td><td>', $reasons, '</td></tr>';
    }
    echo '</table><h2>Latest comments</h2><table><tr><th>When (UTC)</th><th>Tool</th><th>Vote</th><th>Reason</th><th>Comment</th></tr>';
    $shown = 0;
    foreach (array_reverse($rows) as $r) {
        if ($r['comment'] === '' && $r['reason'] === '') { continue; }
        if (++$shown > 200) { break; }
        echo '<tr><td>', $h(substr($r['t'], 0, 16)), '</td><td>', $h($r['tool']), '</td><td class="', $r['rating'] === 'up' ? 'good' : 'bad', '">', $r['rating'] === 'up' ? 'Worked' : 'Did not work',
            '</td><td>', $h($r['reason']), '</td><td>', nl2br($h($r['comment'])), '</td></tr>';
    }
    echo '</table>';
}
