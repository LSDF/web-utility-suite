<?php
/**
 * config/tool-content.php
 * ---------------------------------------------------------------------------
 * Long-form, crawlable content for each tool page, keyed by slug.
 * index.php renders it below the tool: "How to use", "What people use it
 * for", "Tips", then the FAQs (merged with the short FAQ in routes.php).
 *
 *   steps  ordered list, also emitted as HowTo structured data
 *   uses   bullet list of real situations
 *   tips   short expert notes
 *   faq    extra [question, answer] pairs
 */

return [

    'pdf-to-word' => [
        'steps' => [
            'Click the drop area or drag a PDF onto it.',
            'Keep "Editable text" for a document you want to change, or choose "Exact look" to keep every page exactly as it appears.',
            'Click Convert to Word. Most documents take a few seconds, and the .docx downloads by itself.',
            'Open it in Microsoft Word, Google Docs or LibreOffice and edit as normal.',
        ],
        'uses' => [
            'Editing a contract, CV or form you only have as a PDF.',
            'Reusing text from a report without retyping it.',
            'Fixing a typo in a document whose original Word file is lost.',
            'Turning a PDF handout into a template you can update every term.',
        ],
        'tips' => [
            'Text-based PDFs convert best. Scanned pages are pictures of text, so they come through as pictures; run OCR first if you need to edit those words.',
            'Because nothing is uploaded, it is safe for confidential files such as payslips, contracts and ID documents.',
            'Check tables after converting: their text arrives, but complex layouts may need tidying in Word.',
        ],
        'faq' => [
            ['Is this PDF to Word converter really free?', 'Yes. There is no sign-up, no watermark and no daily limit.'],
            ['Will the formatting stay the same?', 'Headings, paragraphs, bold, italic, bullet points, font sizes and fonts are kept. Pictures inside the PDF and complex tables are not; choose "Exact look" if the appearance matters more than editing.'],
            ['Can I convert a scanned PDF?', 'Yes, but scanned pages are images, so they are placed in Word as pictures rather than editable text.'],
            ['Does it work on iPhone and Android?', 'Yes. Choose the PDF from your phone\'s Files app and the .docx downloads like any other file.'],
            ['What about password-protected PDFs?', 'Type the password when asked. It is used only in your browser to open the file.'],
        ],
    ],

    'word-to-pdf' => [
        'steps' => [
            'Click the drop area or drop a .docx file onto it.',
            'Choose A4 or US Letter.',
            'Click Convert to PDF and the PDF downloads by itself. For searchable text, choose "Selectable text" and pick "Save as PDF" in the print window.',
        ],
        'uses' => [
            'Sending a CV or cover letter that looks identical on every device.',
            'Submitting assignments or applications that require PDF.',
            'Sharing invoices and quotes that the client cannot accidentally edit.',
            'Printing a document exactly as designed.',
        ],
        'tips' => [
            'Use Word\'s heading styles: they become real headings in the PDF layout.',
            'Arabic, Hindi, Chinese and every other language are supported, and right-to-left documents keep their direction.',
            'An old .doc file? Open it and save it as .docx first.',
        ],
        'faq' => [
            ['Is my document uploaded?', 'No. It is converted in your browser and never leaves your device.'],
            ['Can I copy text from the PDF?', 'Choose "Selectable text": your browser\'s own Save as PDF keeps real, searchable text. The standard download draws each page as a high-resolution image, which looks the same everywhere.'],
            ['Are headers, footers and page numbers kept?', 'Not in this version. Body text, headings, lists, tables and pictures are.'],
        ],
    ],
    'temp-mail' => [
        'steps' => [
            'Press Generate new address to create a 10 minute inbox.',
            'Click Copy and paste the address into the sign-up or download form.',
            'Wait on this page: new messages appear in the inbox within seconds.',
            'Open the message to read it or click its confirmation link.',
            'Press Extend if you need more than 10 minutes, or simply close the tab.',
        ],
        'uses' => [
            'Downloading a free e-book or whitepaper without joining a mailing list.',
            'Trying a website or app before deciding to use your real email.',
            'Testing your own sign-up and email confirmation flow as a developer.',
            'Avoiding spam from one-off Wi-Fi portals and contest forms.',
        ],
        'tips' => [
            'Never use a disposable inbox for banking, work, or any account you want to recover later. When it expires, password resets go nowhere.',
            'Some sites block disposable domains. If a form rejects the address, the site does not accept temporary emails.',
            'Keep the tab open while waiting: the inbox checks for new mail automatically.',
        ],
        'faq' => [
            ['Is temporary email legal?', 'Yes. Using a disposable address to protect your privacy is legal. Using it to break a website\'s terms or to commit fraud is not.'],
            ['Can other people read my temporary inbox?', 'Only someone who knows the exact address and its access token could. Do not use it for anything private.'],
            ['Why did I not receive the email?', 'Some senders block disposable domains or delay mail. Wait a minute, check that you copied the full address, or generate a new one.'],
            ['Can I get my address back after it expires?', 'No. Expired inboxes and their messages are gone for good.'],
        ],
    ],

    'base64' => [
        'steps' => [
            'Choose Encode or Decode.',
            'Paste your text or Base64 string into the input box.',
            'Tick URL-safe if the value goes into a web address or a JWT.',
            'Copy the result with one click.',
        ],
        'uses' => [
            'Reading the contents of a Base64 blob from an API response or log.',
            'Building data URIs for small images in CSS or HTML.',
            'Creating or checking an HTTP Basic Authorization header.',
            'Decoding email attachments or MIME parts by hand.',
        ],
        'tips' => [
            'Base64 is an encoding, not encryption. Anyone can decode it, so never use it to hide passwords.',
            'Encoded output is about 33% larger than the input.',
            'If decoding shows strange characters, the data is probably binary (an image or a file), not text.',
        ],
        'faq' => [
            ['What does the = at the end of Base64 mean?', 'It is padding that makes the length a multiple of 4. The URL-safe variant often drops it.'],
            ['Does this support emojis and non-English text?', 'Yes. Text is converted with UTF-8 first, so every language and emoji round-trips correctly.'],
            ['Is my data uploaded?', 'No. Encoding and decoding happen inside your browser tab.'],
            ['What is the difference between Base64 and Base64URL?', 'Base64URL replaces + with - and / with _ so the value is safe in URLs and file names.'],
        ],
    ],

    'hash-generator' => [
        'steps' => [
            'Type or paste text, or choose a file.',
            'MD5, SHA-1, SHA-256 and SHA-512 hashes are calculated instantly.',
            'Copy the hash you need and compare it with the checksum published by the source.',
        ],
        'uses' => [
            'Checking that a downloaded installer matches the publisher\'s SHA-256 checksum.',
            'Confirming two files are identical without opening them.',
            'Generating fixtures and test values for software development.',
            'Learning how hashing works for a class or a CTF challenge.',
        ],
        'tips' => [
            'Use SHA-256 for checking downloads. MD5 and SHA-1 are broken for security purposes and are only good for spotting accidental corruption.',
            'Even one changed character produces a completely different hash.',
            'Do not store passwords as plain SHA-256 hashes; real systems use slow algorithms such as bcrypt or Argon2.',
        ],
        'faq' => [
            ['Can a hash be reversed back to the original text?', 'No. Hashes are one-way. Short or common inputs can sometimes be guessed with lookup tables, which is why passwords need salting.'],
            ['Is my file uploaded to calculate the hash?', 'No. Files are read and hashed locally in your browser.'],
            ['Why do I get a different hash from another tool?', 'Usually because of a hidden difference such as a trailing newline, a space, or a different text encoding.'],
            ['Which hash should I use?', 'SHA-256 for almost everything today. SHA-512 if a system asks for it.'],
        ],
    ],

    'ip-dns-lookup' => [
        'steps' => [
            'Enter a domain name such as example.com, or an IP address.',
            'Choose the record types you want to see.',
            'Press Look up and read the results grouped by record type.',
        ],
        'uses' => [
            'Checking that a new website points to the right server after changing hosts.',
            'Troubleshooting email delivery by reading MX, SPF (TXT) and DMARC records.',
            'Confirming domain verification TXT records for Google, Microsoft or other services.',
            'Finding the country and network provider behind an IP address.',
        ],
        'tips' => [
            'DNS changes can take minutes to hours to spread. Results here show what a public resolver sees right now.',
            'If a website does not load, check the A and AAAA records first, then CNAME.',
            'Missing SPF or DMARC TXT records are a common reason emails land in spam.',
        ],
        'faq' => [
            ['What is an MX record?', 'It tells the internet which server accepts email for a domain.'],
            ['What is the difference between A and AAAA records?', 'A records point to IPv4 addresses, AAAA records point to IPv6 addresses.'],
            ['How accurate is IP geolocation?', 'Country is usually right; city can be off because it is based on where the network is registered, not where the person is.'],
            ['Can I look up private IPs like 192.168.x.x?', 'No. Private and reserved ranges are blocked because they only exist inside local networks.'],
        ],
    ],

    'json-formatter' => [
        'steps' => [
            'Paste your JSON into the editor.',
            'Click Format to pretty-print it, or Minify to compress it.',
            'If there is a mistake, the exact line and column of the error is shown.',
            'Optionally sort keys or explore the collapsible tree, then copy the result.',
        ],
        'uses' => [
            'Reading a long one-line API response.',
            'Finding the missing comma or bracket that breaks a config file.',
            'Minifying JSON before putting it in production code.',
            'Comparing two payloads more easily after sorting their keys.',
        ],
        'tips' => [
            'JSON needs double quotes. Single quotes and trailing commas are the most common errors.',
            'Comments are not allowed in standard JSON.',
            'Large numbers above 2^53 can lose precision in JavaScript; keep IDs as strings.',
        ],
        'faq' => [
            ['Is my JSON sent to a server?', 'No. Formatting and validation run entirely in your browser, so private API data stays on your device.'],
            ['Can it handle large files?', 'Yes, files of several megabytes format quickly on most computers.'],
            ['What is the difference between JSON and a JavaScript object?', 'JSON is a stricter text format: quoted keys, double quotes only, no functions, no comments.'],
            ['Can I format JSON on my phone?', 'Yes, the formatter works in any modern mobile browser.'],
        ],
    ],

    'url-encoder' => [
        'steps' => [
            'Paste a full URL or just a value.',
            'Pick Component encoding for a single query value, or Full URL to keep slashes and colons.',
            'Click Encode or Decode, then copy the result.',
            'Use the query inspector to see every parameter decoded in a table.',
        ],
        'uses' => [
            'Putting text with spaces, & or ? into a link safely.',
            'Reading the real destination of a tracking or redirect link.',
            'Debugging query strings in web apps and marketing campaign URLs.',
            'Fixing broken links that contain non-English characters.',
        ],
        'tips' => [
            'Use component encoding for values; full URL encoding leaves / ? & = alone.',
            'A space can appear as %20 or +. Both are common; + only means space inside query strings.',
            'Decoding a suspicious link here is safer than clicking it.',
        ],
        'faq' => [
            ['What does %20 mean in a URL?', 'It is an encoded space character.'],
            ['When should I URL encode?', 'Whenever a value inside a link contains spaces or reserved characters like & ? # / or non-English letters.'],
            ['Is the URL sent anywhere?', 'No. Encoding and decoding happen locally in your browser.'],
            ['What is the difference between encodeURI and encodeURIComponent?', 'encodeURI keeps the characters that structure a URL; encodeURIComponent escapes them so a value cannot break the URL.'],
        ],
    ],

    'jwt-decoder' => [
        'steps' => [
            'Paste a JWT (three parts separated by dots).',
            'The header and payload are decoded and shown as formatted JSON.',
            'Check the exp, iat and nbf dates, shown in your local time, and the expiry warning.',
        ],
        'uses' => [
            'Finding out why an API returns 401 Unauthorized.',
            'Checking which roles, scopes or user ID a token carries.',
            'Confirming when a login session expires.',
            'Learning how JSON Web Tokens are structured.',
        ],
        'tips' => [
            'Decoding is not verifying. Anyone can read a JWT; only the signature check with the right key proves it is genuine.',
            'Treat real tokens like passwords: they can log someone in until they expire.',
            'Never paste your signing secret into any website.',
        ],
        'faq' => [
            ['Is my token sent to a server?', 'No. The token is split and decoded in your browser, with no network request.'],
            ['Can this tool verify the signature?', 'No, by design. Verification needs the secret or public key, which should stay in your own backend.'],
            ['Why is the payload readable? Is JWT not encrypted?', 'Standard JWTs are signed, not encrypted. The payload is only Base64URL encoded.'],
            ['What does exp mean?', 'The expiry time, as seconds since 1 January 1970. This tool shows it as a normal date.'],
        ],
    ],

    'qr-generator' => [
        'steps' => [
            'Choose the content type: link or text, phone, SMS, email, contact card (vCard) or Wi-Fi.',
            'Enter the details. The QR code updates instantly.',
            'Adjust size, colours, margin and error correction if you want.',
            'Download as PNG for screens or SVG for print.',
        ],
        'uses' => [
            'Linking a poster, flyer or menu to your website or Google review page.',
            'Letting guests join your Wi-Fi without typing the password.',
            'Adding a QR code to business cards, packaging and invoices.',
            'Sharing a phone number or email address in one scan.',
        ],
        'tips' => [
            'Keep strong contrast: dark code on a light background scans best.',
            'Use error correction H if you will print the code small or add a logo over it.',
            'Always test-scan with two phones before printing hundreds of copies.',
            'Leave the quiet zone (margin) around the code; cropping it breaks scanning.',
        ],
        'faq' => [
            ['Do these QR codes expire?', 'No. They are static, so the data is stored in the image itself and works forever.'],
            ['Can I track scans?', 'Not with static codes. Tracking needs a redirect service, which also means a third party sees every scan.'],
            ['PNG or SVG?', 'PNG for websites, social media and documents; SVG for print, because it stays sharp at any size.'],
            ['Can I use the QR codes commercially?', 'Yes, they are free to use for any purpose with no watermark.'],
        ],
    ],

    'barcode-generator' => [
        'steps' => [
            'Choose a barcode type such as EAN-13, UPC-A or CODE128.',
            'Type the number or text. The barcode is drawn as you type.',
            'Fix any checksum warning, then adjust bar width, height, font size and colour.',
            'Download as PNG or SVG.',
        ],
        'uses' => [
            'Creating product labels for a small shop or market stall.',
            'Making internal stock, asset or library labels with CODE128.',
            'Printing ITF-14 codes for shipping cartons.',
            'Producing test barcodes for a point-of-sale or scanner app.',
        ],
        'tips' => [
            'To sell in retail stores you need officially registered EAN/UPC numbers from GS1; this tool draws the code but does not assign numbers.',
            'Use CODE128 for internal labels with letters and numbers.',
            'Print in black on white at full size and test with your actual scanner.',
        ],
        'faq' => [
            ['Which barcode type should I use?', 'EAN-13 or UPC-A for retail products, CODE128 for internal labels, ITF-14 for shipping boxes.'],
            ['What is the check digit?', 'The last digit of EAN and UPC codes, calculated from the others so scanners can catch typos.'],
            ['Is my product data uploaded?', 'No. Barcodes are generated in your browser.'],
            ['Can I make many barcodes at once?', 'This tool makes one at a time; download each one after changing the value.'],
        ],
    ],

    'word-counter' => [
        'steps' => [
            'Type or paste your text into the box.',
            'Words, characters, sentences and paragraphs update live.',
            'Pick a reading speed to see estimated reading and speaking time.',
            'Check keyword density to spot words you repeat too often.',
        ],
        'uses' => [
            'Hitting the word limit for an essay, application or assignment.',
            'Keeping social posts and meta descriptions within character limits.',
            'Timing a speech, presentation or video script.',
            'Checking SEO keyword usage in a blog post.',
        ],
        'tips' => [
            'Most people read about 200 to 250 words per minute and speak about 130 to 150.',
            'Search engines usually show around 150 to 160 characters of a meta description.',
            'A keyword used far more than any other word can read as unnatural; vary your wording.',
        ],
        'faq' => [
            ['Does it count words like Microsoft Word does?', 'Very closely. Small differences can come from how hyphenated words and numbers are treated.'],
            ['Is my text saved or uploaded?', 'No. Everything is counted in your browser and disappears when you close the tab.'],
            ['Does it count characters with spaces?', 'Yes, it shows characters both with and without spaces.'],
            ['How long is a 1,000-word article to read?', 'About 4 to 5 minutes at a typical reading speed.'],
        ],
    ],

    'uae-vat-calculator' => [
        'steps' => [
            'Enter the amount in AED.',
            'Choose "Add VAT" if the amount is before VAT, or "Remove VAT" if it already includes VAT.',
            'Read the net amount, the 5% VAT and the total.',
            'Add more line items to total a whole invoice, then copy the summary.',
        ],
        'uses' => [
            'Checking the VAT on a supplier invoice or a quotation.',
            'Working out a VAT-inclusive selling price for a menu, product or service.',
            'Finding the price before VAT on a receipt for expense claims.',
            'Preparing figures before filing a VAT return with the Federal Tax Authority.',
        ],
        'tips' => [
            'To remove VAT, divide by 1.05, not by 0.95. Multiplying by 0.95 gives the wrong answer.',
            'Businesses must register for VAT once taxable supplies pass AED 375,000 a year; voluntary registration starts at AED 187,500.',
            'Prices shown to customers in the UAE must include VAT.',
        ],
        'faq' => [
            ['Is the calculation done on a server?', 'No. Everything runs in your browser and nothing you type is sent anywhere.'],
            ['Does it round like an invoice?', 'Amounts are rounded to 2 decimal places (fils), the way they appear on a tax invoice.'],
            ['Is this the official FTA calculator?', 'No. It is a free estimate tool. Check important figures with your accountant or the Federal Tax Authority.'],
        ],
    ],

    'uae-gratuity-calculator' => [
        'steps' => [
            'Enter your joining date and your last working day.',
            'Enter your last basic monthly salary in AED (not your total package).',
            'See your total service, daily wage and gratuity, with each step of the maths.',
            'Compare the result with the final settlement your employer gives you.',
        ],
        'uses' => [
            'Checking your final settlement before you sign it.',
            'Planning a resignation or a job change.',
            'HR teams estimating end-of-service liability for staff.',
            'Understanding how much gratuity grows after your fifth year.',
        ],
        'tips' => [
            'Daily wage is your basic monthly salary divided by 30.',
            'Days of unpaid leave are not counted as service.',
            'Gratuity should be paid within 14 days of the end of your contract.',
            'This formula is for the private sector under the federal Labour Law. DIFC, ADGM and government employees follow different rules.',
        ],
        'faq' => [
            ['Do I get anything if I worked less than a year?', 'No. Gratuity starts after one full year of continuous service.'],
            ['Is part of a year counted?', 'Yes. After your first full year, extra months and days are paid in proportion.'],
            ['Is there a maximum?', 'Yes. Total gratuity cannot be more than two years of wage.'],
            ['Is this the official MOHRE calculator?', 'No. It is a free estimate based on the published formula. Check with MOHRE or a legal adviser for disputes.'],
        ],
    ],

    'password-generator' => [
        'steps' => [
            'Choose Password or Passphrase.',
            'Set the length and the character types you want.',
            'Watch the strength meter and estimated cracking time update.',
            'Copy the password and save it in your password manager.',
        ],
        'uses' => [
            'Creating a unique password for every new account.',
            'Replacing passwords that appeared in a data breach.',
            'Generating Wi-Fi passwords and admin credentials.',
            'Making a memorable passphrase for your password manager\'s master password.',
        ],
        'tips' => [
            'Length beats complexity: 16+ random characters or 5+ random words is strong.',
            'Never reuse a password across sites. A breach on one site then unlocks the others.',
            'Turn on two-factor authentication for email and banking as well.',
        ],
        'faq' => [
            ['Are the passwords really random?', 'Yes. They come from crypto.getRandomValues, the browser\'s cryptographically secure random generator.'],
            ['Do you store the passwords?', 'No. They are generated in your browser and never sent anywhere.'],
            ['What is a passphrase?', 'Several random words joined together. It is long, strong and much easier to remember.'],
            ['How long should my password be?', 'At least 12 characters; 16 or more for important accounts.'],
        ],
    ],

    'text-summarizer' => [
        'steps' => [
            'Paste an article, report, email thread or transcript.',
            'Choose a style: short summary, bullet key points or one-line abstract.',
            'Choose the length, then press Summarize.',
            'Copy the summary and check it against the original.',
        ],
        'uses' => [
            'Getting the main points of a long article before deciding to read it.',
            'Turning meeting transcripts into short notes.',
            'Studying: condensing chapters and research papers into revision notes.',
            'Writing a quick abstract or TL;DR for your own post.',
        ],
        'tips' => [
            'AI summaries can miss details or get things wrong. Always check important facts against the source.',
            'Remove personal data, passwords and confidential business details before pasting.',
            'Clean text summarises better: remove menus, ads and comment sections first.',
        ],
        'faq' => [
            ['Do I need an account?', 'No. Paste your text and summarize, no sign-up required.'],
            ['Is my text stored?', 'Text passes through our server to the AI provider to create the summary. We do not intentionally keep it, but do not paste confidential information.'],
            ['How long can the text be?', 'Long articles work well. Very long books should be split into chapters.'],
            ['Can it summarize other languages?', 'It works best with English but handles many major languages.'],
        ],
    ],

    'restaurant-caption-generator' => [
        'steps' => [
            'Describe your restaurant and what you want to post: the dish, offer, event or moment.',
            'Add the city or area for local hashtags.',
            'Choose a tone and the platform you are posting on.',
            'Press Write 5 captions, pick your favourite and fill in any details.',
        ],
        'uses' => [
            'Daily Instagram and TikTok posts for a restaurant, cafe or cloud kitchen.',
            'Announcing a new dish, a weekend special or an event.',
            'Google Business Profile updates that bring in local customers.',
            'Social media managers writing for several food clients.',
        ],
        'tips' => [
            'Give real details: the dish name, the main ingredients, the price or offer and the area. Better input means better captions.',
            'Post when people get hungry: around lunch and early evening local time.',
            'Pair every caption with a close-up photo or a short video in natural light.',
        ],
        'faq' => [
            ['Do I need an account?', 'No. Describe your post and generate captions, no sign-up required.'],
            ['Can it write in Arabic or other languages?', 'Yes. Write your description in the language you want and the captions come back in that language.'],
            ['Will the captions include my prices?', 'Only if you include them. The tool never invents prices, reviews or awards.'],
            ['How many captions can I make?', 'As many as you need. Press the button again for 5 fresh ones.'],
        ],
    ],

    'code-explainer' => [
        'steps' => [
            'Paste a function, class, SQL query or script.',
            'Select the language and choose beginner or expert depth.',
            'Press Explain to get a line-by-line walkthrough.',
            'Read the complexity and edge-case notes, then check them against your code.',
        ],
        'uses' => [
            'Understanding code you inherited or found in a tutorial.',
            'Reviewing a pull request in a language you rarely use.',
            'Learning programming by seeing how real snippets work.',
            'Spotting edge cases before writing tests.',
        ],
        'tips' => [
            'Paste only the smallest piece that answers your question, and remove API keys, passwords and company secrets first.',
            'AI explanations can be confidently wrong. Run the code and test the claims.',
            'Include the function signature and any types it uses for a more accurate explanation.',
        ],
        'faq' => [
            ['Which programming languages are supported?', 'Most popular languages, including Python, JavaScript, TypeScript, Java, C#, PHP, Go, SQL and shell scripts.'],
            ['Is my code stored?', 'It passes through our server to the AI provider to create the explanation and is not intentionally kept. Do not paste proprietary code you are not allowed to share.'],
            ['Can it fix bugs?', 'It explains and points out likely problems; you still make and test the fix.'],
            ['Is it good for beginners?', 'Yes. Choose beginner depth for plain-English explanations without jargon.'],
        ],
    ],
];
