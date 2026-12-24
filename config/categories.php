<?php
/**
 * config/categories.php
 * ---------------------------------------------------------------------------
 * One entry per tool category, in the order they appear in the menu, on the
 * homepage and in the footer. Each category also gets its own hub page at
 * /<slug> (for example /image-tools), which lists its tools with a short
 * introduction. Hub pages give Google a clear topic page to rank for searches
 * like "free image tools" and keep every tool within two clicks of home.
 *
 * Keys are the exact 'category' values used in config/routes.php.
 * 'icon' is a key of wus_icon() in config/layout.php.
 */

return [
    'Document Converters' => [
        'slug' => 'pdf-tools',
        'icon' => 'doc',
        'nav' => 'PDF & Documents',
        'title' => 'Free PDF Tools - PDF to Word & Word to PDF, No Upload | Shehanly',
        'h1' => 'Free PDF and document tools',
        'description' => 'Free online PDF tools: convert PDF to editable Word and Word to PDF in seconds, with no watermark, no sign-up and no daily limit.',
        'intro' => 'Convert documents between PDF and Word without installing anything. Both converters run inside your browser, so your files are never uploaded.',
        'body' => [
            'PDF is the right format for sending a finished document, and Word is the right format for editing one. These converters move a file between the two while keeping headings, tables and images as close to the original as possible.',
        ],
        'faq' => [
            ['Are the PDF tools free?', 'Yes. There is no watermark, no sign-up and no daily limit tied to an account.'],
            ['Are my documents uploaded or stored?', 'No. Conversion happens in your browser, so your files never leave your device.'],
        ],
    ],

    'File Converters' => [
        'slug' => 'file-converters',
        'icon' => 'archive',
        'nav' => 'File Converters',
        'extra' => ['pdf-to-word', 'word-to-pdf', 'image-converter', 'merge-pdf', 'jpg-to-pdf', 'mov-to-mp4'], // also listed on this hub
        'title' => 'Free File Converters - RAR to ZIP, 7Z, Unzip & Create ZIP | Shehanly',
        'h1' => 'Free online file converters',
        'description' => 'Convert RAR and 7Z to ZIP, open ZIP and RAR files without software, create ZIP files, and convert PDF, Word and images. All free, all in your browser, nothing uploaded.',
        'intro' => 'Convert archives and documents without installing WinRAR, 7-Zip or Office. Every converter here runs inside your browser, so your files never leave your device.',
        'body' => [
            'ZIP is the one archive format that every computer and phone opens on its own, so most converters here turn RAR, 7Z, TAR and other archives into ZIP. The same section also links the PDF, Word and image converters.',
            'Looking for ZIP to RAR? No website can do it properly: creating RAR files needs WinRAR\'s own proprietary compressor, which only WinRAR is licensed to use. Keep ZIP for sharing, or use WinRAR on your own computer if you really need RAR.',
        ],
        'faq' => [
            ['Are the file converters free?', 'Yes. No sign-up, no watermark and no limit on the number of files.'],
            ['Are my files uploaded?', 'No. Every converter in this section runs in your browser, so your files stay on your device.'],
        ],
    ],

    'Mac Tools' => [
        'slug' => 'mac-tools',
        'icon' => 'laptop',
        'nav' => 'Mac & iPhone',
        'extra' => ['rar-to-zip', 'zip-extractor', 'pdf-to-word'], // handy on a Mac too
        'title' => 'Free Mac Tools - HEIC to JPG, Shortcuts, Symbols & More | Shehanly',
        'h1' => 'Free tools for Mac and iPhone users',
        'description' => 'Free online tools made for Mac and iPhone users: HEIC to JPG, Mac keyboard shortcuts with Windows equivalents, special characters, clean Mac ZIP files and an ICNS icon maker.',
        'intro' => 'Windows has a utility for everything; Macs often need an app from the App Store. These free tools fill the gaps in your browser, with nothing to install and nothing uploaded.',
        'body' => [
            'Convert iPhone photos for Windows users and websites, find the Mac version of a Windows shortcut, type special characters, send clean ZIP files and make proper Mac app icons. They also work on Windows, iPad and Android.',
            'Opening a RAR file on a Mac? macOS cannot do it without extra software, so the RAR to ZIP and Unzip tools are listed here too.',
        ],
        'faq' => [
            ['Do these tools work in Safari?', 'Yes. They work in Safari, Chrome, Firefox and Edge on macOS, and on iPhone and iPad.'],
            ['Do I need to install anything?', 'No. Everything runs in your browser and nothing is uploaded.'],
        ],
    ],

    'Image Tools' => [
        'slug' => 'image-tools',
        'icon' => 'image',
        'nav' => 'Image Tools',
        'extra' => ['heic-to-jpg'],
        'title' => 'Free Image Tools - Compress, Resize & Convert Images Online | Shehanly',
        'h1' => 'Free online image tools',
        'description' => 'Compress, resize and convert JPG, PNG and WebP images for free, right in your browser. No upload, no watermark and no sign-up.',
        'intro' => 'Make photos smaller, change their dimensions or switch their format. Every image tool runs inside your browser, so your pictures never leave your device.',
        'body' => [
            'Large images are the most common reason a website feels slow and an upload form says "file too large". Resize first, then compress, and pick WebP when the destination supports it for the smallest files.',
        ],
        'faq' => [
            ['Do the image tools upload my photos?', 'No. All processing uses your browser\'s built-in canvas, so nothing is uploaded.'],
            ['Which formats are supported?', 'JPG, PNG and WebP in and out, plus GIF, BMP and any other format your browser can open as input.'],
        ],
    ],

    'Audio & Video' => [
        'slug' => 'audio-video-tools',
        'icon' => 'media',
        'nav' => 'Audio & Video',
        'title' => 'Free Audio & Video Tools - MOV to MP4, MP3 Converter & Cutter | Shehanly',
        'h1' => 'Free audio and video tools',
        'description' => 'Convert MOV to MP4, convert audio to MP3 or WAV, trim songs and voice notes, and pull the sound out of videos. Free, in your browser, nothing uploaded.',
        'intro' => 'Convert and trim audio and video without installing a converter app. Your recordings are processed on your own device, so they stay private.',
        'body' => [
            'Most free online converters upload your videos to a server. These tools run ffmpeg and the MP3 encoder inside your browser instead, so even long or private recordings never leave your computer or phone.',
            'Use them to make iPhone videos playable on Windows and websites, turn a voice note into an MP3, make a ringtone, or save the soundtrack of a video.',
        ],
        'faq' => [
            ['Is there a file size limit?', 'Up to about 1.5 GB for video and 500 MB for audio, depending on your device\'s memory.'],
            ['Are my videos uploaded?', 'No. Conversion happens in your browser.'],
        ],
    ],

    'Device Tests' => [
        'slug' => 'device-tests',
        'icon' => 'device',
        'nav' => 'Device Tests',
        'title' => 'Free Device Tests - Keyboard, Mic, Webcam, Screen & Speakers | Shehanly',
        'h1' => 'Free online device tests',
        'description' => 'Test your keyboard, mouse, microphone, webcam, speakers, touch screen, monitor and game controller in the browser. Nothing to install, nothing recorded.',
        'intro' => 'Find out in a minute if something is broken, before a call, before you buy a used device or before you pay for a repair.',
        'body' => [
            'Every test runs inside your browser and talks only to your own hardware. The camera and microphone are used only after you allow them, and the picture and sound stay on your device.',
            'Buying a second-hand laptop? Run the keyboard, dead pixel, webcam, microphone and speaker tests. For a phone, start with the touch screen and dead pixel tests.',
        ],
        'faq' => [
            ['Do I have to install anything?', 'No. The tests use functions that are already in Chrome, Edge, Firefox and Safari.'],
            ['Can the site see my camera or hear my microphone?', 'No. Your browser shows them to you directly. Nothing is uploaded or saved unless you download it yourself.'],
        ],
    ],

    'Calculators' => [
        'slug' => 'calculators',
        'icon' => 'calc',
        'nav' => 'Calculators',
        'title' => 'Free Online Calculators - Loan EMI, Percentage & Age | Shehanly',
        'h1' => 'Free online calculators',
        'description' => 'Everyday calculators that show their working: loan EMI with a repayment schedule, percentage and discount, and exact age in years, months and days.',
        'intro' => 'Quick answers to everyday number questions, with the formula shown so you can check the result. Everything is calculated in your browser.',
        'body' => [
            'Looking for UAE-specific calculators? The VAT and end-of-service gratuity calculators are in the UAE tools section.',
        ],
        'faq' => [
            ['Are the calculators accurate?', 'They use the standard formulas and round only for display. For loans and tax, treat the result as an estimate and confirm the final figure with your bank or accountant.'],
            ['Is my data saved?', 'No. Nothing you type is stored or sent anywhere.'],
        ],
    ],

    'UAE Tools' => [
        'slug' => 'uae-tools',
        'icon' => 'flag',
        'nav' => 'UAE Tools',
        'extra' => ['loan-calculator', 'salary-certificate-generator', 'noc-letter-generator', 'experience-certificate-generator', 'resignation-letter-generator', 'payslip-generator'], // listed on the hub too, although its category is Calculators
        'title' => 'UAE Tools - Gratuity, DEWA, Rent, Overtime & VAT Calculators | Shehanly',
        'h1' => 'Free UAE tools and calculators',
        'description' => 'Free tools for the UAE: final settlement, gratuity, leave salary, overtime, Dubai rent increase, DEWA bill, debt burden ratio, VAT, prayer times and currency rates.',
        'intro' => 'Practical tools for people who live, work or run a business in the UAE. Every calculation shows its working and runs privately in your browser.',
        'body' => [
            'The VAT calculator uses the 5% standard rate, and the gratuity calculator follows Federal Decree-Law No. 33 of 2021 for private-sector employees. The loan EMI calculator defaults to AED and supports both reducing and flat rates, which UAE banks commonly quote.',
            'Leaving a job? Start with the final settlement calculator, which adds gratuity, unpaid salary, unused leave and notice pay together. Renewing a tenancy in Dubai? The rent increase calculator applies the limits of Decree No. 43 of 2013. HR letters such as the salary certificate, NOC and experience certificate are listed here too.',
        ],
        'faq' => [
            ['Are these official government calculators?', 'No. They are free estimate tools. Check important figures with MOHRE, the Federal Tax Authority, your employer or your bank.'],
            ['Do they work for Dubai, Abu Dhabi and the other emirates?', 'Yes. VAT and the labour law apply across all seven emirates. Some free zones have their own employment rules.'],
        ],
    ],

    'Developer Utilities' => [
        'slug' => 'developer-tools',
        'icon' => 'code',
        'nav' => 'Developer Tools',
        'title' => 'Free Developer Tools - JSON, JWT, UUID, Timestamp & Color | Shehanly',
        'h1' => 'Free online developer tools',
        'description' => 'Browser-based developer utilities: JSON formatter, JWT decoder, URL encoder, UUID generator, Unix timestamp converter and HEX/RGB color converter. Nothing leaves your machine.',
        'intro' => 'Small, fast utilities for everyday development work. They run entirely client-side, so it is safe to paste tokens and payloads you would not paste into a random website.',
        'body' => [
            'Every developer tool here can be verified as client-side: open your browser\'s Network tab while using it and you will see no requests carrying your input.',
        ],
        'faq' => [
            ['Is it safe to paste API responses and tokens?', 'These tools run in your browser and do not send your input anywhere. Still, rotate any production secret that has been pasted outside your own systems.'],
            ['Do the tools work offline?', 'Once a page has loaded, the developer tools keep working without a connection.'],
        ],
    ],

    'Text Tools' => [
        'slug' => 'text-tools',
        'icon' => 'text',
        'nav' => 'Text Tools',
        'title' => 'Free Text Tools - Word Counter, Case Converter & Lorem Ipsum | Shehanly',
        'h1' => 'Free online text tools',
        'description' => 'Count words and reading time, change text case to UPPER, lower, Title or camelCase, and generate lorem ipsum placeholder text. Free and private.',
        'intro' => 'Tools for writers, students, marketers and developers who work with text all day. Your text stays in your browser.',
        'body' => [
            'Check an essay against a word limit, fix a heading typed in capitals, or fill a design mockup with placeholder copy, all without signing up.',
        ],
        'faq' => [
            ['Is my text stored?', 'No. Text tools run entirely in your browser and nothing is saved.'],
            ['Do they support languages other than English?', 'Yes. Word counting and case conversion use Unicode rules, so accented and non-Latin scripts work.'],
        ],
    ],

    'Business & Daily Tools' => [
        'slug' => 'everyday-tools',
        'icon' => 'case',
        'nav' => 'Everyday Tools',
        'title' => 'Free Everyday Tools - QR Code, Barcode & Password Generator | Shehanly',
        'h1' => 'Free everyday business tools',
        'description' => 'Generate QR codes for links and WiFi, print-ready barcodes and strong passwords for free. No sign-up and no watermark.',
        'intro' => 'Generators that small businesses, shops and offices use every week. Codes and passwords are created in your browser.',
        'body' => [
            'QR codes and barcodes made here are static: they never expire and do not route through a tracking link, so they keep working for as long as the destination does.',
        ],
        'faq' => [
            ['Do the QR codes expire?', 'No. They encode your content directly, so there is no redirect service that could stop working.'],
            ['Can I use the codes commercially?', 'Yes, on menus, packaging, flyers and anywhere else.'],
        ],
    ],

    'InfoSec Tools' => [
        'slug' => 'security-tools',
        'icon' => 'shield',
        'nav' => 'Security Tools',
        'title' => 'Free Security Tools - Hash Generator, Base64 & DNS Lookup | Shehanly',
        'h1' => 'Free online security tools',
        'description' => 'Security helpers for everyday checks: MD5, SHA-1, SHA-256 and SHA-512 hashes, Base64 encode and decode, and DNS and IP lookups.',
        'intro' => 'Verify downloads, inspect encoded data and look up domains without installing command-line tools.',
        'body' => [
            'Hashing and Base64 run in your browser. DNS and IP lookups go through a protected server endpoint because browsers cannot query DNS directly.',
        ],
        'faq' => [
            ['Is Base64 a form of encryption?', 'No. Base64 is an encoding anyone can reverse. Never use it to protect secrets.'],
            ['Which hash should I use to verify a download?', 'Use whichever hash the publisher lists, usually SHA-256.'],
        ],
    ],

    'Privacy & Communication' => [
        'slug' => 'privacy-tools',
        'icon' => 'mail',
        'nav' => 'Privacy Tools',
        'title' => 'Free Privacy Tools - Temporary Disposable Email | Shehanly',
        'h1' => 'Free privacy tools',
        'description' => 'Protect your real inbox with a free temporary email address that receives messages for 10 minutes and then disappears.',
        'intro' => 'Keep your real email address away from sign-up forms, downloads and one-off verifications.',
        'body' => [
            'A disposable address is ideal for anything you do not want to hear from again. Never use one for banking, government services or accounts you need to recover later.',
        ],
        'faq' => [
            ['Is temporary email legal?', 'Yes. It is a normal privacy tool. Some websites block disposable domains.'],
            ['Can I send email from it?', 'No. The inbox only receives messages.'],
        ],
    ],

    'AI Tools' => [
        'slug' => 'ai-tools',
        'icon' => 'ai',
        'nav' => 'AI Tools',
        'title' => 'Free AI Tools - Writer, Grammar Checker, Summarizer & More | Shehanly',
        'h1' => 'Free AI tools',
        'description' => 'Free AI tools for everyday work: email writer, grammar checker, paraphraser, product descriptions, ad copy, blog outlines, business names, summaries and code explanations. No sign-up.',
        'intro' => 'AI helpers for writing, checking and understanding text. Your request goes to this site\'s own server, which adds the AI key there, so no key is ever in your browser and nothing is stored.',
        'body' => [
            'AI output can be wrong. Use the summaries and explanations as a starting point, and check anything important against the original.',
        ],
        'faq' => [
            ['Are the AI tools free?', 'Yes, with a fair-use limit per minute to keep the service available for everyone.'],
            ['Is my text used for training?', 'Shehanly does not store your text. Avoid pasting confidential material into any AI tool.'],
        ],
    ],
    'Marketing Tools' => [
        'slug' => 'marketing-tools',
        'icon' => 'horn',
        'nav' => 'Marketing Tools',
        'title' => 'Free Marketing Tools - UTM Builder, ROAS, CPM & Meta Tags | Shehanly',
        'h1' => 'Free marketing tools',
        'description' => 'Free calculators and generators for marketers and small businesses: UTM links, ROAS, CPM and CPC, conversion rate, customer lifetime value and SEO meta tags.',
        'intro' => 'The numbers and links I use every week when running ads and campaigns for clients. Everything is calculated in your browser.',
        'body' => [
            'Start with the UTM builder so every link you share can be tracked, then use the ROAS and CPM calculators to see which campaigns are worth more budget.',
        ],
        'faq' => [
            ['Do I need an account?', 'No. Every marketing tool is free and works without signing up.'],
            ['Are my campaign numbers saved?', 'No. They stay in your browser and are not sent anywhere.'],
        ],
    ],

    'Social Media Tools' => [
        'slug' => 'social-media-tools',
        'icon' => 'heart',
        'nav' => 'Social Media Tools',
        'title' => 'Free Social Media Tools - Hashtags, Bios, Fonts & Image Sizes | Shehanly',
        'h1' => 'Free social media tools',
        'description' => 'Free tools for Instagram, TikTok, YouTube, Facebook and LinkedIn: hashtag and bio generators, fancy fonts, character counter, engagement rate and image resizer.',
        'intro' => 'Tools I built while managing social media accounts for restaurants and small businesses in the UAE. Use them for your own pages or for clients.',
        'body' => [
            'Posting is easier with a routine: size the image, write the caption, check the length, add a few relevant hashtags, then measure engagement and repeat what works.',
        ],
        'faq' => [
            ['Do these tools post for me?', 'No. They help you prepare posts. You still publish from the app or your scheduling tool.'],
            ['Are the AI generators free?', 'Yes, with a fair-use limit per minute.'],
        ],
    ],

    'Unit Converters' => [
        'slug' => 'unit-converters',
        'icon' => 'ruler',
        'nav' => 'Unit Converters',
        'title' => 'Free Unit Converters - Length, Weight, Area, Temperature | Shehanly',
        'h1' => 'Free unit converters',
        'description' => 'Two-way unit converters for length, weight, volume, area, temperature, speed, data, energy, pressure and cooking, each with its formula and a table.',
        'intro' => 'Pick the two units you have and type a number. Every converter works in both directions and shows how the answer was found.',
        'body' => [],
        'faq' => [
            ['Are these tools free?', 'Yes. There is no sign-up, no watermark and no daily limit.'],
            ['Is my data private?', 'Yes. These tools run in your browser, so what you type or open stays on your device.'],
        ],
    ],

    'Student Tools' => [
        'slug' => 'student-tools',
        'icon' => 'cap',
        'nav' => 'Student Tools',
        'title' => 'Free Student Tools - Flashcards, Citations, Practice | Shehanly',
        'h1' => 'Free study tools for students',
        'description' => 'Flashcards, quizzes, citation generators, study planner, timetable, periodic table, graphing calculator and practice drills. Free for every student.',
        'intro' => 'Everything here is made to save study time: remember facts, check your work, plan the weeks before an exam and format references. No account is needed.',
        'body' => [],
        'faq' => [
            ['Are these tools free?', 'Yes. There is no sign-up, no watermark and no daily limit.'],
            ['Is my data private?', 'Yes. These tools run in your browser, so what you type or open stays on your device.'],
        ],
    ],

    'Math Calculators' => [
        'slug' => 'math-calculators',
        'icon' => 'sigma',
        'nav' => 'Math',
        'title' => 'Free Math Calculators - Fractions, Percent, Algebra | Shehanly',
        'h1' => 'Free math calculators',
        'description' => 'Scientific, fraction, percentage, average, quadratic, triangle, matrix and geometry calculators with clear answers.',
        'intro' => 'From quick percentages to matrices, these calculators show the answer as you type, and the formula where it helps.',
        'body' => [],
        'faq' => [
            ['Are these tools free?', 'Yes. There is no sign-up, no watermark and no daily limit.'],
            ['Is my data private?', 'Yes. These tools run in your browser, so what you type or open stays on your device.'],
        ],
    ],

    'Finance Calculators' => [
        'slug' => 'finance-calculators',
        'icon' => 'coin',
        'nav' => 'Money & Tax',
        'title' => 'Free Finance Calculators - EMI, Loan, VAT, Savings | Shehanly',
        'h1' => 'Free finance calculators',
        'description' => 'EMI, loan, savings, salary, discount, profit and fee calculators, plus VAT and GST for 32 countries.',
        'intro' => 'Check a loan, a price, a salary or a tax before you decide. Results are estimates to help you plan, not financial advice.',
        'body' => [],
        'faq' => [
            ['Are these tools free?', 'Yes. There is no sign-up, no watermark and no daily limit.'],
            ['Is my data private?', 'Yes. These tools run in your browser, so what you type or open stays on your device.'],
        ],
    ],

    'Health Calculators' => [
        'slug' => 'health-calculators',
        'icon' => 'pulse',
        'nav' => 'Health & Fitness',
        'title' => 'Free Health Calculators - BMI, Due Date, Pace | Shehanly',
        'h1' => 'Free health and fitness calculators',
        'description' => 'BMI, BMR, body fat, heart rate zones, due date, ovulation, sleep and running pace calculators for adults.',
        'intro' => 'Quick estimates from well-known formulas. They are a general guide and cannot replace a doctor.',
        'body' => [],
        'faq' => [
            ['Are these tools free?', 'Yes. There is no sign-up, no watermark and no daily limit.'],
            ['Is my data private?', 'Yes. These tools run in your browser, so what you type or open stays on your device.'],
        ],
    ],

    'Science Calculators' => [
        'slug' => 'science-calculators',
        'icon' => 'flask',
        'nav' => 'Science & Electrical',
        'title' => 'Free Science Calculators - Ohm\'s Law, Molar Mass | Shehanly',
        'h1' => 'Free science and electrical calculators',
        'description' => 'Ohm\'s law, watts to amps, voltage drop, molar mass, density, force and other physics and chemistry calculators.',
        'intro' => 'Useful for homework, lab work and planning electrical jobs. Real wiring must follow local rules and a licensed electrician.',
        'body' => [],
        'faq' => [
            ['Are these tools free?', 'Yes. There is no sign-up, no watermark and no daily limit.'],
            ['Is my data private?', 'Yes. These tools run in your browser, so what you type or open stays on your device.'],
        ],
    ],

    'Home & DIY' => [
        'slug' => 'home-diy-calculators',
        'icon' => 'hammer',
        'nav' => 'Home & DIY',
        'title' => 'Free Home and DIY Calculators - Concrete, AC, Fuel | Shehanly',
        'h1' => 'Free home and DIY calculators',
        'description' => 'Concrete, bricks, flooring, AC size, water tank, curtain, tyre and recipe calculators for everyday jobs.',
        'intro' => 'Work out how much to buy before you go to the shop.',
        'body' => [],
        'faq' => [
            ['Are these tools free?', 'Yes. There is no sign-up, no watermark and no daily limit.'],
            ['Is my data private?', 'Yes. These tools run in your browser, so what you type or open stays on your device.'],
        ],
    ],

    'Time & Date' => [
        'slug' => 'time-date-tools',
        'icon' => 'clock',
        'nav' => 'Time & Date',
        'title' => 'Free Timers, World Time and Date Calculators | Shehanly',
        'h1' => 'Free time and date tools',
        'description' => 'Online timers, stopwatch, Pomodoro, countdowns, time zone converters and date calculators.',
        'intro' => 'Start a timer, count the days to an event or find a good hour to call another country.',
        'body' => [],
        'faq' => [
            ['Are these tools free?', 'Yes. There is no sign-up, no watermark and no daily limit.'],
            ['Is my data private?', 'Yes. These tools run in your browser, so what you type or open stays on your device.'],
        ],
    ],

    'Generators & Pickers' => [
        'slug' => 'generators',
        'icon' => 'dice',
        'nav' => 'Generators & Pickers',
        'title' => 'Free Random Pickers, QR Codes and Generators | Shehanly',
        'h1' => 'Free generators and random pickers',
        'description' => 'Random numbers, names, dice and wheels, QR codes for WiFi and contacts, passphrases and simple lists.',
        'intro' => 'Fair picks for games, classes and giveaways, plus QR codes that never expire.',
        'body' => [],
        'faq' => [
            ['Are these tools free?', 'Yes. There is no sign-up, no watermark and no daily limit.'],
            ['Is my data private?', 'Yes. These tools run in your browser, so what you type or open stays on your device.'],
        ],
    ],

];
