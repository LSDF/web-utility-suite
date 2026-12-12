<?php
/**
 * config/tools-more.php - tools added 12 Dec 2026.
 * Merged into config/routes.php (see the bottom of that file).
 * Every tool here runs entirely in the browser: no upload, no API key.
 * Long-form content for each lives in config/tool-content-more.php.
 */

return [

    /* ------------------------------------------------------------ images */
    'image-compressor' => [
        'slug' => 'image-compressor',
        'category' => 'Image Tools',
        'nav' => 'Image Compressor',
        'title' => 'Image Compressor - Compress JPG, PNG & WebP Online Free | Shehanly',
        'h1' => 'Image compressor (JPG, PNG, WebP)',
        'description' => 'Compress JPG, PNG and WebP images in your browser. Pick a quality, see the size saved for each photo and download one file or all of them. No upload, no sign-up, no watermark.',
        'keywords' => 'image compressor, compress image, compress jpg, compress png, reduce image size, image size reducer, compress photo online, compress image to 100kb',
        'intro' => 'Drop one or more photos, choose a quality level and see how many kilobytes each one saves. Compression happens inside your browser tab, so your pictures never leave your device.',
        'updated' => '2026-12-12',
        'faq' => [
            ['Are my images uploaded to a server?', 'No. The images are decoded and re-encoded by your own browser using the canvas API. Nothing is sent anywhere.'],
            ['Which quality should I choose?', 'Around 75% is a good default for photos: most people cannot see the difference, and files usually shrink by half or more.'],
        ],
    ],

    'image-resizer' => [
        'slug' => 'image-resizer',
        'category' => 'Image Tools',
        'nav' => 'Image Resizer',
        'title' => 'Image Resizer - Resize Photos to Any Size in Pixels or % | Shehanly',
        'h1' => 'Image resizer',
        'description' => 'Resize JPG, PNG and WebP images to an exact width and height in pixels or by percentage, with the aspect ratio locked. Works in your browser, free and private.',
        'keywords' => 'image resizer, resize image, resize photo, resize image online, change image size, resize image pixels, resize picture, photo resizer',
        'intro' => 'Set a new width, height or percentage and download the resized picture. The aspect ratio stays locked unless you unlock it, and the work happens on your own device.',
        'updated' => '2026-12-12',
        'faq' => [
            ['Will resizing reduce quality?', 'Making a picture smaller keeps it sharp. Making it larger than the original cannot add detail, so it will look softer.'],
            ['Can I resize several images at once?', 'Yes. Add as many images as you like and the same size settings are applied to each one.'],
        ],
    ],

    'image-converter' => [
        'slug' => 'image-converter',
        'category' => 'Image Tools',
        'nav' => 'Image Converter',
        'title' => 'Image Converter - PNG to JPG, JPG to PNG, WebP to JPG Free | Shehanly',
        'h1' => 'Image converter (PNG, JPG, WebP)',
        'description' => 'Convert images between PNG, JPG and WebP in your browser: PNG to JPG, JPG to PNG, WebP to JPG or PNG to WebP. Batch convert, no upload and no watermark.',
        'keywords' => 'image converter, png to jpg, jpg to png, webp to jpg, webp to png, png to webp, jpg to webp, convert image format',
        'intro' => 'Choose the format you need, add your images and download the converted files. Transparent PNGs get a white background when converted to JPG, which does not support transparency.',
        'updated' => '2026-12-12',
        'faq' => [
            ['How do I convert WebP to JPG?', 'Add the WebP file, choose JPG as the output format and click Download. The conversion happens in your browser.'],
            ['Why did my transparent PNG get a white background?', 'JPG has no transparency, so transparent areas are filled with white. Choose PNG or WebP to keep transparency.'],
        ],
    ],

    /* ------------------------------------------------------- calculators */
    'percentage-calculator' => [
        'slug' => 'percentage-calculator',
        'category' => 'Calculators',
        'nav' => 'Percentage Calculator',
        'title' => 'Percentage Calculator - % of a Number, % Change & Discount | Shehanly',
        'h1' => 'Percentage calculator',
        'description' => 'Work out X% of a number, what percent one number is of another, percentage increase or decrease, and prices after a discount or markup. Instant answers with the formula shown.',
        'keywords' => 'percentage calculator, percent calculator, percentage increase calculator, percentage change, discount calculator, what percent of, percent off calculator',
        'intro' => 'Four everyday percentage questions on one page. Type the numbers and each answer appears instantly, with the formula written out so you can check it or reuse it in a spreadsheet.',
        'updated' => '2026-12-12',
        'faq' => [
            ['How do I calculate a percentage of a number?', 'Multiply the number by the percentage and divide by 100. For example, 15% of 240 is 240 × 15 ÷ 100 = 36.'],
            ['How do I calculate percentage change?', 'Subtract the old value from the new value, divide by the old value and multiply by 100.'],
        ],
    ],

    'age-calculator' => [
        'slug' => 'age-calculator',
        'category' => 'Calculators',
        'nav' => 'Age Calculator',
        'title' => 'Age Calculator - Exact Age in Years, Months & Days | Shehanly',
        'h1' => 'Age calculator',
        'description' => 'Calculate an exact age in years, months and days from a date of birth, plus total months, weeks and days lived and the countdown to the next birthday. Free and private.',
        'keywords' => 'age calculator, calculate age, how old am i, date of birth calculator, age in days, birthday calculator, chronological age calculator',
        'intro' => 'Enter a date of birth and, if you like, the date to measure to. You get the exact age in years, months and days, the totals in months, weeks and days, and how long until the next birthday.',
        'updated' => '2026-12-12',
        'faq' => [
            ['How is exact age calculated?', 'Full years are counted first, then full months, then the remaining days, the same way age is counted on official forms.'],
            ['What about people born on 29 February?', 'In years without 29 February, the birthday is counted on 1 March.'],
        ],
    ],

    'loan-calculator' => [
        'slug' => 'loan-calculator',
        'category' => 'Calculators',
        'nav' => 'Loan EMI Calculator',
        'title' => 'Loan EMI Calculator - Car, Personal & Home Loan Payments | Shehanly',
        'h1' => 'Loan EMI calculator',
        'description' => 'Calculate the monthly instalment (EMI) for a personal, car or home loan, the total interest and the total cost, with a year-by-year repayment schedule. AED by default, any currency.',
        'keywords' => 'loan calculator, emi calculator, personal loan calculator uae, car loan calculator uae, home loan calculator, mortgage calculator dubai, monthly payment calculator, loan emi calculator aed',
        'intro' => 'Enter the loan amount, the yearly interest rate and the term to see your monthly payment, the total interest you will pay and a schedule showing how the balance falls each year.',
        'updated' => '2026-12-12',
        'faq' => [
            ['What is an EMI?', 'An equated monthly instalment: the same payment every month that covers interest first and repays a growing share of the loan over time.'],
            ['Does this use a flat or reducing rate?', 'A reducing-balance rate, which is how most bank loans and mortgages work. Some UAE personal and car loans quote a flat rate, which costs more than the same reducing rate. Switch to flat rate in the tool to compare.'],
        ],
    ],

    /* --------------------------------------------------------- developer */
    'uuid-generator' => [
        'slug' => 'uuid-generator',
        'category' => 'Developer Utilities',
        'nav' => 'UUID Generator',
        'title' => 'UUID Generator - Bulk Random UUID v4 / GUID Online | Shehanly',
        'h1' => 'UUID generator (v4)',
        'description' => 'Generate random version 4 UUIDs (GUIDs) in bulk using your browser\'s secure random number generator. Uppercase, no-hyphen and braces options, copy or download as a list.',
        'keywords' => 'uuid generator, guid generator, uuid v4, random uuid, generate uuid online, bulk uuid generator',
        'intro' => 'Pick how many UUIDs you need and the format, then copy or download them. Each one is created with crypto.randomUUID, the same secure source browsers use for keys.',
        'updated' => '2026-12-12',
        'faq' => [
            ['Is a UUID the same as a GUID?', 'Yes. GUID is Microsoft\'s name for the same 128-bit identifier format.'],
            ['Can two v4 UUIDs collide?', 'In practice no. There are 2 to the power of 122 possible values, so a collision is astronomically unlikely.'],
        ],
    ],

    'timestamp-converter' => [
        'slug' => 'timestamp-converter',
        'category' => 'Developer Utilities',
        'nav' => 'Unix Timestamp Converter',
        'title' => 'Unix Timestamp Converter - Epoch to Date & Date to Epoch | Shehanly',
        'h1' => 'Unix timestamp converter',
        'description' => 'Convert a Unix epoch timestamp in seconds or milliseconds to a readable date in UTC, your local time and Dubai time, or turn a date back into a timestamp. Live current epoch clock.',
        'keywords' => 'unix timestamp converter, epoch converter, timestamp to date, date to timestamp, epoch time, unix time converter, milliseconds to date',
        'intro' => 'Paste a timestamp and it is detected as seconds or milliseconds automatically. You can also pick a date and time to get its epoch value, and copy the current timestamp with one click.',
        'updated' => '2026-12-12',
        'faq' => [
            ['What is a Unix timestamp?', 'The number of seconds since 00:00:00 UTC on 1 January 1970, not counting leap seconds. JavaScript and many APIs use milliseconds instead.'],
            ['How do I tell seconds from milliseconds?', 'Current timestamps in seconds have 10 digits; in milliseconds they have 13. The tool detects this for you.'],
        ],
    ],

    'color-converter' => [
        'slug' => 'color-converter',
        'category' => 'Developer Utilities',
        'nav' => 'Color Converter',
        'title' => 'Color Converter - HEX to RGB, RGB to HEX, HSL & Contrast | Shehanly',
        'h1' => 'Color converter (HEX, RGB, HSL)',
        'description' => 'Convert colours between HEX, RGB and HSL, pick a colour visually, generate tints and shades, and check the WCAG contrast ratio against white and black text.',
        'keywords' => 'color converter, hex to rgb, rgb to hex, hsl to hex, color picker, colour converter, contrast checker, wcag contrast',
        'intro' => 'Type a colour in any format or use the picker. Every format updates together, with ready-to-copy CSS values, a tint and shade palette and an accessibility contrast check.',
        'updated' => '2026-12-12',
        'faq' => [
            ['How do I convert HEX to RGB?', 'Split the six hex digits into three pairs and convert each pair from base 16 to base 10. #2C56C9 becomes rgb(44, 86, 201).'],
            ['What contrast ratio do I need?', 'WCAG AA asks for at least 4.5:1 for normal text and 3:1 for large text. AAA asks for 7:1.'],
        ],
    ],

    /* -------------------------------------------------------------- text */
    'case-converter' => [
        'slug' => 'case-converter',
        'category' => 'Text Tools',
        'nav' => 'Case Converter',
        'title' => 'Case Converter - UPPER, lower, Title, camelCase & snake_case | Shehanly',
        'h1' => 'Case converter',
        'description' => 'Change text to UPPERCASE, lowercase, Title Case, Sentence case, camelCase, PascalCase, snake_case, kebab-case or CONSTANT_CASE in one click. Free, instant and private.',
        'keywords' => 'case converter, uppercase to lowercase, title case converter, sentence case, camelcase converter, snake case converter, change text case',
        'intro' => 'Paste your text and click a case. The result replaces the text so you can keep converting, and Copy puts it on your clipboard. Nothing is sent to a server.',
        'updated' => '2026-12-12',
        'faq' => [
            ['What is Title Case?', 'Every major word starts with a capital letter. Short words such as "a", "and", "of" and "the" stay lowercase unless they start the title.'],
            ['What is the difference between camelCase and PascalCase?', 'camelCase starts with a lowercase letter (userName); PascalCase capitalises the first letter too (UserName).'],
        ],
    ],

    'lorem-ipsum-generator' => [
        'slug' => 'lorem-ipsum-generator',
        'category' => 'Text Tools',
        'nav' => 'Lorem Ipsum Generator',
        'title' => 'Lorem Ipsum Generator - Placeholder Text Paragraphs & Words | Shehanly',
        'h1' => 'Lorem ipsum generator',
        'description' => 'Generate lorem ipsum placeholder text by paragraphs, sentences or words, optionally wrapped in HTML paragraph tags. Copy it in one click for mockups, themes and layouts.',
        'keywords' => 'lorem ipsum generator, lorem ipsum, placeholder text, dummy text generator, filler text, lipsum',
        'intro' => 'Choose how much filler text you need and whether it should start with the classic "Lorem ipsum dolor sit amet". Copy plain text or HTML straight into your design.',
        'updated' => '2026-12-12',
        'faq' => [
            ['What does lorem ipsum mean?', 'It is scrambled Latin adapted from Cicero\'s "De finibus bonorum et malorum" (45 BC). It looks like real text but has no meaning, so readers focus on the layout.'],
            ['Should I ship lorem ipsum to a live site?', 'No. Search engines treat it as thin content. Replace it with real copy before publishing.'],
        ],
    ],
];
