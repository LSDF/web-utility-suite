<?php
/**
 * config/tool-guides.php
 * ---------------------------------------------------------------------------
 * Original long-form guides for the most used tool pages, keyed by slug.
 * index.php renders them below "What people use it for" as an in-depth
 * guide section. Each guide has a title and sections; each section has a
 * heading (h), paragraphs (p), an optional bullet list (ul) and optional
 * paragraphs after the list (after).
 *
 * 'updated' feeds the page byline, dateModified and the sitemap lastmod.
 */

return [
    'image-compressor' => [
        'updated' => '2026-12-13',
        'title' => 'A practical guide to compressing images without visible loss',
        'sections' => [
            [
                'h' => 'What compression actually changes',
                'p' => [
                    'A photo from a modern phone is usually 3 to 6 MB because it stores every pixel at very high quality. JPG and WebP are lossy formats: when you lower the quality, the encoder throws away fine detail that the eye barely notices, such as tiny colour shifts in a blue sky or the texture of a wall. That is where most of the saving comes from.',
                    'PNG works differently. It is lossless, so every pixel is kept exactly and the quality slider has nothing to throw away. A PNG only gets much smaller if you change its format. That is why the tool suggests WebP or JPG for large PNG screenshots, and why it keeps your original file whenever re-encoding would make it bigger.',
                ],
            ],
            [
                'h' => 'Choosing a quality level',
                'p' => [
                    'The slider starts at 75%, which suits most photos. As a rough guide:',
                ],
                'ul' => [
                    '60 to 70%: thumbnails, blog images and photos for chat apps, where small size matters more than fine detail.',
                    '75 to 80%: everyday photos for email, forms and websites. Most people cannot tell this apart from the original.',
                    '85 to 90%: portfolio work, product photos that customers zoom into, and anything you might print.',
                    'Below 50%: only when you must hit a strict limit. Blocky patches and halos around edges start to show.',
                ],
                'after' => [
                    'Images that contain text, such as screenshots of a document or a slide, show damage sooner than photos. Look closely at the letters before you settle on a low setting.',
                ],
            ],
            [
                'h' => 'Worked example: getting a photo under a 200 KB upload limit',
                'p' => [
                    'Many visa, university and job portals ask for a photo or scan under 200 KB. A 12 megapixel phone photo (4032 by 3024 pixels) is often 3 MB or more, and quality alone may not bring it down far enough without visible blur.',
                    'Start by compressing at 75% and check the new size shown under the preview. If it is still too large, the real problem is the number of pixels, not the quality. Use the Image Resizer to bring the long side down to around 1200 to 1600 pixels, then compress again at 75 to 80%. Most portals display photos far smaller than that, so nothing useful is lost, and the file usually lands well under the limit.',
                ],
            ],
            [
                'h' => 'JPG, PNG or WebP?',
                'ul' => [
                    'JPG: photos that have to open everywhere, including older software and email clients. JPG has no transparency, so transparent areas are filled with white.',
                    'WebP: usually the smallest file for both photos and screenshots, and supported by every current browser. Some older desktop apps and upload forms still reject it.',
                    'PNG: logos, icons and graphics with transparency or sharp flat colours, where you need every pixel exact.',
                ],
            ],
            [
                'h' => 'Privacy and metadata',
                'p' => [
                    'Your images are decoded and re-encoded inside your own browser, so they are never uploaded. Re-encoding also drops EXIF metadata, which includes the GPS location where the photo was taken and the camera or phone model. That makes compressed copies safer to post publicly. If you need to keep the date and location, for example for a photo archive, keep the original file as well.',
                ],
            ],
            [
                'h' => 'Mistakes to avoid',
                'ul' => [
                    'Compressing a file that was already compressed. Each pass adds a little more blur, so always start from the original.',
                    'Expecting a PNG to shrink by moving the slider. Change the format instead.',
                    'Using a low setting on screenshots with small text, which makes the letters smudge.',
                ],
            ],
        ],
    ],

    'pdf-to-word' => [
        'updated' => '2026-12-13',
        'title' => 'How to get a clean, editable Word document from a PDF',
        'sections' => [
            [
                'h' => 'Why PDFs are hard to edit',
                'p' => [
                    'A PDF is built to look the same on every screen and printer. To do that it stores each line of text at a fixed position on the page, rather than as paragraphs that reflow. A Word document is the opposite: it stores paragraphs, headings and lists, and lets Word decide where each line breaks.',
                    'Converting a PDF to Word therefore means rebuilding structure that the PDF never recorded. The converter reads the position, size and style of each piece of text, then works out which lines belong to the same paragraph, which larger lines are headings, and which text is bold or italic. Simple documents come through almost perfectly. Complex layouts need some tidying.',
                ],
            ],
            [
                'h' => 'Editable text or exact look?',
                'p' => [
                    'The tool offers two modes, and picking the right one saves time later.',
                ],
                'ul' => [
                    'Editable text rebuilds paragraphs and headings so you can rewrite, cut and paste freely. Choose it for contracts, CVs, letters and reports you want to change.',
                    'Exact look places each page into Word exactly as it appears. Choose it when the appearance matters more than editing, for example a designed brochure you only need to annotate.',
                ],
            ],
            [
                'h' => 'Text PDF or scanned PDF?',
                'p' => [
                    'Before converting, open the PDF and try to select a sentence with your mouse. If you can highlight individual words, it is a text PDF and will convert into editable text. If the whole page highlights as one block, or nothing highlights at all, the pages are pictures from a scanner or phone camera.',
                    'Scanned pages come into Word as pictures, because there is no text inside them to extract. To edit those words, turn the pages into images with the PDF to JPG tool, then run them through Image to Text, which reads the words with OCR. Check the result carefully, as OCR can confuse similar characters such as 0 and O.',
                ],
            ],
            [
                'h' => 'A tidy-up checklist after converting',
                'ul' => [
                    'Tables: the text arrives, but column widths and merged cells may need adjusting.',
                    'Columns: two-column layouts such as newsletters can come through as one column. Read the order of the paragraphs.',
                    'Headers, footers and page numbers: re-add them with Word\'s own header and footer tools so they update correctly.',
                    'Fonts: if the PDF used a font your computer does not have, Word substitutes a similar one. Pick a standard font for the whole document if spacing looks odd.',
                    'Line breaks: if some paragraphs break mid-sentence, use Find and Replace or simply join the lines.',
                ],
            ],
            [
                'h' => 'Worked example: updating an old CV',
                'p' => [
                    'Say the only copy of your CV is a PDF you exported two years ago. Convert it in Editable text mode, open the .docx in Word or Google Docs, and apply Word\'s Heading 1 and Heading 2 styles to the section titles. That one step makes the rest of the editing easier, because the layout now follows styles rather than manual formatting. Update the content, then export a fresh PDF with the Word to PDF tool when you send it out.',
                ],
            ],
            [
                'h' => 'Confidential documents',
                'p' => [
                    'Payslips, contracts, bank statements and ID documents are exactly the files people hesitate to upload to a website. Here the PDF is read and converted by your own browser, so it never leaves your device and there is nothing to store. If the PDF is protected with a password, you type it into the page and it is used only to open the file locally.',
                ],
            ],
        ],
    ],

    'heic-to-jpg' => [
        'updated' => '2026-12-13',
        'title' => 'HEIC photos explained, and how to convert them without problems',
        'sections' => [
            [
                'h' => 'What HEIC is and why your iPhone uses it',
                'p' => [
                    'HEIC is the photo format iPhones and iPads have used by default since iOS 11. It uses a modern compression method that keeps the same visible quality as JPG in roughly half the file size, which matters when a phone holds thousands of photos.',
                    'The catch is support. Many upload forms, older versions of Windows, some photo printers and a lot of web software still only accept JPG or PNG. When a site says "unsupported file type" for a photo straight from an iPhone, HEIC is almost always the reason.',
                ],
            ],
            [
                'h' => 'Which output format to choose',
                'ul' => [
                    'JPG: the safe choice for forms, email, printing services and anyone on an older computer. The default 90% quality looks the same as the original to the eye.',
                    'PNG: lossless, so no further quality is lost, but files are often five to ten times larger than JPG. Use it only when you plan to edit the picture heavily afterwards.',
                    'WebP: smaller than JPG at similar quality, good for websites, but some apps and forms still reject it.',
                ],
            ],
            [
                'h' => 'Converting many photos at once',
                'p' => [
                    'You can drop a whole batch from your Photos export or Files app. Each picture is converted in your browser, and you can download them one by one or all together as a single ZIP. On a phone, a ZIP is the easiest way to save a large batch, since you only confirm one download.',
                    'Large batches use memory. If your device slows down with a few hundred photos, convert them in groups of 50 or so.',
                ],
            ],
            [
                'h' => 'Dates and locations are removed',
                'p' => [
                    'Converted photos do not keep the camera details, the date taken or the GPS location stored in the original. That is good for privacy when you post or send photos, because the location of your home or office is not hidden inside the file.',
                    'It also means that some gallery apps will sort the converted copies by the date you converted them, not the date you took them. If you are building a photo archive, keep the original HEIC files as your master copies.',
                ],
            ],
            [
                'h' => 'Stopping the problem at the source',
                'p' => [
                    'If you regularly need JPG, there are two settings on the iPhone worth knowing:',
                ],
                'ul' => [
                    'Settings > Camera > Formats > Most Compatible makes the camera save new photos as JPG. Files will be larger.',
                    'Settings > Photos > Transfer to Mac or PC > Automatic converts photos to JPG when you copy them to a computer by cable.',
                ],
                'after' => [
                    'Live Photos are converted as a still picture. The short video part is not included in the JPG.',
                ],
            ],
            [
                'h' => 'Private by design',
                'p' => [
                    'Personal photos are some of the most sensitive files people own. The conversion runs inside your browser using WebAssembly, so your pictures are never uploaded or stored on a server.',
                ],
            ],
        ],
    ],

    'rar-to-zip' => [
        'updated' => '2026-12-13',
        'title' => 'RAR or ZIP? What the difference is and how to convert safely',
        'sections' => [
            [
                'h' => 'Why ZIP opens everywhere and RAR does not',
                'p' => [
                    'ZIP is an open format. Windows, macOS, Android and the iPhone Files app can all open ZIP files with no extra software. RAR was created for the WinRAR program, and while free tools can read it, most computers and phones cannot open it out of the box. That is why a RAR attachment often ends with "I can\'t open this file".',
                    'Converting to ZIP keeps every file and folder exactly as it was inside the archive. Only the container changes.',
                ],
            ],
            [
                'h' => 'How the conversion works',
                'p' => [
                    'The tool unpacks the RAR archive inside your browser tab, reads every file into memory, then writes a standard ZIP. Both RAR 4 and RAR 5 archives are supported. Photos, videos and other files that are already compressed are stored as they are, which keeps the conversion quick.',
                    'The ZIP can come out slightly larger than the RAR. RAR\'s "solid" mode compresses many similar files together very tightly, and ZIP compresses each file on its own. The contents are identical either way.',
                ],
            ],
            [
                'h' => 'Password-protected archives',
                'p' => [
                    'If the RAR has a password, the tool asks for it and uses it only in your browser to open the archive. The ZIP you download is not password-protected. If the files are sensitive, keep the ZIP somewhere private, or send it through a service that protects the files in another way.',
                ],
            ],
            [
                'h' => 'What cannot be converted in a browser',
                'ul' => [
                    'Split archives such as file.part1.rar and file.part2.rar. Join and extract those with WinRAR or 7-Zip on a computer.',
                    'Damaged archives, usually from a download that stopped early. Download the file again and retry.',
                    'Very large archives, several gigabytes in size, which may need more memory than a browser tab can use, especially on phones.',
                ],
            ],
            [
                'h' => 'Check what is inside before you open it',
                'p' => [
                    'An archive is a common way to deliver malware, because the files inside are hidden until it is opened. After converting, look at the list of files before extracting them. Be suspicious of a program file such as .exe, .scr, .bat or .js inside an archive that was meant to contain documents or photos, and of names like invoice.pdf.exe that hide the real extension. Only open archives from people and sites you trust.',
                ],
            ],
            [
                'h' => 'Worked example',
                'p' => [
                    'A supplier emails you a RAR of product photos, and your work laptop does not allow you to install software. Drop the RAR here, wait for the ZIP to download, then double-click it in File Explorer or Finder. If you need to pass the photos on, sending the ZIP saves the next person from the same problem.',
                ],
            ],
        ],
    ],

    'qr-generator' => [
        'updated' => '2026-12-13',
        'title' => 'How to make a QR code that scans first time, on screen and in print',
        'sections' => [
            [
                'h' => 'Static codes: what you get here',
                'p' => [
                    'The codes made here are static: the link, text or Wi-Fi details are stored inside the pattern itself. They never expire, need no account and work without any company in the middle. The trade-off is that the content cannot be changed after printing, and scans cannot be counted.',
                    'Paid "dynamic" QR services store a short redirect link instead, which lets them change the destination and count scans. They also stop working if you stop paying, and the service sees every scan. For a menu, a business card or a Wi-Fi sign, a static code is usually the better choice.',
                ],
            ],
            [
                'h' => 'What is stored for each type',
                'ul' => [
                    'Link or text: the exact text you type. Links should start with https:// so phones offer to open them.',
                    'Wi-Fi: the network name, password and security type in the standard WIFI format that iPhone and Android cameras understand.',
                    'Contact card: a vCard with the name, phone number and email, which phones offer to save as a new contact.',
                    'Phone, SMS and email: a ready-to-use call, text message or email with the details filled in.',
                ],
            ],
            [
                'h' => 'Error correction levels',
                'p' => [
                    'Error correction adds spare data so the code still scans when part of it is dirty, scratched or covered. More correction means more dots, so the same content needs a denser pattern.',
                ],
                'ul' => [
                    'L (7%): the smallest pattern, fine for clean screens.',
                    'M (15%): the default and a good balance for most uses.',
                    'Q (25%): for codes on packaging or outdoor posters that may get scuffed.',
                    'H (30%): for print, for very small codes, and whenever you place a logo over the middle.',
                ],
            ],
            [
                'h' => 'How big to print it',
                'p' => [
                    'A common rule of thumb is that a code should be at least one tenth as wide as the distance it will be scanned from. A code on a table menu read from 30 cm away can be around 3 cm wide, while a poster read from 3 metres away needs a code around 30 cm wide. Long links create denser patterns, so give them extra room or use a shorter address.',
                    'Download SVG for anything printed. It is a vector file, so it stays perfectly sharp at any size. PNG is best for websites, social media and documents.',
                ],
            ],
            [
                'h' => 'Colours and contrast',
                'p' => [
                    'Phones look for dark modules on a light background. Brand colours are fine as long as the code is clearly darker than the background. Avoid light codes on dark backgrounds, which some scanners cannot read, and keep the empty margin (quiet zone) around the code rather than cropping it.',
                ],
            ],
            [
                'h' => 'A test before printing',
                'ul' => [
                    'Scan the code with at least two different phones, ideally one iPhone and one Android.',
                    'Scan it at the real size and distance, from a printout, not only from your screen.',
                    'Check that the link opens the right page and that Wi-Fi codes actually connect.',
                ],
            ],
        ],
    ],

    'loan-calculator' => [
        'updated' => '2026-12-13',
        'title' => 'Understanding loan EMIs: how the monthly payment is worked out',
        'sections' => [
            [
                'h' => 'How an EMI is built',
                'p' => [
                    'An equated monthly instalment stays the same every month, but what it pays for changes over time. Early on, most of the payment covers interest, because the balance is at its highest. As the balance falls, the interest part shrinks and more of each payment goes toward the loan itself.',
                    'For example, on AED 100,000 at 7% a year over five years, the EMI is about AED 1,980. In the first month about AED 583 is interest and about AED 1,397 repays the loan. By the final year, almost all of each payment reduces the balance. The yearly schedule in the calculator shows this shift clearly.',
                ],
            ],
            [
                'h' => 'Flat rate or reducing rate?',
                'p' => [
                    'Some personal and car loans, particularly in the UAE, quote a flat rate. A flat rate charges interest on the original amount for the whole term, even though you are paying it down every month. A reducing rate charges interest only on what you still owe.',
                    'The difference is large. AED 100,000 over five years at a 4% flat rate costs AED 20,000 in interest, or AED 2,000 a month. At a 4% reducing rate the EMI is about AED 1,842 and the total interest about AED 10,500. A 4% flat rate costs about the same as a 7.4% reducing rate. Switch the rate type in the calculator to compare any two offers fairly.',
                ],
            ],
            [
                'h' => 'How the term changes the total cost',
                'p' => [
                    'A longer term lowers the monthly payment but raises the total interest. On AED 100,000 at 7% reducing:',
                ],
                'ul' => [
                    'Three years: about AED 3,088 a month and AED 11,160 in total interest.',
                    'Five years: about AED 1,980 a month and AED 18,810 in total interest.',
                ],
                'after' => [
                    'The same pattern applies to mortgages, only bigger. AED 1,000,000 at 4.5% costs about AED 377,000 in interest over 15 years and about AED 667,500 over 25 years. Choose the shortest term whose monthly payment you can comfortably afford.',
                ],
            ],
            [
                'h' => 'What the calculator does not include',
                'ul' => [
                    'Processing or arrangement fees, which banks often charge as a percentage of the loan.',
                    'Life and property insurance that the bank requires.',
                    'Early settlement fees if you repay the loan ahead of schedule.',
                    'Promotional rates that change after the first year or two.',
                ],
                'after' => [
                    'Ask the bank for the annual percentage rate (APR) and the full repayment schedule, then compare that against the figures here.',
                ],
            ],
            [
                'h' => 'Using it to compare two offers',
                'p' => [
                    'Enter each offer with its own rate type and term, then compare the total paid rather than the monthly payment alone. A lower EMI over a longer term often costs more in the end. In the UAE, banks generally keep your total monthly loan payments under half of your salary, so check that the EMI also fits that limit with your other commitments.',
                    'This is a planning tool, not financial advice. The bank\'s offer letter is always the final figure.',
                ],
            ],
        ],
    ],

    'percentage-calculator' => [
        'updated' => '2026-12-13',
        'title' => 'Percentages made simple: which formula to use and when',
        'sections' => [
            [
                'h' => 'Four questions, four formulas',
                'p' => [
                    'Almost every percentage problem is one of the four questions on this page. Picking the right one is most of the work:',
                ],
                'ul' => [
                    'What is X% of Y? Use it for tips, commissions, VAT and interest. Formula: Y x X / 100.',
                    'X is what percent of Y? Use it for exam scores, completion rates and budget shares. Formula: X / Y x 100.',
                    'Percentage increase or decrease: use it for price rises, salary changes and sales growth. Formula: (new - old) / old x 100.',
                    'Discount or markup: use it for sale prices. Formula: price - price x discount / 100. Enter a negative percentage for a markup.',
                ],
            ],
            [
                'h' => 'Worked examples',
                'ul' => [
                    'VAT at 5% on AED 840: 840 x 5 / 100 = AED 42, so the total is AED 882.',
                    'Score of 45 out of 60: 45 / 60 x 100 = 75%.',
                    'Rent rising from AED 80,000 to AED 88,000: (88,000 - 80,000) / 80,000 x 100 = a 10% increase.',
                    '25% off AED 200: 200 - 50 = AED 150.',
                ],
            ],
            [
                'h' => 'Working backwards from a total',
                'p' => [
                    'A common mistake is removing a percentage by subtracting it from the total. If a price of AED 1,050 includes 5% VAT, the price before VAT is 1,050 / 1.05 = AED 1,000, not 1,050 minus 5% (which gives AED 997.50). The same applies to discounts: if a sale price of AED 150 is 25% off, the original price is 150 / 0.75 = AED 200.',
                ],
            ],
            [
                'h' => 'Traps worth knowing',
                'ul' => [
                    'Rises and falls are not symmetrical. A 50% fall followed by a 50% rise leaves you at 75% of where you started.',
                    'Discounts stack by multiplying, not adding. 20% off and then a further 10% off is 28% off in total, not 30%.',
                    'Percentage points are not percentages. An interest rate going from 3% to 5% is a rise of 2 percentage points, but a 66.7% increase in the rate.',
                    'A change from zero cannot be expressed as a percentage, because there is nothing to divide by.',
                ],
            ],
            [
                'h' => 'Using the same formulas in a spreadsheet',
                'p' => [
                    'Every answer shows the formula it used, so you can copy the logic into Excel or Google Sheets. With the old value in A2 and the new value in B2, percentage change is =(B2-A2)/ABS(A2)*100. X% of Y, with X in A2 and Y in B2, is =B2*A2/100. Format the cell as a number rather than a percentage when you multiply by 100 yourself, or the result will be 100 times too big.',
                ],
            ],
        ],
    ],

    'json-formatter' => [
        'updated' => '2026-12-13',
        'title' => 'Reading, fixing and tidying JSON: a field guide',
        'sections' => [
            [
                'h' => 'What formatting does',
                'p' => [
                    'JSON from an API or a log file usually arrives on a single line to save space. Formatting parses the text and prints it again with line breaks and indentation, so you can see the structure: which keys belong to which object and where each array starts and ends. Minifying does the opposite, removing every unnecessary space before the JSON goes into code, a URL or a config value.',
                    'You can indent with 2 spaces, 4 spaces or tabs. Use whatever your project already uses, so the formatted file does not create noise in version control.',
                ],
            ],
            [
                'h' => 'The errors that break JSON most often',
                'p' => [
                    'JSON is stricter than JavaScript. When the validator reports a problem, it shows the line and column where parsing stopped. The actual mistake is often just before that point. These are the usual causes:',
                ],
                'ul' => [
                    'A trailing comma after the last item: {"a": 1,} is invalid.',
                    'Single quotes: \'name\' must be written as "name".',
                    'Keys without quotes: {name: "x"} must be {"name": "x"}.',
                    'Comments: // and /* */ are not allowed in standard JSON.',
                    'Curly "smart quotes" pasted from Word, email or chat apps instead of straight quotes.',
                    'Values that only exist in JavaScript, such as undefined, NaN or Infinity.',
                ],
            ],
            [
                'h' => 'Sorting keys to compare two payloads',
                'p' => [
                    'Two API responses can contain the same data with keys in a different order, which makes them hard to compare by eye. Sort keys rearranges every object alphabetically, at every level. Sort both documents, then paste them into the Text Compare tool to see only the real differences.',
                ],
            ],
            [
                'h' => 'Large numbers can lose precision',
                'p' => [
                    'JavaScript stores numbers as 64-bit floating point, which represents whole numbers exactly only up to 9,007,199,254,740,991 (2 to the power of 53, minus 1). A larger ID such as 9007199254740993 may come out as 9007199254740992 after any JavaScript tool parses it, this one included. If your system uses very large IDs, send them as strings in the JSON so they stay exact.',
                ],
            ],
            [
                'h' => 'Keeping private data private',
                'p' => [
                    'API responses often contain access tokens, customer emails and internal IDs. Many online formatters send what you paste to their server. Here the formatting uses your browser\'s built-in JSON engine, so nothing you paste leaves your device. You can confirm this in your browser\'s developer tools: open the Network tab, format a document, and no new request appears.',
                ],
            ],
        ],
    ],

    'password-generator' => [
        'updated' => '2026-12-13',
        'title' => 'How strong is strong enough? A guide to password length and entropy',
        'sections' => [
            [
                'h' => 'Entropy in plain words',
                'p' => [
                    'Password strength is measured in bits of entropy, which describe how many guesses an attacker would need in the worst case. Each extra bit doubles the number of guesses. For a randomly generated password, the entropy is the length multiplied by the bits each character adds, and each character adds more bits when it is chosen from a bigger set.',
                    'This only holds for passwords that are truly random, like the ones generated here using your browser\'s cryptographically secure random number generator. A password you invent yourself, such as a word with a number and a symbol at the end, is far weaker than its length suggests, because attackers try those patterns first.',
                ],
            ],
            [
                'h' => 'What the settings here give you',
                'p' => [
                    'With lower case, upper case, digits and symbols all switched on and look-alike characters such as 0, O, 1 and l removed, each character is picked from 78 possibilities, which adds about 6.3 bits. That gives:',
                ],
                'ul' => [
                    '12 characters: about 75 bits, a sensible minimum for accounts that matter.',
                    '16 characters: about 100 bits, strong for email, banking and work accounts.',
                    '20 characters, the default: about 126 bits, more than enough for anything.',
                ],
                'after' => [
                    'To put 75 bits in context, an attacker making a trillion guesses per second would need over a thousand years to try every possibility.',
                ],
            ],
            [
                'h' => 'Passphrases: easier to type, longer to reach the same strength',
                'p' => [
                    'A passphrase strings together random words, such as plan-poet-bank-pine-army. Each word here is drawn from a list of 547 short words and adds about 9.1 bits, so a passphrase needs more words than you might expect. Five words give about 45 bits, which is fine for low-value logins. For a password manager\'s master password, use eight or more words, which gives about 73 bits, or add the optional number for extra strength.',
                    'The advantage of a passphrase is that you can type and remember it, which matters for the one or two passwords you cannot store in a manager.',
                ],
            ],
            [
                'h' => 'When a site rejects your password',
                'p' => [
                    'Some websites limit the symbols they accept or set a maximum length. If a site rejects a generated password, switch off symbols and increase the length by four characters to keep the strength the same. Avoid shortening it below 12 characters.',
                ],
            ],
            [
                'h' => 'Habits that matter more than any single password',
                'ul' => [
                    'Use a different password for every site, so a breach on one site cannot unlock the others.',
                    'Store passwords in a password manager rather than a notes app or a spreadsheet.',
                    'Turn on two-factor authentication for your email first, since it can reset everything else.',
                    'Change a password straight away if a service tells you it was part of a breach.',
                ],
            ],
            [
                'h' => 'Nothing is sent anywhere',
                'p' => [
                    'Generated passwords exist only in this browser tab. The page makes no network request when it creates one, and nothing is saved after you close the tab, so copy the password into your password manager before you leave.',
                ],
            ],
        ],
    ],

    'word-counter' => [
        'updated' => '2026-12-13',
        'title' => 'Word counts, character limits and reading time: a writer\'s guide',
        'sections' => [
            [
                'h' => 'How words are counted',
                'p' => [
                    'The counter splits text using the same Unicode word rules your browser uses for other languages, so it works for English, Arabic, Hindi and most other scripts. Results normally match Microsoft Word and Google Docs to within a word or two. Small differences come from how each program treats hyphenated words such as long-term, numbers such as 3.5, email addresses and links.',
                    'If a teacher or publisher sets a strict limit, check whether headings, footnotes and the reference list count toward it. Rules differ, and paste only the parts that count.',
                ],
            ],
            [
                'h' => 'Characters with and without spaces',
                'p' => [
                    'Most limits on the web count characters including spaces. Some common ones:',
                ],
                'ul' => [
                    'A post on X: 280 characters.',
                    'A meta description in search results: about 150 to 160 characters are usually shown before it is cut off.',
                    'A standard SMS: 160 characters, but only 70 when the message contains Arabic, emoji or other characters outside the basic Latin set.',
                    'Application forms often state limits in characters, not words. Check which one the form means.',
                ],
            ],
            [
                'h' => 'Reading time and speaking time',
                'p' => [
                    'Reading time uses 230 words per minute by default, a typical speed for adults reading on screen. You can change it for your audience: slower for technical material or readers working in a second language, faster for light content. Speaking time uses 130 words per minute, a comfortable pace for a talk or a video voice-over.',
                    'For example, a three-minute speech is about 390 words, and a ten-minute presentation is around 1,300. Leave room for pauses, questions and slides that need explaining.',
                ],
            ],
            [
                'h' => 'Using keyword density sensibly',
                'p' => [
                    'The keyword density list shows the words you use most, with common words such as "the" and "and" removed. It is most useful for spotting repetition: if one word appears far more than any other, the text can feel clumsy, and a synonym or a rewritten sentence usually reads better.',
                    'There is no ideal density to aim for. Search engines look at whether a page answers the reader\'s question, not at how many times a word appears, so write for people first.',
                ],
            ],
            [
                'h' => 'Your draft stays on your device',
                'p' => [
                    'Essays, cover letters and unpublished articles are private work. Everything is counted inside your browser, nothing is uploaded, and the text disappears when you close the tab. Keep your own copy saved elsewhere before you close it.',
                ],
            ],
        ],
    ],

];
