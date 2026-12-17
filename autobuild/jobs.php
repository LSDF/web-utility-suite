<?php
/**
 * autobuild/jobs.php - build chat jobs, run in small steps.
 * ---------------------------------------------------------------------------
 * The host cuts off web requests that run too long, and one build can need
 * several slow Gemini calls (tool, then guide). So a build is a job saved to
 * storage/autobuild/job.json and the page drives it one step per request:
 *   main (one Gemini attempt, up to 3) -> guide (up to 2) -> promo -> done
 *   product: main -> product_save -> done
 * A lock makes sure two steps never run at the same time, so a retried or
 * duplicated request can't build the same thing twice.
 */

declare(strict_types=1);

require_once __DIR__ . '/builder.php';

function job_file(): string
{
    return auto_dir('') . '/job.json';
}

function job_read(): array
{
    return json_decode((string) @file_get_contents(job_file()), true) ?: [];
}

function job_write(array $j): void
{
    $j['updated'] = time();
    $tmp = job_file() . '.' . getmypid() . '.tmp';
    file_put_contents($tmp, json_encode($j, JSON_UNESCAPED_UNICODE | JSON_UNESCAPED_SLASHES));
    rename($tmp, job_file());
}

/** Stop was pressed for the job this request is running. */
function job_stopped_now(): bool
{
    $id = $GLOBALS['JOB_ID'] ?? '';
    if ($id === '') {
        return false;
    }
    $j = job_read();
    return !empty($j['stopped']) || ($j['id'] ?? '') !== $id;
}

/** Stops the running build. Anything already published stays (and can be removed). Returns a message. */
function job_stop(): string
{
    $j = job_read();
    if (!$j || !empty($j['done'])) {
        return 'Nothing is running.';
    }
    $j['done'] = true;
    $j['stopped'] = true;
    job_write($j);
    auto_progress_resume($j['mode']);
    auto_progress('■ Stopped by you');
    auto_progress_end(false);
    $made = $j['made'] ?? [];
    return 'Stopped.' . ($made ? ' These were already live before you pressed Stop: ' . implode(', ', $made) . ' (type "remove <slug>" to take one down).' : ' Nothing from that request was published.');
}

/** A job that is not done and was touched in the last 6 minutes. */
function job_running(): ?array
{
    $j = job_read();
    return ($j && empty($j['done']) && (time() - (int) ($j['updated'] ?? 0)) < 360) ? $j : null;
}

/** Creates a job. Returns '' on success or a message for the chat. */
function job_create(string $request, string $mode, bool $withGuide): string
{
    if (job_running()) {
        return 'A build is already running. Wait for it to finish.';
    }
    $request = trim(preg_replace('/\s+/', ' ', strip_tags($request)) ?? '');
    $request = mb_substr(str_replace('"', "'", $request), 0, 600);
    if ($mode === 'guides') {
        $todo = count(auto_tools_without_guides());
        if ($todo === 0) {
            return 'Every tool already has a guide.';
        }
        auto_progress_start('guides');
        auto_progress($todo . ' tools have no guide yet. Writing up to ' . min($todo, preg_match('/(\d+)/', $request, $mm) ? max(1, min(10, (int) $mm[1])) : 5) . ' now; the daily job does the rest.', 3);
        job_write(['id' => bin2hex(random_bytes(6)), 'mode' => 'guides', 'request' => $request, 'guide' => false, 'stage' => 'main', 'tries' => 0, 'gtries' => 0,
            'want' => min($todo, preg_match('/(\d+)/', $request, $mm) ? max(1, min(10, (int) $mm[1])) : 5), 'made' => [], 'fails' => 0, 'guideSlug' => '', 'done' => false, 'started' => time()]);
        return '';
    }
    if ($mode !== 'product' && mb_strlen($request) < 4 && !preg_match('/^undo$/i', $request)) {
        return 'Tell me what to build, for example: "a gym membership cost calculator".';
    }
    if ($request !== '' && preg_match(AUTO_BANNED, $request)) {
        return 'I can\'t build that one: it touches a topic AdSense does not allow (hacking, spying, gambling, adult, weapons, drugs, downloaders, fake documents...).';
    }
    if ($mode === 'site' || $mode === 'guides') {
        // handled below
    } elseif ($mode === 'product') {
        require_once __DIR__ . '/product.php';
        if (!shop_enabled()) {
            return 'The shop is switched off, so I can\'t add products.';
        }
    } elseif ($mode !== 'tool' && $mode !== 'app') {
        $mode = preg_match('/\b(calculat|calc|cost|price|pricing|profit|margin|rate|percent|%|tax|vat|salary|loan|interest|budget|roi|fee|commission|break.?even|converter? .*(unit|currency))/i', $request) ? 'tool' : 'app';
    }
    auto_progress_start($mode);
    auto_progress('Request: "' . ($request !== '' ? $request : 'site picks from market research') . '"', 3);
    auto_progress('Type: ' . ['tool' => 'calculator (numbers + formulas)', 'app' => 'code-written tool (sandboxed HTML + JS)', 'product' => 'digital product to sell (PDF)', 'site' => 'site change (design, homepage, pages, menus)', 'guides' => 'guides for tools that have none yet'][$mode]);
    job_write(['id' => bin2hex(random_bytes(6)), 'mode' => $mode, 'request' => $request, 'guide' => $withGuide && $mode === 'tool',
        'stage' => 'main', 'tries' => 0, 'gtries' => 0, 'made' => [], 'guideSlug' => '', 'done' => false, 'started' => time()]);
    return '';
}

/**
 * Runs one step of the current job. Returns ['done' => bool, 'busy' => bool].
 * $finish(string $reply, array $links) is called once when the job ends.
 */
function job_step(callable $finish): array
{
    $lock = fopen(auto_dir('') . '/job.lock', 'c');
    if (!$lock || !flock($lock, LOCK_EX | LOCK_NB)) {
        return ['done' => false, 'busy' => true];
    }
    @set_time_limit(170);
    @ignore_user_abort(true);
    $j = job_read();
    if (!$j || !empty($j['done'])) {
        return ['done' => true, 'busy' => false];
    }
    auto_progress_resume($j['mode']);
    $GLOBALS['JOB_ID'] = (string) $j['id'];
    $stopped = static fn (): array => ['done' => true, 'busy' => false, 'stopped' => true];
    $end = static function (array $j, string $reply, array $links, bool $ok) use ($finish): array {
        $j['done'] = true;
        job_write($j);
        auto_progress_end($ok);
        $finish($reply, $links);
        return ['done' => true, 'busy' => false];
    };
    try {
        switch ($j['stage']) {
            case 'main':
                if ($j['mode'] === 'guides') {
                    $n = count($j['made']) + 1;
                    auto_progress("Guide $n of {$j['want']}", (int) (5 + 90 * (count($j['made']) / max(1, $j['want']))));
                    job_write($j);
                    try {
                        [$m, $l] = auto_guide_for_next_tool();
                        if (job_stopped_now()) {
                            return $stopped();
                        }
                        auto_progress('  ' . $m);
                        if (!$l) {
                            return $end($j, $j['made'] ? 'Wrote ' . count($j['made']) . ' guides. ' . $m : $m, $j['made'], (bool) $j['made']);
                        }
                        $j['made'] = array_merge($j['made'], $l);
                    } catch (Throwable $e) {
                        $j['fails'] = ($j['fails'] ?? 0) + 1;
                        auto_log('guide rejected: ' . $e->getMessage());
                        if ($e instanceof AiLimitException) {
                            return $end($j, ($j['made'] ? 'Wrote ' . count($j['made']) . ' guides, then stopped. ' : '') . $e->getMessage(), $j['made'], (bool) $j['made']);
                        }
                    }
                    if (count($j['made']) >= $j['want'] || ($j['fails'] ?? 0) >= 4) {
                        $left = count(auto_tools_without_guides());
                        return $end($j, 'Wrote ' . count($j['made']) . ' guides for tools that had none. ' . $left . ' tools still need one; the daily job keeps going, or ask me again.', $j['made'], (bool) $j['made']);
                    }
                    job_write($j);
                    return ['done' => false, 'busy' => false];
                }
                if ($j['mode'] === 'site') {
                    require_once __DIR__ . '/site-editor.php';
                    [$reply, $links] = site_ai_change($j['request']);
                    if (job_stopped_now()) {
                        return $stopped();
                    }
                    return $end($j, $reply, $links, $links || strpos($reply, 'draft') !== false);
                }
                $j['tries']++;
                $try = $j['tries'];
                if ($j['mode'] === 'product') {
                    require_once __DIR__ . '/product.php';
                    auto_progress("Attempt $try/3: Gemini is writing the product (2500-4000 words)", 6 + ($try - 1) * 20);
                } else {
                    auto_progress("Attempt $try/3: asking Gemini to " . ($j['mode'] === 'tool' ? 'design the calculator' : 'write the code'), 8 + ($try - 1) * 15);
                }
                job_write($j);
                try {
                    if ($j['mode'] === 'product') {
                        $j['product'] = product_validate(product_ask($j['request']));
                        if (job_stopped_now()) {
                            return $stopped();
                        }
                        $j['stage'] = 'product_save';
                    } elseif ($j['mode'] === 'tool') {
                        $item = auto_build_tool(auto_existing(), $j['request']);
                        if (job_stopped_now()) {
                            return $stopped();
                        }
                        file_put_contents(auto_dir('tools') . '/' . $item['slug'] . '.json', json_encode($item, JSON_PRETTY_PRINT | JSON_UNESCAPED_SLASHES | JSON_UNESCAPED_UNICODE), LOCK_EX);
                    } else {
                        $item = auto_build_app(auto_existing(), $j['request']);
                        if (job_stopped_now()) {
                            return $stopped();
                        }
                        file_put_contents(auto_dir('apps') . '/' . $item['slug'] . '.html', $item['html'], LOCK_EX);
                        unset($item['html']);
                        file_put_contents(auto_dir('tools') . '/' . $item['slug'] . '.json', json_encode($item, JSON_PRETTY_PRINT | JSON_UNESCAPED_SLASHES | JSON_UNESCAPED_UNICODE), LOCK_EX);
                    }
                    if ($j['mode'] !== 'product') {
                        $j['item'] = $item;
                        $j['made'][] = '/' . $item['slug'];
                        $j['stage'] = $j['guide'] ? 'guide' : 'promo';
                        auto_progress('Safety checks passed, saved and live: /' . $item['slug'], $j['guide'] ? 50 : 80);
                        auto_log('admin chat published /' . $item['slug']);
                    }
                } catch (Throwable $e) {
                    auto_log("attempt $try rejected: " . $e->getMessage());
                    if ($e instanceof AiLimitException) {
                        return $end($j, $e->getMessage() . ' Nothing was published.', [], false);
                    }
                    if (strpos($e->getMessage(), 'AI_API_KEY') !== false || $try >= 3) {
                        return $end($j, strpos($e->getMessage(), 'AI_API_KEY') !== false ? $e->getMessage()
                            : 'Gemini\'s answer did not pass the checks 3 times, so nothing was published. Try saying it a bit differently. Last reason: ' . $e->getMessage(), [], false);
                    }
                }
                job_write($j);
                return ['done' => false, 'busy' => false];

            case 'product_save':
                [$reply, $links] = product_save($j['product']);
                return $end($j, $reply, $links, (bool) $links);

            case 'guide':
                $j['gtries']++;
                auto_progress('Writing the guide (attempt ' . $j['gtries'] . '/2)', 55);
                job_write($j);
                try {
                    $guide = auto_build_guide(auto_existing(), $j['item']);
                    if (job_stopped_now()) {
                        return $stopped();
                    }
                    file_put_contents(auto_dir('guides') . '/' . $guide['slug'] . '.json', json_encode($guide, JSON_PRETTY_PRINT | JSON_UNESCAPED_SLASHES | JSON_UNESCAPED_UNICODE), LOCK_EX);
                    $j['made'][] = '/' . $guide['slug'];
                    $j['guideSlug'] = $guide['slug'];
                    auto_progress('Guide saved: /' . $guide['slug'] . ' (' . $guide['words'] . ' words)', 88);
                    try {
                        promo_image($guide['slug'], $guide['h1'], 'New guide', 'Practical, step by step.');
                    } catch (Throwable $e) {
                    }
                    $j['stage'] = 'promo';
                } catch (Throwable $e) {
                    auto_log('guide attempt ' . $j['gtries'] . ' rejected: ' . $e->getMessage());
                    if ($e instanceof AiLimitException) {
                        auto_progress('Skipping the guide (Gemini limit), the tool is live anyway');
                        $j['stage'] = 'promo';
                    } elseif ($j['gtries'] >= 2) {
                        auto_progress('Skipping the guide, the tool is live anyway');
                        $j['stage'] = 'promo';
                    }
                }
                job_write($j);
                return ['done' => false, 'busy' => false];

            case 'promo':
                $item = $j['item'];
                auto_progress('Drawing the share image, writing the caption, posting', 92);
                try {
                    promo_item($item + ['kind' => 'tool'], $j['guideSlug']);
                } catch (Throwable $e) {
                    auto_log('promotion failed: ' . $e->getMessage());
                }
                auto_progress('Telling search engines (IndexNow)', 97);
                auto_indexnow($j['made']);
                $kind = $j['mode'] === 'tool' ? 'calculator' : 'code-written tool';
                return $end($j, 'Done. I built "' . $item['nav'] . '" as a ' . $kind . ($j['guideSlug'] ? ' with a guide' : '') . ' and it is live now.', $j['made'], true);
        }
    } catch (Throwable $e) {
        auto_log('build step failed: ' . $e->getMessage());
        return $end($j, 'Something went wrong: ' . $e->getMessage(), $j['made'], !empty($j['made']));
    }
    return $end($j, 'Unknown step, the build was stopped.', $j['made'], false);
}
