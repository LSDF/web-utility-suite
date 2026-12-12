<?php
/**
 * config/tool-content-more.php - long-form content for the tools in
 * config/tools-more.php. Same shape as config/tool-content.php and merged
 * with it in index.php.
 */

return [

    'image-compressor' => [
        'steps' => [
            'Click the drop area or drag in one or more JPG, PNG or WebP images.',
            'Move the quality slider. Lower numbers give smaller files.',
            'Optionally choose an output format. WebP is usually the smallest.',
            'Check the before and after sizes, then download each image or all of them.',
        ],
        'uses' => [
            'Shrinking phone photos before emailing them or attaching them to a form.',
            'Getting a passport photo or document scan under an upload limit such as 200 KB.',
            'Making website and blog images load faster, which helps Core Web Vitals.',
            'Saving space before sending a batch of photos over WhatsApp or Slack.',
        ],
        'tips' => [
            'PNG screenshots with large flat areas often shrink more as WebP than as JPG.',
            'If a file gets bigger, it was already well compressed: keep the original.',
            'Compressing the same JPG again and again adds blur each time. Start from the original.',
        ],
        'faq' => [
            ['Is there a file size or count limit?', 'There is no fixed limit. Very large images (above about 50 megapixels) depend on your device\'s memory.'],
            ['Does compressing remove location data?', 'Yes. Re-encoding through the canvas drops EXIF metadata, including GPS location and camera details.'],
        ],
    ],

    'image-resizer' => [
        'steps' => [
            'Add one or more images by clicking the drop area or dragging them in.',
            'Choose to resize by pixels or by percentage.',
            'Type the new width; the height follows automatically while the ratio is locked.',
            'Download the resized images one by one or all at once.',
        ],
        'uses' => [
            'Preparing a profile picture or banner at the size a website asks for.',
            'Shrinking large camera photos to 1920 pixels wide for a website.',
            'Making product photos the same width for an online shop.',
            'Creating thumbnails for a blog post or a presentation.',
        ],
        'tips' => [
            'For the web, 1600 to 2000 pixels wide is plenty for a full-width photo.',
            'Resize first, then compress: a smaller picture compresses much better.',
            'Unlock the aspect ratio only if you really need exact dimensions; otherwise the picture will stretch.',
        ],
        'faq' => [
            ['What size should a WhatsApp or Instagram picture be?', 'Instagram displays posts at 1080 pixels wide. WhatsApp compresses anything large, so 1600 pixels wide is a good upper bound.'],
            ['Does it work on iPhone?', 'Yes. Choose photos from your library and the resized files download to the Files app.'],
        ],
    ],

    'image-converter' => [
        'steps' => [
            'Choose the output format: JPG, PNG or WebP.',
            'Add one or more images in any format your browser can open.',
            'Adjust quality for JPG and WebP if you want smaller files.',
            'Download the converted images.',
        ],
        'uses' => [
            'Turning WebP images saved from a website into JPG so older apps can open them.',
            'Converting screenshots from PNG to JPG to make them smaller.',
            'Converting photos to WebP for a faster website.',
            'Turning a JPG logo into PNG for a design tool.',
        ],
        'tips' => [
            'Use PNG for logos, icons and screenshots with text; JPG or WebP for photos.',
            'Converting JPG to PNG makes the file bigger but does not improve quality.',
            'iPhone HEIC photos open only in browsers that support HEIC, such as Safari.',
        ],
        'faq' => [
            ['Is WebP supported everywhere?', 'Every current browser supports WebP. Some older desktop software and email clients still prefer JPG or PNG.'],
            ['Is converting free?', 'Yes, with no limits, sign-up or watermark.'],
        ],
    ],

    'percentage-calculator' => [
        'steps' => [
            'Pick the question that matches yours, such as "What is X% of Y?".',
            'Type the two numbers.',
            'Read the answer and the formula below it. Click Copy to reuse the result.',
        ],
        'uses' => [
            'Working out a tip, a commission or a VAT amount.',
            'Checking how much a sale price really saves.',
            'Finding a percentage increase in rent, salary or sales.',
            'Turning an exam score into a percentage.',
        ],
        'tips' => [
            'A 50% rise followed by a 50% fall does not get you back to the start: you end at 75%.',
            '"Percentage points" are the difference between two percentages, such as 3% to 5% being 2 points.',
            'To reverse a discount, divide by (1 - discount), not multiply by (1 + discount).',
        ],
        'faq' => [
            ['How do I work out a discount?', 'Multiply the price by the discount percentage and divide by 100, then subtract that from the price. 25% off AED 200 is AED 150.'],
            ['How do I find what percent one number is of another?', 'Divide the part by the whole and multiply by 100. 45 out of 60 is 75%.'],
        ],
    ],

    'age-calculator' => [
        'steps' => [
            'Enter the date of birth.',
            'Leave "Age on" as today, or pick another date to measure to.',
            'Read the age in years, months and days, plus the totals and the next birthday.',
        ],
        'uses' => [
            'Filling in a form that asks for exact age in years and months.',
            'Checking age requirements for a visa, school or job application.',
            'Working out how many days old a baby is.',
            'Finding the day of the week someone was born.',
        ],
        'tips' => [
            'Use "Age on" to check how old someone will be on an exam or deadline date.',
            'Total days includes the start day but not the end day, matching how most calculators count.',
        ],
        'faq' => [
            ['Is my date of birth stored?', 'No. The calculation runs in your browser and nothing is saved or sent.'],
            ['Can I calculate the time between any two dates?', 'Yes. Put the earlier date in "Date of birth" and the later one in "Age on".'],
        ],
    ],

    'loan-calculator' => [
        'steps' => [
            'Enter the loan amount and choose the currency.',
            'Enter the yearly interest rate and choose reducing or flat rate.',
            'Set the term in years or months.',
            'Read the monthly payment, total interest and total paid, then check the yearly schedule.',
        ],
        'uses' => [
            'Comparing personal loan offers from different UAE banks.',
            'Checking the real monthly cost of a car before visiting the showroom.',
            'Estimating mortgage payments for an apartment in Dubai or Abu Dhabi.',
            'Seeing how much interest a shorter term saves.',
        ],
        'tips' => [
            'Over five years a 4% flat rate costs about the same as a 7.4% reducing rate. Always compare like with like.',
            'In the UAE, banks generally keep total monthly debt payments under 50% of salary.',
            'Bank processing fees and insurance are not included. Ask for the annual percentage rate (APR).',
        ],
        'faq' => [
            ['How is the EMI calculated?', 'EMI = P × r × (1 + r)^n ÷ ((1 + r)^n - 1), where P is the loan amount, r the monthly interest rate and n the number of months.'],
            ['Is this financial advice?', 'No. It is an estimate for planning. Your bank\'s offer letter is the final figure.'],
        ],
    ],

    'uuid-generator' => [
        'steps' => [
            'Choose how many UUIDs you need, from 1 to 1000.',
            'Tick uppercase, no hyphens or braces if your system needs that format.',
            'Click Generate, then Copy or Download.',
        ],
        'uses' => [
            'Creating primary keys for database rows or test fixtures.',
            'Generating idempotency keys or correlation IDs for APIs.',
            'Naming files or objects so they never clash.',
            'Filling seed data for a demo or a unit test.',
        ],
        'tips' => [
            'Random v4 UUIDs make poor clustered database indexes. Consider UUID v7 or a sequence for very large tables.',
            'A UUID is an identifier, not a secret. Do not use it as a password or token.',
        ],
        'faq' => [
            ['Are these UUIDs random enough?', 'Yes. They come from crypto.randomUUID, which uses the operating system\'s secure random number generator.'],
            ['How long is a UUID?', '36 characters with hyphens, or 32 hexadecimal characters without them.'],
        ],
    ],

    'timestamp-converter' => [
        'steps' => [
            'Paste a Unix timestamp in seconds or milliseconds.',
            'Read the date in UTC, your local time zone, Dubai time and ISO 8601.',
            'To go the other way, pick a date and time and copy the epoch value.',
        ],
        'uses' => [
            'Reading timestamps in server logs, JWT "exp" claims and API responses.',
            'Setting an expiry time in a database or a config file.',
            'Checking when a trade, webhook or cron job actually ran.',
            'Converting between seconds (PHP, Python) and milliseconds (JavaScript).',
        ],
        'tips' => [
            'Store times in UTC and convert to local time only when displaying them.',
            '32-bit signed timestamps overflow on 19 January 2038. Use 64-bit integers.',
        ],
        'faq' => [
            ['What time zone is a Unix timestamp in?', 'None: it always counts from UTC. Only the displayed date depends on a time zone.'],
            ['What is the current Unix timestamp?', 'It is shown live at the top of the tool and updates every second.'],
        ],
    ],

    'color-converter' => [
        'steps' => [
            'Type a colour as HEX, RGB or HSL, or click the colour swatch to pick one.',
            'Copy the CSS value you need.',
            'Use the tints and shades to build a palette, and check contrast before using it for text.',
        ],
        'uses' => [
            'Turning a brand HEX code into RGB or HSL for CSS, Figma or Canva.',
            'Building lighter and darker variants of a button colour.',
            'Checking that text on a coloured background is readable.',
            'Matching a colour from a design file in code.',
        ],
        'tips' => [
            'HSL makes it easy to adjust lightness while keeping the same hue.',
            'Shorthand HEX like #fa0 expands to #ffaa00.',
            'Good contrast also helps readability in sunlight on phones, not just accessibility.',
        ],
        'faq' => [
            ['Does it support transparency?', 'You can type 8-digit HEX or rgba(); the alpha value is kept in the RGB and HSL outputs.'],
            ['What is the difference between HSL and HSV?', 'Both describe hue and saturation, but HSL uses lightness (50% is the pure colour) while HSV uses value (100% is the pure colour).'],
        ],
    ],

    'case-converter' => [
        'steps' => [
            'Paste or type your text in the box.',
            'Click the case you want, such as Title Case or snake_case.',
            'Click Copy to put the result on your clipboard.',
        ],
        'uses' => [
            'Fixing text that was typed with Caps Lock on.',
            'Formatting headlines and blog titles consistently.',
            'Turning a column heading into a variable or database field name.',
            'Creating URL slugs in kebab-case.',
        ],
        'tips' => [
            'Sentence case is easier to read than Title Case for long headings and buttons.',
            'Acronyms such as NASA become Nasa in Title Case. Check them afterwards.',
        ],
        'faq' => [
            ['Is my text saved?', 'No. The conversion happens in your browser and nothing is stored.'],
            ['Does it handle accented letters?', 'Yes. Upper and lower case use your browser\'s Unicode rules, so letters like é and ü convert correctly.'],
        ],
    ],

    'lorem-ipsum-generator' => [
        'steps' => [
            'Choose paragraphs, sentences or words and how many you need.',
            'Choose whether to start with "Lorem ipsum dolor sit amet".',
            'Tick HTML to wrap each paragraph in <p> tags, then click Copy.',
        ],
        'uses' => [
            'Filling a website or WordPress theme mockup before the real copy is ready.',
            'Testing how a layout copes with long and short paragraphs.',
            'Placeholder text in Figma, Canva or PowerPoint designs.',
            'Seeding a database or CMS with sample posts.',
        ],
        'tips' => [
            'Test layouts with real headlines too: placeholder text hides overflow problems with long words.',
            'Search for "lorem" before launch to catch leftover placeholder text.',
        ],
        'faq' => [
            ['Is lorem ipsum copyrighted?', 'No. It is derived from a text over 2,000 years old and is free to use.'],
            ['Can I generate a specific number of words?', 'Yes. Choose Words and enter the count.'],
        ],
    ],
];
