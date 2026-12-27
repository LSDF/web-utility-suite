<?php
/**
 * 16 Dec 2026: four new long-form guides written in Shehan's own voice, and
 * the blog index updated. Named pages-zzzz- so it loads last and its 'blog'
 * entry wins. (About and Contact live in routes.php, which index.php reads.)
 */


/** Insert extra sections into an existing guide, drop self-links and repeated links. */
$wusExtend = static function (array $route, array $extra, array $patch = []): array {
    $body = $route['body'] ?? [];
    $at = count($body);
    foreach ($body as $i => $b) {
        if (is_array($b) && in_array($b['h2'] ?? '', ['Pair it with the rest of the stack', 'Why I wrote this guide'], true)) { $at = $i; break; }
    }
    array_splice($body, $at, 0, $extra);
    $seen = [];
    $clean = [];
    foreach ($body as $b) {
        if (is_array($b) && isset($b['link'])) {
            $href = (string) ($b['link']['href'] ?? '');
            if ($href === '/' . $route['slug'] || isset($seen[$href])) { continue; }
            $seen[$href] = true;
        }
        $clean[] = $b;
    }
    $route['body'] = $clean;
    $route['updated'] = '2026-12-16';
    return array_replace($route, $patch);
};
$restored = require __DIR__ . '/pages-restored.php';
$early    = require __DIR__ . '/pages.php';
$latest   = require __DIR__ . '/pages-latest.php';

$previousBlog = (require __DIR__ . '/pages-zzz-dec12.php')['blog'];

$newPosts = [
    ['link' => ['href' => '/uae-gratuity-guide', 'text' => 'How to calculate your UAE gratuity yourself, with real examples (16 Dec 2026)']],
    ['link' => ['href' => '/uae-vat-guide', 'text' => 'How to add or remove 5% UAE VAT without getting it wrong (16 Dec 2026)']],
    ['link' => ['href' => '/heic-to-jpg-guide', 'text' => 'iPhone photos will not open or upload? Here is how I fix HEIC files (16 Dec 2026)']],
    ['link' => ['href' => '/compress-images-guide', 'text' => 'How I make photos small enough for websites, WhatsApp and online forms (16 Dec 2026)']],
];

$blogBody = [];
foreach ($previousBlog['body'] as $i => $block) {
    $blogBody[] = $block;
    if (is_array($block) && ($block['h2'] ?? '') === 'Latest posts') {
        $blogBody[] = 'The guides cover problems that come up in everyday work, and each one ends with the free tool that solves it. I use AI tools to help draft some of them. If you spot a mistake, tell me and I will correct it.';
        foreach ($newPosts as $p) {
            $blogBody[] = $p;
        }
    }
}
$seenLinks = [];
$blogBody = array_values(array_filter($blogBody, static function ($b) use (&$seenLinks) {
    if (is_array($b) && isset($b['link'])) {
        $h = (string) $b['link']['href'];
        if (isset($seenLinks[$h])) { return false; }
        $seenLinks[$h] = true;
    }
    return true;
}));
$blogBody = array_values(array_filter($blogBody, static fn ($b) => $b !== 'New guides appear here first. Each one solves one real problem and links to the free tool that does the work.'));

$blog = $previousBlog;
$blog['description'] = 'Practical guides written by Shehan, the developer behind Shehanly: UAE gratuity and VAT, iPhone photos, image and PDF compression, safe file conversion, passwords and everyday developer tools.';
$blog['intro'] = 'Plain, practical guides from me, Shehan. I build Shehanly on my own from Dubai, and I write here about the everyday problems the tools are made for.';
$blog['body'] = $blogBody;

return [

    'blog' => $blog,

    'private-online-tools-guide' => $wusExtend(array_replace($restored['private-online-tools-guide'], ['body' => []]), [
            'Last updated: 16 December 2026. I rewrote this guide from scratch and folded seven of my older, shorter posts into it, so everything about using online tools safely now lives on one page.',
            'I use free online tools every day. Client work means I am constantly converting menus, compressing photos, formatting API responses and decoding tokens. Over the years I have also seen how easy it is to hand a stranger something you never meant to share. None of the habits below are hard. Together they remove almost all of the risk.',
            ['h2' => 'The one rule'],
            'If a job can be done inside your browser, it should stay inside your browser. Formatting JSON, generating a password, making a QR code, hashing a file, decoding Base64, resizing a photo or converting HEIC to JPG do not need a server. A site that uploads your input for one of these jobs is collecting something it does not need.',
            'Some jobs really do need the internet. A disposable inbox has to receive mail. A DNS lookup has to ask the public DNS system. An AI tool has to send your text to a model. Those are fine as long as the site is honest about it and does not keep what you send.',
            ['h2' => 'Which Shehanly tools stay on your device'],
            'Almost all of them. The image tools, PDF and Word tools, archive converters, calculators, text tools, developer tools, QR and barcode generators, password and hash generators all run inside the page. Your file or text is never sent anywhere.',
            'A few tools work through this site because they cannot work any other way:',
            ['ul' => ['Temp Mail Generator: the inbox lives with a mail provider, so your browser asks this site for new messages.', 'IP and DNS Lookup: the lookup is made from the server because a browser cannot query DNS directly.', 'AI tools (Text Summarizer, Code Explainer, Restaurant Caption Generator): your text is sent to an AI model to get the answer.']],
            'For those, what you send is used to answer you and is not stored. Each tool page says this clearly, and the privacy policy has the details.',
            ['h2' => 'How to check any tool yourself in 30 seconds'],
            'You do not have to trust me or any other site. You can watch what a page does.',
            ['ul' => ['On a computer, open the tool and press F12 (or right-click and choose Inspect).', 'Click the Network tab and clear it.', 'Use the tool with something harmless, like the word test or a random photo.', 'Look at the list. If nothing new appears, or only small requests for ads and fonts, the work happened on your device. If you see a request carrying your file or text to a server, it was uploaded.']],
            'A tool that runs locally will usually keep working if you turn off Wi-Fi after the page has loaded. That is another quick test.',
            ['h2' => 'What never to paste into any online tool'],
            ['ul' => ['Passwords and one-time codes. A password generator should create passwords, never receive yours.', 'Live API keys, access tokens and private keys. Rotate any key you have already pasted somewhere you do not trust.', 'Full card numbers, bank details, Emirates ID or passport numbers, unless the tool truly runs on your device.', 'Customer lists and exports with names, phones and emails. Remove the columns you do not need first.', 'Your company source code into AI tools, unless you are allowed to. Paste the smallest piece that shows the problem.']],
            ['h2' => 'Clean up a file before you convert or share it'],
            'Documents carry more than you see. Before converting or sending a PDF or Word file to anyone:',
            ['ul' => ['Remove what should not be there. Drawing a black box over text in Word or a PDF viewer does not delete it; the text is often still underneath and can be copied. Delete the text itself, or use a proper redaction feature.', 'In Word, accept or reject tracked changes and delete comments. Use File, Info, Check for Issues, Inspect Document to find hidden content.', 'Check the file name. Client_Salary_List_Final.pdf tells people more than you think.', 'Photos can include your GPS location. Strip it before you post a picture of your home or office.']],
            ['h2' => 'Clipboard history: the leak nobody thinks about'],
            'Windows (with Windows key + V) and many phone keyboards keep a history of everything you copy. If you copied a password or a token to use in a tool, it may still be sitting there hours later, and on some setups it syncs to your other devices.',
            ['ul' => ['On Windows, press Windows key + V and clear items you do not want kept, or turn clipboard history off in Settings, System, Clipboard.', 'Copy something harmless afterwards so the secret is not the last thing on the clipboard.', 'Be careful with clipboard managers and keyboard apps that sync to the cloud.']],
            ['h2' => 'Using a shared or public computer'],
            'Internet cafes, office PCs and a friend\'s laptop all keep traces. If you have to use one:',
            ['ul' => ['Use a private or incognito window and close it completely when you finish.', 'Check the Downloads folder and delete what you downloaded, then empty the Recycle Bin.', 'Never tick Remember me or let the browser save a password.', 'Sign out of every account, including Google and WhatsApp Web.']],
            ['h2' => 'Working with client files'],
            'When a client sends me files, these are my habits:',
            ['ul' => ['Keep client files in one folder per client so nothing ends up in the wrong place.', 'Use tools that run locally for anything with names, prices or contracts in it.', 'Send results back through the same channel the client used, not a random file-sharing link.', 'Delete working copies when the job is done.']],
            ['h2' => 'A quick checklist before you use any tool site'],
            ['ul' => ['Is the address correct and does it start with https?', 'Does the job really need a server? If not, does the tool run in the browser?', 'Is it asking for an account or an email for something that should be instant?', 'Have I removed anything sensitive from what I am about to paste?', 'Will I clear the clipboard and downloads afterwards?']],
            'That is all it takes. The tools on Shehanly are built so that the safe choice is also the easy one, but these habits protect you on every site, not just this one.',
            ['link' => ['href' => '/password-generator', 'text' => 'Generate a strong password on your device']],
            ['link' => ['href' => '/image-compressor', 'text' => 'Compress an image without uploading it']],
            ['link' => ['href' => '/pdf-to-word', 'text' => 'Convert a PDF to Word in your browser']],
            ['link' => ['href' => '/phishing-url-check-guide', 'text' => 'How to check a suspicious link without opening it']],
            ['link' => ['href' => '/blog', 'text' => 'More guides on the blog']],
        ], [
        'nav' => 'Use Online Tools Safely',
        'title' => 'How to Use Free Online Tools Safely: The Complete Guide (2026)',
        'h1' => 'How to use free online tools without giving away your data',
        'description' => 'My complete guide to using converters, generators and developer tools safely: which tools should run in your browser, how to check in 30 seconds, what never to paste, cleaning files, clipboard history and shared computers.',
        'keywords' => 'use online tools safely, private online tools, does this site upload my file, safe pdf converter, clipboard history password, shared computer privacy',
        'intro' => 'Free online tools save me hours every week. They can also quietly collect the files and text you give them. This is everything I have learned about getting the useful part without the risk, in one place.',
        'faq' => [
            ['How can I tell if an online tool uploads my file?', 'Open your browser developer tools, go to the Network tab and use the tool. If no request carries your file or text to a server, it ran on your device.'],
            ['Is it safe to use free online converters?', 'It depends on the site. Prefer tools that run in your browser, do not ask for an account and explain what happens to your files.'],
            ['Does blacking out text in a PDF hide it?', 'Not always. A black box drawn on top often leaves the text underneath. Delete the text or use a real redaction feature before you share.'],
            ['Which Shehanly tools use a server?', 'Only the Temp Mail Generator, IP and DNS Lookup and the AI tools. Everything else runs on your device.'],
        ],
    ]),

    'qr-code-guide' => $wusExtend($restored['qr-code-guide'], [
            ['h2' => 'Making a Wi-Fi QR code for guests'],
            'This is one of the most useful QR codes for a home, office, cafe or restaurant. Guests scan it and join the network without typing the password.',
            ['ul' => ['Open the QR code generator and choose the Wi-Fi option.', 'Type the network name (SSID) exactly as it appears, including capital letters.', 'Choose the security type, usually WPA or WPA2, and type the password.', 'Download it as PNG for a phone screen or SVG for printing, and stick it somewhere guests can see it.']],
            'Two things to remember. The password is inside the code, so anyone who scans it can read it. Only put it where you would also be happy to write the password on a card. And if you change your Wi-Fi password, the old QR code stops working, so make a new one. On Shehanly the code is drawn in your browser, so your Wi-Fi password is never sent to anyone.',
        ]),

    'hash-generator-guide' => $wusExtend($early['hash-generator-guide'], [
            ['h2' => 'How to check a download is the real file'],
            'Many software sites publish a SHA-256 checksum next to their downloads. It lets you confirm the file you got is exactly the file they published, and not a damaged or tampered copy.',
            ['ul' => ['Download the file and copy the SHA-256 value from the official download page.', 'Open the hash generator, choose SHA-256 and drop the downloaded file in.', 'Compare the two values. They must match exactly, every character.', 'If they do not match, delete the file and download it again from the official site.']],
            'Get the checksum from the official site itself, not from a forum post or the same mirror the file came from. The file is hashed in your browser, so even large installers are never uploaded.',
        ]),

    'base64-guide' => $wusExtend($restored['base64-guide'], [
            ['h2' => 'Base64 is not encryption'],
            'This is the most common misunderstanding I see. Base64 only changes how data is written so it can travel through systems that expect text. Anyone can turn it back into the original in one click, with no key and no password.',
            ['ul' => ['If a config file or an app stores a password as Base64, that password is effectively stored in plain text.', 'A Base64 string in a URL or email can be decoded by anyone who sees it.', 'To actually protect data you need real encryption with a key, or for passwords, a proper password hash.']],
            'So when you decode a mysterious Base64 blob, treat what comes out as sensitive until you know what it is. On Shehanly the decoding happens in your browser, so the blob is never sent anywhere.',
        ]),

    'jwt-decoder-guide' => $wusExtend($restored['jwt-decoder-guide'], [
            ['h2' => 'After you decode a token'],
            'A JWT is often a live login. Anyone who has it can act as you until it expires. Decoding it is safe on a tool that runs in your browser, but a few habits matter:',
            ['ul' => ['Check the exp claim to see when it expires. Long-lived tokens deserve extra care.', 'Never paste a production token into a tool that sends it to a server, and never post one in a chat or support ticket.', 'Clear your clipboard after copying a token (Windows key + V on Windows).', 'If you think a token has leaked, log out or revoke the session so it stops working.']],
        ]),

    'code-explainer-guide' => $wusExtend($latest['code-explainer-guide'], [
            ['h2' => 'Explaining work code without leaking it'],
            'AI tools are great for understanding unfamiliar code, but the code does leave your device to reach the model. Before pasting code from your job or a client:',
            ['ul' => ['Check whether you are allowed to share it with an outside service.', 'Remove API keys, passwords, connection strings and internal URLs.', 'Rename anything that reveals the client or product if it does not matter for the question.', 'Paste the smallest piece that shows the problem, not the whole file.']],
        ]),


    /* ------------------------------------------------------------------ */
    'uae-gratuity-guide' => [
        'slug' => 'uae-gratuity-guide',
        'category' => 'Guides',
        'type' => 'page',
        'nav' => 'UAE Gratuity Guide',
        'published' => '2026-12-16',
        'title' => 'How to Calculate UAE Gratuity Yourself (With Real Examples)',
        'h1' => 'How to calculate your UAE gratuity yourself, with real examples',
        'description' => 'A plain-English guide to end of service gratuity under the current UAE Labour Law: who qualifies, the 21 and 30 day rule, the two-year cap, part years and worked examples you can check against your own salary.',
        'keywords' => 'uae gratuity calculation, end of service gratuity uae, gratuity calculator dubai, uae labour law gratuity, 21 days basic salary, gratuity after resignation uae',
        'intro' => 'When you leave a job in the UAE, your final settlement includes an end of service gratuity. Most people just trust whatever number HR gives them. You do not have to. The formula is simple once someone explains it properly, so here it is, the way I would explain it to a friend.',
        'body' => [
            'A quick note before we start: I am a developer, not a lawyer. This guide follows Federal Decree-Law No. 33 of 2021, the UAE Labour Law that applies to most private sector employees on the mainland. Free zones such as DIFC and ADGM have their own employment rules, and government jobs are different again. If your case is complicated or you are in a dispute, talk to MOHRE or a lawyer.',
            ['h2' => 'Who gets gratuity'],
            'You qualify for gratuity if you are a full-time foreign employee and you have completed at least one year of continuous service with the same employer. Under one year, there is no gratuity at all.',
            'Under the new law it does not matter whether you resigned or were let go. The old rule that cut your gratuity to a third or two thirds if you resigned early was for unlimited contracts, and that system is gone. Today, resigning and being terminated are calculated the same way, as long as you completed one year.',
            ['h2' => 'The formula in one line'],
            'Gratuity is based on your last basic salary, not your full package. Allowances for housing, transport, phone and so on are not included unless your contract says otherwise.',
            ['ul' => [
                'Step 1: Work out your daily basic wage. Divide your monthly basic salary by 30.',
                'Step 2: For each of your first five years, you get 21 days of that daily wage.',
                'Step 3: For every year after the fifth, you get 30 days of that daily wage.',
                'Step 4: The total can never be more than two years of wages.',
            ]],
            'Part years count too. Once you have passed the one-year mark, the extra months are paid in proportion. Two years and six months is treated as 2.5 years.',
            ['h2' => 'Example 1: three years, resigned'],
            'Say your basic salary is AED 6,000 a month and you resign after exactly three years.',
            ['ul' => [
                'Daily wage: 6,000 divided by 30 is AED 200.',
                'Each year is worth 21 days: 21 times 200 is AED 4,200.',
                'Three years: 3 times 4,200 is AED 12,600.',
            ]],
            'Your gratuity is AED 12,600. Resigning does not reduce it.',
            ['h2' => 'Example 2: seven and a half years'],
            'Now say your basic salary is AED 10,000 and you leave after 7 years and 6 months.',
            ['ul' => [
                'Daily wage: 10,000 divided by 30 is about AED 333.33.',
                'First five years: 5 times 21 days times 333.33 is AED 35,000.',
                'The remaining 2.5 years: 2.5 times 30 days times 333.33 is AED 25,000.',
                'Total: 35,000 plus 25,000 is AED 60,000.',
            ]],
            'Two years of basic wages would be 24 times 10,000, which is AED 240,000, so the cap does not apply here.',
            ['h2' => 'Example 3: under one year'],
            'If you leave after 11 months, you get no gratuity, even if you were only a few days short. Your final settlement still includes your unpaid salary, any unused annual leave and, if your contract promises it, a ticket home. It is worth checking the exact date your service started before you hand in your notice.',
            ['h2' => 'When does the two-year cap matter?'],
            'Almost never for normal careers. You would need a very long service period before the formula reached 24 months of wages. It mostly matters for people who have been with one company for decades.',
            ['h2' => 'Things that can change the number'],
            ['ul' => [
                'Unpaid leave: days of absence without pay are not counted as service.',
                'Your basic salary changed: the calculation uses your last basic salary, not an average.',
                'Debts to the employer: the employer can deduct amounts you legally owe them, such as a salary advance.',
                'Dismissal for gross misconduct: under specific articles of the law, an employer can dismiss without notice, and disputes about this go to MOHRE.',
                'Free zone or government job: different rules may apply, so check with your free zone authority or HR.',
            ]],
            ['h2' => 'When should you get paid?'],
            'Your employer must pay your end of service dues within 14 days of your contract ending. If they do not, you can file a complaint with MOHRE through its website, its app or by calling 80060.',
            ['h2' => 'Check your own number'],
            'I built the gratuity calculator on this site so I could check these numbers quickly for myself and for friends. Put in your basic salary and your start and end dates and it does the steps above, including part years and the cap. It runs in your browser, so your salary is not sent anywhere.',
            ['link' => ['href' => '/uae-gratuity-calculator', 'text' => 'Open the UAE gratuity calculator']],
            'If the number HR gives you is different from what you calculate, ask them politely how they got it. Most of the time the difference is the basic salary figure or the start date, and it is easy to sort out once you both look at the same numbers.',
            ['link' => ['href' => '/uae-vat-guide', 'text' => 'Also useful: how to add or remove 5% UAE VAT']],
        ],
        'faq' => [
            ['Is gratuity calculated on basic or gross salary?', 'On your last basic salary. Allowances are not included unless your contract says so.'],
            ['Do I lose gratuity if I resign?', 'No. Under the current UAE Labour Law, resigning and termination are treated the same once you have completed one year of service.'],
            ['What if I worked less than one year?', 'There is no gratuity for service under one year.'],
            ['How long does my employer have to pay?', 'Within 14 days of the end of your contract.'],
            ['Is this legal advice?', 'No. It is a plain-English explanation of the general rules. For a dispute, contact MOHRE or a lawyer.'],
        ],
    ],

    /* ------------------------------------------------------------------ */
    'uae-vat-guide' => [
        'slug' => 'uae-vat-guide',
        'category' => 'Guides',
        'type' => 'page',
        'nav' => 'UAE VAT Guide',
        'published' => '2026-12-16',
        'title' => 'How to Add or Remove 5% UAE VAT (Without the Common Mistake)',
        'h1' => 'How to add or remove 5% UAE VAT without getting it wrong',
        'description' => 'How to add 5% VAT to a price, take VAT out of a price that already includes it, and avoid the most common mistake. Plus who has to register for VAT in the UAE and what a simple tax invoice needs.',
        'keywords' => 'uae vat calculator, add 5 vat, remove vat from price uae, vat inclusive exclusive uae, uae vat registration threshold, how to calculate vat dubai',
        'intro' => 'VAT in the UAE is 5%, which sounds easy. Then a client asks you to take VAT out of a total and almost everyone gets it wrong the first time, me included. Here is how adding and removing VAT actually works, with numbers you can check.',
        'body' => [
            'This is a practical guide for freelancers, small shops and anyone who deals with invoices. It is not tax advice. For anything official, the Federal Tax Authority (tax.gov.ae) is the source.',
            ['h2' => 'Adding VAT to a price'],
            'If your price does not include VAT yet, multiply it by 1.05.',
            ['ul' => [
                'Price before VAT: AED 1,000.',
                'VAT: 1,000 times 0.05 is AED 50.',
                'Total with VAT: AED 1,050.',
            ]],
            'Simple. The total is always the original price times 1.05.',
            ['h2' => 'Removing VAT from a price, and the common mistake'],
            'Now the tricky one. A customer paid AED 1,050 including VAT. How much of that is VAT?',
            'Most people take 5% of 1,050, which gives AED 52.50. That is wrong. The 5% was added to the price before VAT, not to the total, so you cannot just take 5% off the total.',
            'The correct way is to divide the total by 1.05.',
            ['ul' => [
                'Total including VAT: AED 1,050.',
                'Price before VAT: 1,050 divided by 1.05 is AED 1,000.',
                'VAT: 1,050 minus 1,000 is AED 50.',
            ]],
            'A shortcut that gives the same answer: the VAT inside any VAT-inclusive total is the total divided by 21. 1,050 divided by 21 is 50. It works because 5 out of every 105 dirhams is VAT, and 5 divided by 105 is one twenty-first.',
            ['h2' => 'A real example from restaurant work'],
            'A lot of my social media clients are restaurants, and menu prices in the UAE are shown with VAT included. When a restaurant runs an offer like a AED 59 meal, the VAT inside that price is 59 divided by 21, which is about AED 2.81, and the restaurant keeps about AED 56.19 before costs. When you are planning promotions, it is the before-VAT number that matters for your margin.',
            ['h2' => 'Who has to register for VAT'],
            ['ul' => [
                'You must register if your taxable supplies and imports went over AED 375,000 in the last 12 months, or you expect them to go over that in the next 30 days.',
                'You can choose to register if they went over AED 187,500, which can make sense if you want to reclaim VAT on your business costs.',
                'Below AED 187,500 you generally cannot register.',
            ]],
            'Foreign businesses with no place of business in the UAE that make taxable supplies here follow different rules, with no threshold. If that is you, check with the Federal Tax Authority.',
            ['h2' => 'What a simple tax invoice should show'],
            'If you are VAT registered, your invoices need certain details. At a minimum, a full tax invoice should clearly show the words Tax Invoice, your business name, address and Tax Registration Number (TRN), the customer details, an invoice number and date, a description of what you sold, the amount before VAT, the VAT rate and amount, and the total. The Federal Tax Authority publishes the full list and the rules for simplified invoices.',
            ['h2' => 'Rounding'],
            'Work in fils (two decimal places) and round the VAT amount at the end, not each line separately, unless your accounting software says otherwise. Small rounding differences of one fils are normal; big differences mean someone used the wrong method.',
            ['h2' => 'Do it in two seconds'],
            'I made the UAE VAT calculator on this site because I was tired of doing this on my phone calculator. Choose add VAT or remove VAT, type the amount and it shows the price before VAT, the VAT and the total. It runs in your browser and works offline once loaded.',
            ['link' => ['href' => '/uae-vat-calculator', 'text' => 'Open the UAE VAT calculator']],
            ['link' => ['href' => '/percentage-calculator', 'text' => 'Need a different percentage? Use the percentage calculator']],
            ['link' => ['href' => '/uae-gratuity-guide', 'text' => 'Also useful: how to calculate your UAE gratuity']],
        ],
        'faq' => [
            ['What is the VAT rate in the UAE?', 'The standard rate is 5%. Some supplies are zero-rated or exempt.'],
            ['How do I remove 5% VAT from a total?', 'Divide the total by 1.05 to get the price before VAT. The VAT is the difference, or simply the total divided by 21.'],
            ['Why is 5% of the total not the VAT?', 'Because the 5% was added to the price before VAT. Taking 5% of the total overstates the VAT slightly.'],
            ['When do I have to register for VAT?', 'When taxable supplies and imports exceed AED 375,000 over 12 months, or are expected to in the next 30 days. Voluntary registration is possible above AED 187,500.'],
        ],
    ],

    /* ------------------------------------------------------------------ */
    'heic-to-jpg-guide' => [
        'slug' => 'heic-to-jpg-guide',
        'category' => 'Guides',
        'type' => 'page',
        'nav' => 'HEIC to JPG Guide',
        'published' => '2026-12-16',
        'title' => 'iPhone Photos Will Not Open or Upload? How to Fix HEIC Files',
        'h1' => 'iPhone photos will not open or upload? Here is how I fix HEIC files',
        'description' => 'Why iPhone photos are saved as HEIC, why Windows, websites and government portals reject them, and three ways to turn them into JPG: on the iPhone, while transferring, and in your browser.',
        'keywords' => 'heic to jpg, iphone photo not uploading, open heic on windows, convert heic to jpg free, iphone most compatible setting, heic not supported',
        'intro' => 'Almost every week a client sends me photos straight from their iPhone and my laptop shows a file it cannot open. The file ends in .heic. If you have ever tried to upload an iPhone photo to a visa form, a job portal or a website and got an error, this is probably why.',
        'body' => [
            ['h2' => 'What HEIC actually is'],
            'HEIC is the photo format iPhones use by default. It keeps roughly the same quality as a JPG at about half the file size, which is why Apple uses it: your phone storage goes further.',
            'The problem is support. iPhones, Macs and most modern phones open HEIC fine. Many Windows PCs need an extra codec, a lot of older software does not understand it, and many upload forms only accept JPG or PNG. So the photo looks normal on your phone and fails everywhere else.',
            ['h2' => 'Fix 1: stop your iPhone saving HEIC'],
            'If you often send photos to people on Windows or upload them to forms, change one setting and new photos will be saved as JPG instead.',
            ['ul' => [
                'Open Settings on the iPhone.',
                'Go to Camera, then Formats.',
                'Choose Most Compatible.',
            ]],
            'Photos you take from now on will be JPG. The trade-off is that they take more space on your phone. Photos you already took stay as HEIC.',
            ['h2' => 'Fix 2: let the iPhone convert when you transfer'],
            'There is a second setting that converts photos automatically when you copy them to a computer with a cable.',
            ['ul' => [
                'Open Settings, then Photos (or Apps, then Photos on newer iOS).',
                'Scroll to Transfer to Mac or PC.',
                'Choose Automatic.',
            ]],
            'Sharing a photo by email from the Photos app or through WhatsApp also usually sends a JPG. AirDrop to a Mac keeps it as HEIC.',
            ['h2' => 'Fix 3: convert the files you already have'],
            'For photos that are already on your computer as .heic, the quickest fix is to convert them. That is exactly why I built the HEIC to JPG tool on this site. You drop in one photo or a whole folder, it converts them in your browser and you download JPGs. Your photos are not uploaded anywhere, which matters when the photos are of your passport, your Emirates ID or your family.',
            ['link' => ['href' => '/heic-to-jpg', 'text' => 'Convert HEIC to JPG in your browser']],
            'A nice extra: the tool removes the GPS location data from the converted photos, so the JPG you send does not reveal where the picture was taken.',
            ['h2' => 'Which quality setting to choose'],
            ['ul' => [
                'For printing or keeping as a master copy: high quality (90% or above).',
                'For online forms and websites: around 80% is usually invisible to the eye and much smaller.',
                'If a form has a size limit such as 1 MB or 2 MB, convert first and then use the image compressor or resizer to get under the limit.',
            ]],
            ['h2' => 'A note on photo location data'],
            'iPhone photos often contain the GPS location where they were taken. If you are posting a photo publicly, for example a photo of your home for a rental listing, it is worth knowing that this data can travel with the file. Many social apps strip it automatically, but files sent by email or uploaded to some websites keep it. Converting and re-saving an image is a good moment to think about this.',
            ['h2' => 'What about Live Photos and videos?'],
            'Live Photos are a still image plus a short video. Converting gives you the still image only. iPhone videos are usually .mov files, and if a site will not accept them, the MOV to MP4 tool on this site handles that.',
            ['link' => ['href' => '/mov-to-mp4', 'text' => 'Convert MOV to MP4']],
            ['link' => ['href' => '/compress-images-guide', 'text' => 'Next: how to make photos small enough for forms and websites']],
        ],
        'faq' => [
            ['Why will my iPhone photo not upload?', 'Many upload forms accept only JPG or PNG. iPhones save photos as HEIC by default, so convert the photo to JPG first or change the camera format to Most Compatible.'],
            ['Does converting HEIC to JPG lose quality?', 'Very slightly, because JPG compresses differently. At high quality settings you will not see a difference.'],
            ['Can I open HEIC on Windows?', 'Some Windows PCs can after installing the HEIF image extension from the Microsoft Store. Converting to JPG avoids the problem for everyone you share the photo with.'],
            ['Are my photos uploaded when I convert them here?', 'No. The conversion runs inside your browser and the photos stay on your device.'],
        ],
    ],

    /* ------------------------------------------------------------------ */
    'compress-images-guide' => [
        'slug' => 'compress-images-guide',
        'category' => 'Guides',
        'type' => 'page',
        'nav' => 'Compress Images Guide',
        'published' => '2026-12-16',
        'title' => 'How to Make Photos Smaller for Websites, WhatsApp and Online Forms',
        'h1' => 'How I make photos small enough for websites, WhatsApp and online forms',
        'description' => 'The simple way to shrink photos without making them look bad: resize first, then compress, then pick the right format. With the sizes I use for websites, social media and upload forms.',
        'keywords' => 'compress image, reduce photo size, resize image for website, image size for upload form, compress jpg online free, reduce image kb',
        'intro' => 'Phone cameras now take photos that are 3 to 8 MB each. That is far too big for a website, too big for many upload forms and slow to send. I deal with this every day with restaurant photos for clients, so this is the routine I actually use.',
        'body' => [
            ['h2' => 'The one thing most people get wrong'],
            'People usually try to fix a big photo by turning the quality slider all the way down. The photo gets blurry and blocky and it is often still too big. The real problem is almost always the dimensions, not the quality.',
            'A modern phone photo is around 4000 pixels wide. Most screens show a website image at 1200 to 2000 pixels wide at most. So you are sending four times more pixels than anyone will ever see. Resize first, and you can keep the quality high.',
            ['h2' => 'My three-step routine'],
            ['ul' => [
                'Resize: bring the longest side down to what you actually need (sizes below).',
                'Compress: save as JPG or WebP at around 75 to 85% quality.',
                'Check: open the result at full size and look at faces, text and edges. If it looks fine, you are done.',
            ]],
            'Doing it in that order usually takes a 5 MB photo down to 200 to 400 KB with no visible difference.',
            ['h2' => 'Sizes I use'],
            ['ul' => [
                'Website hero or banner: 1920 pixels wide.',
                'Website content image or blog photo: 1200 to 1600 pixels wide.',
                'Product or menu item photo: about 1000 to 1200 pixels square.',
                'Instagram post: 1080 pixels wide (1080 by 1350 for a portrait post).',
                'Instagram or TikTok story: 1080 by 1920.',
                'Upload forms with a limit: start at 1600 pixels on the long side and go down if needed.',
            ]],
            ['h2' => 'JPG, PNG or WebP?'],
            ['ul' => [
                'JPG: best for normal photos. Small files, supported everywhere.',
                'PNG: best for screenshots, logos and anything with sharp text or a transparent background. Bad for photos because the files get huge.',
                'WebP: smaller than JPG at the same quality and supported by all modern browsers. Great for your own website; some older upload forms still do not accept it.',
            ]],
            'If an upload form is rejecting your photo, JPG is the safest choice.',
            ['h2' => 'Getting under a strict size limit'],
            'Some forms, especially visa and government portals, have tight limits like 100 KB or 1 MB, and sometimes exact pixel sizes for passport photos. Read the form requirements first. Then resize to the exact dimensions they ask for and lower the quality step by step until the file is under the limit. A passport-style photo at the right dimensions will easily fit under 100 KB as a JPG.',
            ['h2' => 'What about WhatsApp?'],
            'WhatsApp compresses photos itself when you send them normally, which is why they sometimes look soft. If you need the person to receive the full quality, send the photo as a document instead. If you want it small and sharp, resize it to about 1600 pixels first and send it normally; WhatsApp then has less to squeeze.',
            ['h2' => 'Do it on Shehanly'],
            'The image resizer and image compressor on this site run in your browser, so even private photos are not uploaded. You can do a whole batch at once, see the new size before you download, and convert between JPG, PNG and WebP with the image converter.',
            ['link' => ['href' => '/image-resizer', 'text' => 'Resize an image']],
            ['link' => ['href' => '/image-compressor', 'text' => 'Compress an image']],
            ['link' => ['href' => '/image-converter', 'text' => 'Convert between JPG, PNG and WebP']],
            ['link' => ['href' => '/compress-pdf', 'text' => 'Need a smaller PDF instead? Compress a PDF']],
            ['link' => ['href' => '/heic-to-jpg-guide', 'text' => 'iPhone photo in HEIC format? Read the HEIC guide first']],
        ],
        'faq' => [
            ['How do I reduce a photo size without losing quality?', 'Resize it to the pixel size you actually need first, then save as JPG or WebP at about 80% quality. Most of the saving comes from the resize.'],
            ['What size should website images be?', 'Around 1200 to 1600 pixels wide for content images and up to 1920 pixels for full-width banners, usually under 300 KB.'],
            ['Is it safe to compress private photos online?', 'On Shehanly, yes: the image tools run in your browser and the photos are not uploaded.'],
        ],
    ],
];
