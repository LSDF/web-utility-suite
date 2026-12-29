<?php
/**
 * config/routes.php
 * ---------------------------------------------------------------------------
 * Single source of truth for the whole application.
 *
 * - index.php uses it to render per-URL <title>, meta description and OG tags
  * - sidebar is generated from the "category" of every entry
  * - sitemap.php walks it to build /sitemap.xml
  * - the JSON copy is handed to the browser so the SPA router can swap the
  *   metadata on history.pushState() without another round trip.
  *
  * Every entry is either a "tool" (default, mounts a JS module into
  * #tool-root) or a static "page" (type => 'page', rendered from the
  * "body" paragraphs instead, e.g. About / Contact / Privacy Policy).
  *
  * Add a tool here + one JS module in /assets/js/tools and it is fully wired.
  */

$wusRoutes = [
    
        /* ----------------------------------------------------------------- */
        /* Landing page                                                       */
        /* ----------------------------------------------------------------- */
        'home' => [
            'slug' => '',
            'category' => null,
            'nav' => 'Home',
            /* {n} = number of tools, {client} = tools that run fully in the browser, {server} = the rest. index.php fills them in. */
            'title' => 'Shehanly - {n} Free Online Tools: PDF, Image, Calculators & Dev',
            'h1' => 'Free online tools. Type it, drop it, done.',
            'description' => '{n} free online tools in one place: PDF to Word, image compressor, QR codes, loan EMI and percentage calculators, JSON formatter, UAE VAT and gratuity calculators and more. Private, fast and no sign-up.',
            'keywords' => 'free online tools, shehanly, image compressor, pdf to word, calculators, developer tools, uae vat calculator',
            'intro' => 'Ask for an answer, drop a file or type the name of a tool. No account, and most tools keep your files on your own device.',
            'body' => [
                'Most tool directories bury a handful of useful utilities under pop-ups, forced sign-ups and heavy scripts. Shehanly is built the other way round: {client} of the {n} tools run entirely inside your browser tab, and the {server} that need a server go through a small PHP layer so no third-party API key ever reaches your browser.',
                'Tools are grouped into PDF and Word converters, image tools, calculators, UAE tools, developer utilities, text tools, everyday generators, security helpers and AI assistants. New tools are added based on what people actually search for and ask about.',
            ],
            'faq' => [
                ['Is Shehanly free to use?', 'Yes. Every tool is free, with no usage caps tied to an account, because there are no accounts.'],
                ['Do I need to sign up or log in?', 'No. None of the {n} tools require registration, an email address or a password.'],
                ['Is my data uploaded to a server?', 'Only for the {server} tools that need one: temporary email, DNS lookup and the two AI tools. The other {client}, including the PDF and Word converters, the image tools and the calculators, run entirely in your browser.'],
                ['How do you keep the site free?', 'Through light, clearly labelled advertising rather than subscriptions or paywalls. Ads are kept away from the tools themselves.'],
                ['Can I request a new tool?', 'Yes, use the Contact page to suggest one. Requests that solve a common, specific problem are the most likely to get built.'],
            ],
        ],
    
        /* ----------------------------------------------------------------- */
        /* 1. Document converters (server)                                */
        /* ----------------------------------------------------------------- */
        'pdf-to-word' => [
            'slug' => 'pdf-to-word',
            'category' => 'Document Converters',
            'nav' => 'PDF to Word',
            'title' => 'PDF to Word Converter - Free, Private, No Upload | Shehanly',
            'h1' => 'PDF to Word converter',
            'description' => 'Convert PDF to an editable Word (.docx) file free, right in your browser. Keeps headings, paragraphs, bold and italic. No upload, no sign-up, no watermark, no size limit worth worrying about.',
            'keywords' => 'pdf to word, pdf to docx, convert pdf to word, pdf to word converter free, pdf to editable word, convert pdf without uploading',
            'intro' => 'Choose a PDF and download an editable .docx a few seconds later. The conversion happens inside your browser tab, so your document never leaves your device. Headings, paragraphs, bold, italic and fonts carry over, and scanned pages come through as pictures.',
            'updated' => '2026-12-12',
            'faq' => [
                ['Is there a file size limit?', 'You can convert PDFs up to 100 MB. Very large files depend on your device\'s memory, and most documents convert in a few seconds.'],
                ['Are my files uploaded or stored?', 'No. The PDF is read and converted by your own browser. Nothing is sent to Shehanly or anyone else, so nothing can be stored.'],
            ],
        ],

        'word-to-pdf' => [
            'slug' => 'word-to-pdf',
            'category' => 'Document Converters',
            'nav' => 'Word to PDF',
            'title' => 'Word to PDF Converter - DOCX to PDF Free, No Upload | Shehanly',
            'h1' => 'Word to PDF converter',
            'description' => 'Convert a Word .docx file to PDF free in your browser. Keeps headings, lists, tables, bold, italic and pictures, works for Arabic and every other language, A4 or US Letter. No upload, no watermark.',
            'keywords' => 'word to pdf, docx to pdf, convert word to pdf, word to pdf converter free, convert docx to pdf without uploading',
            'intro' => 'Choose a .docx file, pick A4 or Letter, and download the PDF. The document is converted inside your browser tab, so it never leaves your device. Need text you can search and copy? Choose Selectable text and save from your browser\'s print dialog.',
            'updated' => '2026-12-12',
            'faq' => [
                ['Do you add a watermark?', 'No. The PDF contains only your document.'],
                ['Which formats are accepted?', 'Word .docx files. For an older .doc, .odt or .rtf file, open it in Word, Google Docs or LibreOffice and save it as .docx first.'],
            ],
        ],

        /* ----------------------------------------------------------------- */
        /* 2. Privacy & communication                                        */
        /* ----------------------------------------------------------------- */
        'temp-mail' => [
            'slug' => 'temp-mail',
            'category' => 'Privacy & Communication',
            'nav' => 'Temp Mail Generator',
            'title' => '10 Minute Temporary Email Generator - Disposable Inbox',
            'h1' => '10 minute temporary email',
            'description' => 'Generate a disposable email address that self destructs after 10 minutes. Receive confirmation links without giving away your real inbox or your personal data.',
            'keywords' => 'temp mail generator, temp mail, temporary email, disposable email, 10 minute mail, throwaway inbox',
            'intro' => 'Create a throwaway inbox, use it for a signup or a download link, and let it expire. Messages are polled through our server so the upstream mail provider never sees your IP address.',
            'faq' => [
                ['How long does the address live?', 'Ten minutes by default. Press Extend to add another ten minutes while the tab is open.'],
                ['Can I send mail from it?', 'No. Disposable inboxes are receive only, which is what keeps them abuse resistant.'],
            ],
        ],
    
        /* ----------------------------------------------------------------- */
        /* 3. Ethical hacking & InfoSec                                      */
        /* ----------------------------------------------------------------- */
        'base64' => [
            'slug' => 'base64',
            'category' => 'InfoSec Tools',
            'nav' => 'Base64 Encode / Decode',
            'title' => 'Base64 Encoder and Decoder Online - UTF-8 Safe',
            'h1' => 'Base64 encoder and decoder',
            'description' => 'Encode text to Base64 or decode Base64 back to plain text instantly in your browser. Full UTF-8 support, URL safe alphabet option, and nothing is ever uploaded.',
            'keywords' => 'base64 encode, base64 decode, base64 converter, url safe base64',
            'intro' => 'Base64 represents binary data with 64 printable ASCII characters. It is used in data URIs, HTTP basic auth, JWT segments and email attachments. This tool runs entirely on the client with TextEncoder, so payloads never leave the tab.',
            'faq' => [
                ['Is Base64 encryption?', 'No. It is an encoding, fully reversible by anyone. Never use it to protect secrets.'],
                ['What is URL safe Base64?', 'A variant that swaps + and / for - and _ so the value can sit in a query string.'],
            ],
        ],
    
        'hash-generator' => [
            'slug' => 'hash-generator',
            'category' => 'InfoSec Tools',
            'nav' => 'Hash Generator',
            'title' => 'MD5 & SHA-256 Hash Generator Online - Free Checksum Tool',
            'h1' => 'Hash generator (MD5, SHA-1, SHA-256, SHA-512)',
            'description' => 'Generate MD5, SHA-1, SHA-256 and SHA-512 hashes from any text or file directly in your browser using the Web Crypto API. Ideal for checksum verification and CTF work.',
            'keywords' => 'md5 generator, sha256 hash, checksum tool, online hash calculator',
            'intro' => 'SHA family digests are produced with the native Web Crypto API, and MD5 is computed with a compact bundled implementation because browsers deliberately refuse to expose it.',
            'faq' => [
                ['Is MD5 still safe?', 'Only for non security checksums. MD5 and SHA-1 are both broken for collision resistance.'],
                ['Can I hash a file?', 'Yes, drop a file in and it is read with FileReader and hashed locally.'],
            ],
        ],
    
        'ip-dns-lookup' => [
            'slug' => 'ip-dns-lookup',
            'category' => 'InfoSec Tools',
            'nav' => 'IP & DNS Lookup',
            'title' => 'IP Address & DNS Record Lookup - A, AAAA, MX, TXT, NS',
            'h1' => 'IP address and DNS record lookup',
            'description' => 'Look up A, AAAA, CNAME, MX, TXT, NS, SOA and CAA records for any domain, plus geolocation and ASN data for any IP address. Powered by a server side PHP resolver.',
            'keywords' => 'dns lookup, mx record checker, ip lookup, whois, nslookup online',
            'intro' => 'Queries are resolved by PHP on the server (dns_get_record with a DNS over HTTPS fallback), which means you see what a public resolver sees rather than what your own ISP cached.',
            'faq' => [
                ['Why do results differ from my terminal?', 'Propagation. Authoritative changes can take up to the TTL of the old record to reach every resolver.'],
                ['Can I look up private ranges?', 'No. RFC1918 and loopback addresses are rejected by the proxy to prevent SSRF.'],
            ],
        ],
    
        /* ----------------------------------------------------------------- */
        /* 4. Developer utilities                                            */
        /* ----------------------------------------------------------------- */
        'json-formatter' => [
            'slug' => 'json-formatter',
            'category' => 'Developer Utilities',
            'nav' => 'JSON Formatter',
            'title' => 'JSON Formatter, Validator & Minifier Online - Free',
            'h1' => 'JSON formatter and validator',
            'description' => 'Beautify, minify and validate JSON with precise error positions, sorting and a collapsible tree view. Everything runs client side, so private payloads stay on your machine.',
            'keywords' => 'json formatter, json validator, json beautifier, json minify',
            'intro' => 'Paste any JSON document to pretty print it with two or four space indentation, minify it for production, sort keys alphabetically, or jump straight to the line and column of a syntax error.',
            'faq' => [
                ['Does it support JSONC or trailing commas?', 'Strict JSON only, matching JSON.parse, so what validates here validates in your runtime.'],
                ['Is my data uploaded?', 'Never. The parser is the browser built in JSON engine.'],
            ],
        ],
    
        'url-encoder' => [
            'slug' => 'url-encoder',
            'category' => 'Developer Utilities',
            'nav' => 'URL Encode / Decode',
            'title' => 'URL Encoder and Decoder Online - Percent Encoding Tool',
            'h1' => 'URL encoder and decoder',
            'description' => 'Percent encode or decode URLs, query strings and form components online. Choose between encodeURI and encodeURIComponent semantics and inspect every parsed query parameter.',
            'keywords' => 'url encode, url decode, percent encoding, query string parser',
            'intro' => 'Switch between whole URL escaping and component escaping, then use the query inspector to see each key and value decoded into a readable table.',
            'faq' => [
                ['encodeURI or encodeURIComponent?', 'Use encodeURI for a complete address and encodeURIComponent for a single parameter value.'],
                ['Why did my plus sign become a space?', 'Legacy form encoding treats + as a space. Toggle the form encoding option to reproduce it.'],
            ],
        ],
    
        'jwt-decoder' => [
            'slug' => 'jwt-decoder',
            'category' => 'Developer Utilities',
            'nav' => 'JWT Decoder',
            'title' => 'JWT Decoder Online - Inspect JSON Web Token Header & Payload',
            'h1' => 'JWT (JSON Web Token) decoder',
            'description' => 'Decode the header and payload of any JSON Web Token in your browser, with human readable exp, iat and nbf timestamps and a live expiry warning. Tokens are never transmitted.',
            'keywords' => 'jwt decoder, decode json web token, jwt debugger, jwt payload',
            'intro' => 'Paste a token to split it into header, payload and signature. Registered claims such as exp, iat, nbf and aud are rendered as local dates so you can spot an expired session immediately.',
            'faq' => [
                ['Does it verify the signature?', 'No. Verification needs your secret or public key, and we will never ask you to paste a signing key into a website.'],
                ['Is my token sent anywhere?', 'No. Decoding is pure JavaScript in your tab.'],
            ],
        ],
    
        /* ----------------------------------------------------------------- */
        /* 5. Day-to-day & business                                          */
        /* ----------------------------------------------------------------- */
        'qr-generator' => [
            'slug' => 'qr-generator',
            'category' => 'Business & Daily Tools',
            'nav' => 'QR Code Generator',
            'title' => 'QR Code Generator - Download PNG or SVG, No Watermark',
            'h1' => 'QR code generator',
            'description' => 'Create a QR code from any URL, text, phone number or WiFi credential and download it as a transparent PNG or an infinitely scalable SVG. Free, unlimited and watermark free.',
            'keywords' => 'qr code generator, free qr code, qr png, qr svg download',
            'intro' => 'Pick the size, margin, foreground and background colours and the error correction level, then export a raster PNG for social posts or a vector SVG for print. Generation uses qrcode.js in the browser, so there are zero server costs and zero tracking.',
            'faq' => [
                ['Do the codes expire?', 'No. These are static QR codes, the data is encoded in the image itself, so they work forever.'],
                ['Which error correction level should I use?', 'Level H survives about 30 percent damage and is the right choice for printed material or logos.'],
            ],
        ],
    
        'barcode-generator' => [
            'slug' => 'barcode-generator',
            'category' => 'Business & Daily Tools',
            'nav' => 'Barcode Generator',
            'title' => 'Barcode Generator Online - EAN-13, UPC, CODE128, ITF',
            'h1' => 'Barcode generator',
            'description' => 'Generate CODE128, CODE39, EAN-13, EAN-8, UPC, ITF-14, MSI and Pharmacode barcodes and download them as PNG or SVG. Built on JsBarcode and runs entirely in your browser.',
            'keywords' => 'barcode generator, ean 13 generator, code128, upc barcode maker',
            'intro' => 'Choose a symbology, type the value, and the barcode is drawn live with a checksum validation warning if the value does not match the format rules.',
            'faq' => [
                ['Which format do retailers use?', 'EAN-13 outside North America and UPC-A inside it. Both need a valid check digit.'],
                ['Can I print these?', 'Yes, export the SVG for lossless printing at any label size.'],
            ],
        ],
    
        'word-counter' => [
            'slug' => 'word-counter',
            'category' => 'Text Tools',
            'nav' => 'Word & Reading Time',
            'title' => 'Word Counter, Character Counter & Reading Time Calculator',
            'h1' => 'Word, character and reading time counter',
            'description' => 'Count words, characters with and without spaces, sentences, paragraphs and unique words, plus estimated reading and speaking time. Live, offline and free.',
            'keywords' => 'word counter, character count, reading time calculator, text statistics',
            'intro' => 'Type or paste your draft to see live statistics, keyword density and an estimated reading time at 200, 250 or 300 words per minute, which is handy for blog posts and conference talks.',
            'faq' => [
                ['What reading speed do you assume?', 'Two hundred and thirty words per minute by default, adjustable in the panel.'],
                ['Does it count in other languages?', 'Yes. Word splitting uses Unicode aware boundaries.'],
            ],
        ],
    
        'password-generator' => [
            'slug' => 'password-generator',
            'category' => 'Business & Daily Tools',
            'nav' => 'Password Generator',
            'title' => 'Secure Password Generator - Cryptographically Random',
            'h1' => 'Secure password generator',
            'description' => 'Generate strong random passwords and passphrases with crypto.getRandomValues, with live entropy scoring in bits and an estimated offline cracking time. Nothing is logged.',
            'keywords' => 'password generator, random password, strong password, passphrase generator',
            'intro' => 'Randomness comes from the CSPRNG built into your browser, never from Math.random. Choose a character password or a memorable diceware style passphrase and watch the entropy update as you tune the options.',
            'faq' => [
                ['How many bits of entropy are enough?', 'Aim for at least 75 bits for accounts that matter and 100 or more for master passwords.'],
                ['Are generated passwords sent to a server?', 'No. There is no network request anywhere in this tool.'],
            ],
        ],
    
        /* ----------------------------------------------------------------- */
        /* 5b. UAE tools (client side)                                       */
        /* ----------------------------------------------------------------- */
        'uae-vat-calculator' => [
            'slug' => 'uae-vat-calculator',
            'category' => 'UAE Tools',
            'nav' => 'UAE VAT Calculator',
            'title' => 'UAE VAT Calculator 2026 - Add or Remove 5% VAT in AED | Shehanly',
            'h1' => 'UAE VAT calculator (5%)',
            'description' => 'Add 5% UAE VAT to a price or remove it from a VAT-inclusive amount in seconds. Shows net, VAT and gross in AED, handles multiple line items and runs entirely in your browser.',
            'keywords' => 'uae vat calculator, vat calculator uae, 5% vat calculator, remove vat uae, vat inclusive calculator aed, dubai vat calculator',
            'intro' => 'Type an amount, choose whether it already includes VAT, and see the net amount, the 5% VAT and the total instantly. Add several line items to check a whole invoice or quotation.',
            'faq' => [
                ['What is the VAT rate in the UAE?', 'The standard VAT rate in the UAE is 5%. Some supplies, such as certain exports, international transport and some education and healthcare, are zero-rated or exempt.'],
                ['How do I remove VAT from a price that includes it?', 'Divide the VAT-inclusive amount by 1.05 to get the net price. The VAT is the difference, or the inclusive amount multiplied by 5 and divided by 105.'],
            ],
        ],

        'uae-gratuity-calculator' => [
            'slug' => 'uae-gratuity-calculator',
            'category' => 'UAE Tools',
            'nav' => 'UAE Gratuity Calculator',
            'title' => 'UAE Gratuity Calculator 2026 - End of Service Benefits | Shehanly',
            'h1' => 'UAE gratuity calculator (end of service)',
            'description' => 'Estimate your UAE end-of-service gratuity under Federal Decree-Law No. 33 of 2021: 21 days of basic salary per year for the first 5 years, 30 days after that, capped at 2 years of wage. Free and private.',
            'keywords' => 'uae gratuity calculator, gratuity calculator uae, end of service calculator uae, dubai gratuity calculator, mohre gratuity calculator, final settlement calculator uae',
            'intro' => 'Enter your joining date, last working day and basic monthly salary to estimate your end-of-service gratuity under the current UAE Labour Law for private-sector employees. Every step of the maths is shown so you can check it against your final settlement.',
            'faq' => [
                ['Is gratuity calculated on basic or total salary?', 'On your last basic salary only. Housing, transport and other allowances are not included.'],
                ['Do I get gratuity if I resign?', 'Yes. Under Federal Decree-Law No. 33 of 2021 the gratuity is the same whether you resign or your employer ends the contract, as long as you completed at least one year of continuous service.'],
            ],
        ],

        /* ----------------------------------------------------------------- */
        /* 6. AI tools (server)                                           */
        /* ----------------------------------------------------------------- */
        'text-summarizer' => [
            'slug' => 'text-summarizer',
            'category' => 'AI Tools',
            'nav' => 'Text Summarizer',
            'title' => 'AI Text Summarizer - Free Article & Document Summary Tool',
            'h1' => 'AI text summarizer',
            'description' => 'Paste an article, report or transcript and get a concise summary, bullet key points or a one line abstract. Requests are proxied through a PHP endpoint so the API key stays server side.',
            'keywords' => 'ai summarizer, text summary tool, article summarizer, tldr generator',
            'intro' => 'Choose the output style and length, then let the model condense the text. The browser only ever talks to /api/ai.php on this domain, which is where the provider key lives.',
            'faq' => [
                ['How long can the input be?', 'Roughly 12000 characters per request, which is about 3000 words.'],
                ['Is my text stored?', 'The proxy does not log request bodies. Check your AI provider retention policy for their side.'],
            ],
        ],
    
        'restaurant-caption-generator' => [
            'slug' => 'restaurant-caption-generator',
            'category' => 'AI Tools',
            'nav' => 'Restaurant Caption Generator',
            'title' => 'Free AI Restaurant Caption Generator for Instagram & TikTok | Shehanly',
            'h1' => 'AI restaurant caption generator',
            'description' => 'Write 5 Instagram, TikTok, Facebook or Google captions for your restaurant, cafe or food brand in seconds, with hashtags. Free, no sign-up.',
            'keywords' => 'restaurant caption generator, instagram captions for restaurants, food captions, cafe captions, restaurant social media captions, ai caption generator',
            'intro' => 'Describe your restaurant and the dish, offer or moment you want to post, pick a tone and a platform, and get 5 ready-to-post captions plus 10 hashtags.',
            'faq' => [
                ['Is the restaurant caption generator free?', 'Yes. There is no sign-up and no watermark. Copy the captions and post them anywhere.'],
                ['Which platforms does it write for?', 'Instagram posts and Reels, TikTok, Facebook and Google Business Profile updates. Each platform gets captions in the right length and style.'],
            ],
        ],

        'code-explainer' => [
            'slug' => 'code-explainer',
            'category' => 'AI Tools',
            'nav' => 'Code Explainer',
            'title' => 'AI Code Explainer - Understand Any Code Snippet in Plain English',
            'h1' => 'AI code snippet explainer',
            'description' => 'Paste a function in any language and get a line by line plain English explanation, the time complexity and likely edge cases. Great for code review and onboarding.',
            'keywords' => 'explain code, ai code explainer, code documentation generator',
            'intro' => 'Select the language, choose beginner or expert depth, and receive a structured walkthrough of what the snippet does, why it does it and where it can break.',
            'faq' => [
                ['Which languages are supported?', 'Anything the underlying model knows, which in practice covers every mainstream language.'],
                ['Do you keep my code?', 'No. Our server forwards the request and returns the answer without persisting either.'],
            ],
        ],

         /* ----------------------------------------------------------------- */
         /* Guides                                                             */
         /* ----------------------------------------------------------------- */
         'education-guides' => [
             'slug' => 'education-guides',
             'category' => 'Guides',
             'nav' => 'Education Guides',
             'title' => 'Education Guides: Software Skills & Cybersecurity Literacy',
             'h1' => 'Education guides: everyday software skills and cybersecurity literacy',
             'description' => 'Step-by-step guides for everyday software like Excel, Word and PowerPoint, plus a plain-language guide to spotting phishing and online scams.',
             'keywords' => 'excel formulas, word references, powerpoint animations, how to spot phishing, online safety',
             'intro' => 'Practical walkthroughs for common software tasks, alongside a plain-language guide to spotting phishing and online scams.',
             'faq' => [
                 ['Does this cover how to hack into systems?', 'No. The cybersecurity section is written for defensive awareness and legal, authorized use only, and does not include exploit code or unauthorized access techniques.'],
                 ['Do I need special software to follow the Excel, Word or PowerPoint steps?', 'No, just Microsoft Office or a compatible suite such as Google Workspace, which uses very similar steps.'],
             ],
         ],
    
        /* ----------------------------------------------------------------- */
        /* 7. Company / static pages                                         */
        /* ----------------------------------------------------------------- */
        'about' => array (
          'slug' => 'about',
          'category' => 'Company',
          'type' => 'page',
          'nav' => 'About',
          'title' => 'About Shehanly - Free Online Tools Built by Shehan',
          'h1' => 'About Shehanly',
          'description' => 'Shehanly is a free online tools site built and run by one person, Shehan Dinushan, an independent developer. Here is why I made it, how the tools work and how the site pays for itself.',
          'keywords' => 'about shehanly, shehan dinushan, free online tools',
          'intro' => 'Hi, I am Shehan. I build and run the free tools on Shehanly. It is a collection of free tools for the small jobs that come up every day: converting a PDF, shrinking a photo, working out VAT or gratuity, formatting some JSON.',
          'body' => 
          array (
            0 => 
            array (
              'h2' => 'Why I built it',
            ),
            1 => 'I have a coding background and I work for myself. On a normal week I am building mobile apps, setting up automations for clients and managing social media for restaurants. All of that work is full of small, boring jobs. A client sends a menu as a HEIC photo from their iPhone. A government portal will not accept a PDF over a certain size. Someone needs a price with VAT taken out of it. A JSON response from an API is one long unreadable line.',
            2 => 'Every time, I would search for a tool and land on a site that wanted me to sign up, wait in a queue, watch a countdown or accept a watermark on my own file. Some of them clearly kept a copy of what I uploaded. I got tired of it, so I started building the tools I needed for myself, and then put them online so other people could use them too.',
            3 => 'That is all Shehanly is: the tools I actually use, cleaned up and made free for everyone.',
            4 => 
            array (
              'h2' => 'What you will find here',
            ),
            5 => 'There are now more than 1,000 tools, grouped by the job they do: PDF and Word converters, image tools, Mac and iPhone helpers, archive converters, calculators, UAE tools, developer utilities, text tools, QR code and barcode generators and a few AI helpers. I add new tools when people ask for them or when I keep needing something that does not exist yet.',
            6 => 'The UAE tools cover the everyday sums people there need. The VAT calculator and the end of service gratuity calculator follow the current UAE rules, and I wrote a full guide for each so you can check the numbers yourself instead of just trusting a box on a website.',
            7 => 
            array (
              'h2' => 'How the tools handle your files',
            ),
            8 => 'Most of the tools run completely inside your browser. When you compress an image, convert a HEIC photo, merge a PDF or generate a password, the work is done on your own device and the file never leaves it. You can check this yourself: open your browser developer tools, go to the Network tab and use a tool. You will not see your file being sent anywhere.',
            9 => 'A few tools cannot work that way because they need the internet by their nature. The 10 minute email inbox, the IP and DNS lookup and the AI tools send your request to this site, which passes it to the service that does the work and sends the answer back. Nothing is kept longer than it takes to answer you, and I explain exactly what happens on each of those tool pages and in the privacy policy.',
            10 => 'There are no accounts on Shehanly. You never need to sign up, give an email address or log in to use anything.',
            11 => 
            array (
              'h2' => 'How the site pays for itself',
            ),
            12 => 'Shehanly is free and will stay free. Hosting, domains and the paid services some tools rely on cost money every month, so the site shows a small number of ads from Google AdSense. I keep them away from the tool buttons so you never click an ad by accident, and every ad is clearly labelled. The details are in the privacy policy.',
            13 => 
            array (
              'h2' => 'Who is behind it',
            ),
            14 => 'Shehanly is run by me, Shehan Dinushan. I build the free tools on this site myself, publish the guides and answer the emails, and I use AI tools to help with the code and the drafts. If something is broken, wrong or confusing, I am the person who will fix it.',
            'digital' => 'For client work, I lead Shehanly Digital, a small online team. We build websites, Android apps and business systems, and manage social media pages for clients worldwide. You get one contact person from start to finish.',
            'digital-link' => ['link' => ['href' => '/hire/', 'text' => 'See our services and prices']],
            15 => 'If a tool does not work for you, if you spot a mistake in a guide, or if there is a tool you wish existed, email me at shehandinushan7@gmail.com. I read every message.',
            'profile' => ['link' => ['href' => '/shehan-dinushan', 'text' => 'More about Shehan Dinushan and the work I take on']],
            16 => 
            array (
              'link' => 
              array (
                'href' => '/contact',
                'text' => 'Contact me',
              ),
            ),
            17 => 
            array (
              'link' => 
              array (
                'href' => '/blog',
                'text' => 'Read the blog',
              ),
            ),
            18 => 
            array (
              'link' => 
              array (
                'href' => '/',
                'text' => 'See all the tools',
              ),
            ),
          ),
          'faq' => 
          array (
            0 => 
            array (
              0 => 'Is Shehanly really free?',
              1 => 'Yes. Every tool is free with no sign-up, no watermark and no daily limit. The site is supported by ads.',
            ),
            1 => 
            array (
              0 => 'Who runs Shehanly?',
              1 => 'Shehan Dinushan, an independent developer. I build and maintain the free tools myself, with help from AI tools. For client work, I lead a small team called Shehanly Digital.',
            ),
            2 => 
            array (
              0 => 'Do you keep my files?',
              1 => 'No. Most tools never upload your file at all because they run in your browser. The few that need a server do not store what you send.',
            ),
          ),
        ),

        'contact' => array (
          'slug' => 'contact',
          'category' => 'Company',
          'type' => 'page',
          'nav' => 'Contact',
          'title' => 'Contact Shehanly - Questions, Feedback & Tool Requests',
          'h1' => 'Contact',
          'description' => 'Contact Shehan, the developer behind Shehanly, for bug reports, feedback, tool requests or questions about the site.',
          'keywords' => 'contact shehanly',
          'intro' => 'The best way to reach me is by email: shehandinushan7@gmail.com',
          'body' => 
          array (
            0 => 'I am Shehan, and I run Shehanly on my own, so your email comes straight to me. There is no support team and no ticket system.',
            1 => 
            array (
              'h2' => 'What to include',
            ),
            2 => 
            array (
              'ul' => 
              array (
                0 => 'Bug reports: the tool name, what you did, what happened, and the browser and device you used. A screenshot helps a lot.',
                1 => 'Mistakes in a guide: the page link and what you think is wrong. If it is about UAE rules, a link to the official source is perfect.',
                2 => 'Tool requests: describe the job you are trying to do. Requests that describe a real, repeated problem are the ones I build first.',
                3 => 'Business or advertising questions: tell me who you are and what you have in mind.',
              ),
            ),
            3 => 
            array (
              'h2' => 'Please do not send',
            ),
            4 => 'Please do not email me the private files you were trying to convert. I never need your documents to fix a problem, and keeping them off email is safer for you.',
            5 => 'I usually reply within two or three days. If it is a security problem with the site, please put SECURITY in the subject and I will look at it first.',
          ),
          'faq' => 
          array (
            0 => 
            array (
              0 => 'How quickly will I get a reply?',
              1 => 'Usually within two or three days. Shehanly is run by one person, so it can be a little longer at busy times.',
            ),
            1 => 
            array (
              0 => 'Can I report a security issue?',
              1 => 'Yes. Email the details with SECURITY in the subject rather than posting them publicly, and I will prioritise the fix.',
            ),
          ),
        ),

        'privacy-policy' => [
            'slug' => 'privacy-policy',
            'category' => 'Company',
            'type' => 'page',
            'nav' => 'Privacy Policy',
            'title' => 'Privacy Policy - Shehanly',
            'h1' => 'Privacy Policy',
            'description' => 'How Shehanly handles data: what the client-side tools never see, what the server-side proxies process temporarily, and how advertising cookies are used.',
            'keywords' => 'shehanly privacy policy',
            'intro' => 'This page explains what happens to your data when you use the tools on this site, in plain language rather than boilerplate legal text.',
            'body' => [
                'Last updated: 19 December 2026.',
                ['h2' => 'Who runs this site'],
                'Shehanly (shehanly.com) is an independent website run by Shehan Dinushan. For any privacy question, email shehandinushan7@gmail.com or use the contact page.',
                ['h2' => 'Tools that run in your browser'],
                'Most tools (the PDF, image, audio and archive tools, the calculators, encoders, formatters, generators and text tools) process what you give them inside your browser tab. Your files and text are not sent to our server and disappear when you close or refresh the tab.',
                'Some newer tools were built by the site with the help of AI and run in a locked-down sandbox inside the page. They cannot read your cookies or other pages, and cannot send anything over the internet.',
                ['h2' => 'Tools that use a server'],
                "The temporary email inbox, the IP and DNS lookup and the AI writing tools send what you submit to this site's server, which passes it to the service that does the work (for the AI tools, Google's Gemini API) and returns the result. We do not keep that content after the answer is sent. Those providers process it under their own privacy policies.",
                ['h2' => 'Information we collect'],
                ['ul' => [
                    'Server logs: our host records technical data such as IP address, browser type and the page requested, for security and to keep the site running. A short-lived counter keyed to your IP address rate-limits the server tools.',
                    'Site search: when a search in the tool search box finds nothing, the words you typed are saved without any IP address, cookie or account, so I know which tools to build next.',
                    'Feedback: if you answer "Did this tool do what you needed?", we store your answer, the reason, any comment and your browser type, with no IP address or name.',
                    'Favourites and recently used tools are kept only in your own browser (local storage) and never sent to us.',
                    'Contact: if you email us, we keep the email so we can reply.',
                ]],
                ['h2' => 'Shop accounts and payments'],
                'You never need an account to use the tools. If you create an account to buy or sell digital products, we store your name, email address, a securely hashed password (never the password itself), your orders and downloads. Sellers also give a store name, a description, links to their work and the PayPal email their earnings are paid to. Payments are handled by PayPal: your card or PayPal details go to PayPal and are never seen or stored by us. Shop pages use a session cookie to keep you logged in and remember your cart.',
                ['h2' => 'Advertising (Google AdSense)'],
                "This site shows ads from Google AdSense, which keeps the tools free. Third-party vendors, including Google, use cookies to serve ads based on your previous visits to this website and other websites. Google's use of advertising cookies enables it and its partners to serve ads to you based on your visits to this site and/or other sites on the Internet.",
                'You can opt out of personalised advertising in Google Ads Settings (adssettings.google.com), or opt out of some third-party vendors\' use of cookies for personalised advertising at www.aboutads.info. How Google uses information from sites that use its services: policies.google.com/technologies/partner-sites.',
                ['h2' => 'Analytics'],
                'We use Google Analytics 4 to understand which pages are visited and how the site performs. It uses cookies and collects data such as approximate location, device type and pages viewed. The site also keeps its own count of how many times each tool is opened per day. That count has no cookie, IP address or other detail about you.',
                ['h2' => 'Cookies and your choices'],
                'Visitors in the European Economic Area, the United Kingdom and Switzerland are shown a consent message from Google before personalised ads or analytics cookies are used. You can change your choice at any time with the "Privacy and cookie settings" link at the bottom of every page, or by clearing cookies for this site. Your browser settings can also block cookies.',
                ['h2' => 'Your rights'],
                'Depending on where you live (for example under the GDPR in Europe, the UK GDPR or the CCPA/CPRA in California) you may have the right to access, correct or delete your personal data, or to object to how it is used. Email us and we will help. We do not sell personal information.',
                ['h2' => 'Children'],
                'This site is not directed at children under 13 and we do not knowingly collect their personal data.',
                ['h2' => 'Changes'],
                'We update this page when the site or its tools change, and change the date at the top.',
            ],
            'faq' => [],
        ],
    
        'terms' => [
            'slug' => 'terms',
            'category' => 'Company',
            'type' => 'page',
            'nav' => 'Terms of Service',
            'title' => 'Terms of Service - Shehanly',
            'h1' => 'Terms of Service',
            'description' => 'The rules for using the free tools, the shop and accounts on Shehanly: what you may do, what I promise, refunds and how to contact me.',
            'keywords' => 'shehanly terms of service',
            'intro' => 'These terms cover acceptable use of the tools on this site. By using Shehanly, you agree to them.',
            'body' => [
                'Shop: digital products in the Shehanly shop are sold by Shehanly or by independent sellers who have been reviewed and approved by the site owner. Prices are shown before checkout and payment is taken by PayPal. Products are delivered as downloads in your account straight after payment. If a file is broken or not as described, contact us within 14 days and it will be fixed or refunded. Each purchase gives you a personal licence to use the product as described on its page; you may not resell or share the files unless the product page says so.',
                'Sellers must own or have the rights to everything they upload, must describe products honestly, and must not sell illegal, adult, copied or misleading items. Shehanly keeps a commission on each sale (shown on the Sell page) and pays the rest to the seller\'s PayPal account after a refund window. Shehanly may refuse, remove or suspend any product or seller account that breaks these terms, and may recover earnings for refunded or fraudulent orders.',
                'Last updated: 11 December 2026.',
                'The tools on this site are provided free of charge, as is, without any warranty of accuracy, availability or fitness for a particular purpose. You are responsible for verifying the output of any tool, especially before relying on it for something important such as a legal document, medical decision or financial record.',
                'You agree not to use these tools to process content that is illegal, infringes someone else\'s rights, or that you do not have permission to process, including through the document conversion, temporary email or AI tools.',
                "The code that powers this site is open source under the MIT license; the site's written content, branding and design are not covered by that license. Third-party services used by individual tools, such as the AI provider or the temporary email provider, have their own terms that also apply when you use those specific tools.",
                'The site owner may change, suspend or discontinue any tool at any time, and may update these terms as the site changes. Continued use after an update means you accept the revised terms.',
                'Questions about these terms can be sent to shehandinushan7@gmail.com.',
            ],
            'faq' => [],
        ],

        'disclaimer' => [
            'slug' => 'disclaimer',
            'category' => 'Company',
            'type' => 'page',
            'nav' => 'Disclaimer',
            'title' => 'Disclaimer - Shehanly',
            'h1' => 'Disclaimer',
            'description' => 'Important information about the accuracy of the tools and guides on Shehanly, advertising and external links.',
            'keywords' => 'shehanly disclaimer',
            'intro' => 'Please read this before relying on any tool or article on this site.',
            'body' => [
                'Last updated: 11 December 2026.',
                'General information only: the tools and guides on Shehanly are provided for general information and convenience. They are not professional, legal, financial, medical or security advice. Always check important results yourself.',
                'Accuracy: we work to keep every tool correct, but conversions, AI summaries, AI code explanations, DNS lookups and generated codes can contain errors. AI output in particular can be wrong or incomplete. You use the results at your own risk.',
                'Security tools: the hash, Base64, JWT and lookup tools are for checking and learning about data you own or are authorised to inspect. Do not use them to access systems or information without permission.',
                'Advertising: this site shows ads served by Google AdSense. We do not choose individual ads and do not endorse the products advertised. Ads are labelled as advertisements.',
                'External links: links to other websites are provided for convenience. We are not responsible for their content or their privacy practices.',
                'Questions about this disclaimer can be sent to shehandinushan7@gmail.com.',
            ],
            'faq' => [],
        ],
    ];

/* Tools added later live in their own file (never overwrite this one to add a tool). */
$wusRoutes = array_replace($wusRoutes, require __DIR__ . '/tools-more.php');
$wusRoutes = array_replace($wusRoutes, require __DIR__ . '/tools-archive.php');
$wusRoutes = array_replace($wusRoutes, require __DIR__ . '/tools-mac.php');
$wusRoutes = array_replace($wusRoutes, require __DIR__ . '/tools-pro.php');
$wusRoutes = array_replace($wusRoutes, require __DIR__ . '/tools-growth.php');
$wusRoutes = array_replace($wusRoutes, require __DIR__ . '/tools-dec22.php');
$wusRoutes = array_replace($wusRoutes, require __DIR__ . '/tools-auto.php'); // made by autobuild/

$wusRoutes = array_replace($wusRoutes, require __DIR__ . '/tools-prompt.php');
$wusRoutes = array_replace($wusRoutes, require __DIR__ . '/tools-editable-pdf.php');
$wusRoutes = array_replace($wusRoutes, require __DIR__ . '/tools-work.php');
$wusRoutes = array_replace($wusRoutes, require __DIR__ . '/tools-uae.php');
$wusRoutes += require __DIR__ . '/tools-kits.php'; // made by scripts/kits.mjs
$wusRoutes['shehan-dinushan'] = require __DIR__ . '/profile.php';

/* Keep the Company pages at the end of the array. */
foreach (['about', 'shehan-dinushan', 'contact', 'privacy-policy', 'terms', 'disclaimer'] as $wusKey) {
    if (isset($wusRoutes[$wusKey])) { $wusRow = $wusRoutes[$wusKey]; unset($wusRoutes[$wusKey]); $wusRoutes[$wusKey] = $wusRow; }
}

return $wusRoutes;
