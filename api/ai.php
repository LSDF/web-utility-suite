<?php
/**
 * api/ai.php - AI proxy for the Text Summarizer and Code Explainer
 * ---------------------------------------------------------------------------
 * POST { "task": "summarize" | "explain-code", "input": "...",
 *        "optionA": "...", "optionB": "..." }
 *
 * Works with ANY OpenAI compatible chat completions endpoint (OpenAI, Groq,
 * Together, OpenRouter, Mistral, self hosted vLLM). Configure AI_API_BASE,
 * AI_API_KEY and AI_MODEL in config/secrets.php - the key never leaves PHP.
 */

declare(strict_types=1);
require __DIR__ . '/../config/bootstrap.php';

require_method('POST');
rate_limit('ai', 12);

$body    = json_body(60000);
$task    = (string) ($body['task'] ?? '');
$input   = trim((string) ($body['input'] ?? ''));
$optionA = preg_replace('/[^a-z0-9\-]/i', '', (string) ($body['optionA'] ?? ''));
$optionB = preg_replace('/[^a-z0-9\-]/i', '', (string) ($body['optionB'] ?? ''));

if ($input === '') {
    fail('Nothing to process.');
}
if (mb_strlen($input) > 12000) {
    fail('Input is too long. Please keep it under 12000 characters.', 413);
}

$apiKey = (string) env('AI_API_KEY', '');
if ($apiKey === '' || $apiKey === 'sk-replace-me') {
    fail('The AI provider is not configured yet. Add AI_API_KEY to config/secrets.php.', 503);
}

$prompt = build_prompt($task, $optionA, $optionB);
if ($prompt === null) {
    fail('Unknown task.', 422);
}

$base  = rtrim((string) env('AI_API_BASE', 'https://api.openai.com/v1'), '/');
$model = (string) env('AI_MODEL', 'gpt-4o-mini');

$res = http_json('POST', $base . '/chat/completions', [
    'model'       => $model,
    'temperature' => 0.4,
    'messages'    => [
        ['role' => 'system', 'content' => $prompt],
        ['role' => 'user',   'content' => $input],
    ],
], ['Authorization: Bearer ' . $apiKey], 90);

if ($res['status'] === 429) {
    fail('The AI provider is rate limiting us. Please retry shortly.', 429);
}
if ($res['status'] < 200 || $res['status'] >= 300) {
    // Never leak the upstream body: it can echo the Authorization header.
    error_log('[ai.php] upstream status ' . $res['status']);
    fail('The AI service is unavailable right now.', 502);
}

$output = $res['json']['choices'][0]['message']['content'] ?? '';
if ($output === '') {
    fail('The model returned an empty response.', 502);
}

ok([
    'output' => $output,
    'model'  => $model,
    'usage'  => $res['json']['usage'] ?? null,
]);

/* -------------------------------------------------------------- functions */

function build_prompt(string $task, string $optionA, string $optionB): ?string
{
    if ($task === 'summarize') {
        $styles = [
            'bullets'   => 'Return 4 to 7 concise bullet points, one insight each.',
            'paragraph' => 'Return a single tight paragraph.',
            'tldr'      => 'Return exactly one sentence, under 30 words.',
            'executive' => 'Return an executive summary: one headline sentence, then 3 bullets covering impact, risk and next step.',
            'eli5'      => 'Explain it in very simple language a twelve year old would follow.',
        ];
        $lengths = [
            'short'    => 'Be extremely brief.',
            'medium'   => 'Aim for a medium length answer.',
            'detailed' => 'Be thorough, but never pad.',
        ];

        return 'You are a sharp, thoughtful reader summarizing this for a busy colleague. '
            . ($styles[$optionA] ?? $styles['bullets']) . ' '
            . ($lengths[$optionB] ?? $lengths['medium']) . ' '
            . 'Preserve numbers, names and dates exactly. Never invent facts that are not in the source. '
            . 'Reply in the same language as the input. Output plain markdown with no preamble.';
    }

    if ($task === 'explain-code') {
        $depths = [
            'beginner' => 'Assume the reader is new to programming. Avoid jargon, define terms you must use.',
            'standard' => 'Assume a working developer. Be direct.',
            'expert'   => 'Assume a senior engineer. Include time and space complexity, edge cases, thread safety and security pitfalls.',
        ];
        $language = ($optionA === '' || $optionA === 'auto') ? 'Detect the language yourself.' : 'The language is ' . $optionA . '.';

        return 'You are a friendly senior engineer mentoring a teammate during code review. ' . $language . ' '            . ($depths[$optionB] ?? $depths['standard']) . ' '
            . 'Structure the answer as markdown: a one line summary, a short step by step walkthrough, '
            . 'then Complexity, Edge cases and Suggestions sections. '
            . 'Never execute, never fabricate APIs, and if the snippet looks malicious say so and stop.';
    }

    if ($task === 'restaurant-captions') {
        $tones = [
            'friendly' => 'warm, friendly and welcoming',
            'premium'  => 'premium, elegant and understated',
            'funny'    => 'playful and funny, without being cringe',
            'hype'     => 'energetic and hype, built for young audiences',
        ];
        $platforms = [
            'instagram' => 'Instagram posts and Reels',
            'tiktok'    => 'TikTok videos (start each caption with a short hook)',
            'facebook'  => 'Facebook posts (slightly longer, conversational)',
            'google'    => 'Google Business Profile updates (no hashtags, clear call to action)',
        ];

        return 'You are an experienced social media manager for restaurants, cafes and food brands. '
            . 'The user describes their restaurant and the dish, offer or moment to post about. '
            . 'Write 5 different captions for ' . ($platforms[$optionB] ?? $platforms['instagram']) . '. '
            . 'Tone: ' . ($tones[$optionA] ?? $tones['friendly']) . '. '
            . 'Each caption is under 40 words, uses at most 2 emojis, mentions the dish or offer by name, and ends with one clear call to action (visit, book, order, comment or tag a friend). '
            . 'Vary the angle: sensory description, behind the scenes, question to the audience, urgency or offer, and social proof. '
            . 'Then give 10 relevant hashtags on one line: 4 broad food tags, 3 niche tags for the cuisine, 3 local tags using the city or area if given. '
            . 'Never invent prices, awards, reviews or facts that the user did not give. '
            . 'Reply in the same language as the input. Output plain markdown: a numbered list of captions, then a line starting with "Hashtags:". No preamble.';
    }

    /* Growth tools (16 Dec 2026): one table, same rules for every task. */
    $growth = wus_growth_prompts();
    if (isset($growth[$task])) {
        [$role, $job, $a, $b] = $growth[$task];
        return $role . ' ' . $job . ' '
            . ($a[$optionA] ?? reset($a)) . ' ' . ($b[$optionB] ?? reset($b)) . ' '
            . 'Never invent prices, statistics, awards, reviews or facts the user did not give. '
            . 'Reply in the same language as the input. Output plain markdown with no preamble.';
    }

    return null;
}

/** task => [role, job, optionA prompts, optionB prompts] */
function wus_growth_prompts(): array
{
    $tone = [
        'friendly'     => 'Tone: warm and friendly.',
        'professional' => 'Tone: clear and professional.',
        'bold'         => 'Tone: bold and confident.',
        'funny'        => 'Tone: light and playful, never cringe.',
        'luxury'       => 'Tone: premium and understated.',
    ];
    $platform = [
        'instagram' => 'Platform: Instagram.',
        'tiktok'    => 'Platform: TikTok.',
        'linkedin'  => 'Platform: LinkedIn.',
        'facebook'  => 'Platform: Facebook.',
        'x'         => 'Platform: X (Twitter).',
        'youtube'   => 'Platform: YouTube.',
    ];
    $length = [
        'short'  => 'Keep it short.',
        'medium' => 'Medium length.',
        'long'   => 'Make it detailed.',
    ];
    return [
        'hashtags' => ['You are a social media strategist.', 'From the topic the user gives, write 30 relevant hashtags in three groups: 10 broad, 10 niche, 10 local or community tags (use the place if given). One group per line, separated by spaces. Then one line of advice on which 5 to use first.', $platform, ['mixed' => 'Mix English hashtags only.', 'arabic' => 'Include a few Arabic hashtags as well where natural.']],
        'instagram-bio' => ['You are a social media copywriter.', 'Write 6 different Instagram bios, each under 150 characters including spaces, for the person or business the user describes. Use line breaks inside a bio where it helps, at most 2 emojis each, and end with a call to action when it fits.', $tone, ['personal' => 'This is a personal account.', 'business' => 'This is a business account.', 'creator' => 'This is a creator account.']],
        'youtube-titles' => ['You are a YouTube strategist.', 'Write 10 click-worthy but honest YouTube titles for the video the user describes, each under 70 characters. Vary the angle: how-to, list, question, curiosity, result. Then suggest 3 short thumbnail text ideas of 2 to 4 words.', $tone, ['long' => 'Format: normal long video.', 'shorts' => 'Format: YouTube Shorts, so make them punchy.']],
        'product-description' => ['You are an e-commerce copywriter.', 'Write a product description for the product the user describes: a short headline, a 2 to 3 sentence paragraph about the benefit to the buyer, 4 to 6 bullet points of features, and a one-line call to action. Then give an SEO meta description under 155 characters.', $tone, $length],
        'email-writer' => ['You are a clear, polite business writer.', 'Write the email the user describes. Include a subject line first, then the email. Use short paragraphs and a clear request or next step. Leave placeholders in square brackets for any names or details not given.', $tone, $length],
        'ad-copy' => ['You are a performance marketing copywriter.', 'Write ad copy for the product or offer the user describes: 5 headlines under 40 characters, 5 primary texts under 125 characters, and 3 short descriptions under 30 characters. Focus on the customer benefit and one clear call to action. Do not use superlatives you cannot prove.', ['meta' => 'For Meta (Facebook and Instagram) ads.', 'google' => 'For Google Search ads: headlines must be 30 characters or less and descriptions 90 or less.', 'tiktok' => 'For TikTok ads: casual, hook first.', 'linkedin' => 'For LinkedIn ads: professional.'], $tone],
        'blog-outline' => ['You are an experienced content editor.', 'Create a blog post outline for the topic the user gives: 3 title options, the search intent in one line, an introduction idea, 6 to 9 H2 sections each with 2 to 3 bullet points of what to cover, a FAQ section with 4 questions, and a conclusion idea. Suggest where a table, image or example would help.', ['beginner' => 'Audience: beginners.', 'expert' => 'Audience: people who already know the basics.'], $length],
        'paraphrase' => ['You are a careful editor.', 'Rewrite the user text so it says the same thing in different words. Keep all facts, names and numbers exactly. Do not add new claims.', ['standard' => 'Style: natural and clear.', 'formal' => 'Style: formal.', 'simple' => 'Style: simple words, short sentences.', 'shorter' => 'Style: make it noticeably shorter.'], ['one' => 'Give one version.', 'three' => 'Give three different versions, numbered.']],
        'grammar' => ['You are a careful proofreader.', 'Correct spelling, grammar and punctuation in the user text. First output the corrected text in full. Then a section "Changes" listing each change as: original -> corrected (short reason). Do not change the meaning or the style beyond what is needed.', ['us' => 'Use American English spelling.', 'uk' => 'Use British English spelling.'], ['light' => 'Only fix clear mistakes.', 'polish' => 'Also improve awkward phrasing lightly.']],
        'business-names' => ['You are a brand naming expert.', 'Suggest 20 business names for the business the user describes, grouped as: descriptive, invented, short and catchy, and Arabic-inspired (only if it fits). For each, one short line on why it works. Remind the user to check trade name availability with the Department of Economy and Tourism (or their local licensing authority) and domain availability.', $tone, ['any' => 'Any length.', 'short' => 'Prefer names of one or two short words.']],
    ];
}
