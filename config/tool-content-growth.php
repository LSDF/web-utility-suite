<?php
/** Long-form content for the tools in config/tools-growth.php (same shape as tool-content.php). */

return [
    'compound-interest-calculator' => [
        'steps' => [
            'Type your starting amount and how much you will add each month.',
            'Enter the yearly interest rate or expected return.',
            'Pick the number of years and how often interest compounds.',
            'Read the final balance and scroll the year-by-year table.',
        ],
        'uses' => [
            'Seeing what saving AED 500 a month could become in 10 years.',
            'Comparing a savings account with an investment fund.',
            'Showing a child or a partner why starting early matters.',
        ],
        'tips' => [
            'Try the same numbers with 3%, 6% and 9% to see a realistic range.',
            'Fees matter: a fund that charges 1.5% a year takes a big bite out of long-term growth.',
        ],
    ],
    'savings-goal-calculator' => [
        'steps' => [
            'Enter the amount you want to reach.',
            'Enter what you have already saved.',
            'Choose the number of months and an expected return.',
            'Read your monthly and weekly saving target.',
        ],
        'uses' => [
            'Planning for a car down payment, a wedding, school fees or a trip home.',
            'Building an emergency fund of three to six months of expenses.',
            'Checking whether a deadline is realistic before you commit.',
        ],
        'tips' => [
            'Set up an automatic transfer on payday for the monthly amount so you never have to remember.',
            'If the monthly number is too high, try a longer deadline instead of giving up.',
        ],
    ],
    'mortgage-calculator' => [
        'steps' => [
            'Enter the property price.',
            'Set your down payment percentage.',
            'Enter the interest rate and loan term in years.',
            'Add the upfront fees percentage to see the cash you need.',
        ],
        'uses' => [
            'Checking what you can afford before you start viewing properties.',
            'Comparing a 20-year and a 25-year loan.',
            'Seeing how much a lower interest rate saves you over the whole term.',
        ],
        'tips' => [
            'Banks in the UAE generally limit your total monthly debt payments to half of your salary, so keep the payment well below that.',
            'Fixed rates often last only a few years before switching to a variable rate; test a higher rate to be safe.',
        ],
    ],
    'hourly-wage-calculator' => [
        'steps' => [
            'Type your pay amount.',
            'Choose what period it is for.',
            'Set your hours per day and days per week.',
            'Read your hourly, daily, weekly, monthly and yearly pay.',
        ],
        'uses' => [
            'Comparing a job offer with a monthly salary against hourly freelance work.',
            'Working out your real hourly rate when you work long days.',
            'Checking a part-time offer.',
        ],
        'tips' => [
            'If you regularly work 10 hours instead of 8, set that number: the result shows what your time is really worth.',
        ],
    ],
    'aed-usd-converter' => [
        'steps' => [
            'Type the amount.',
            'Choose USD to AED or AED to USD.',
            'Read the converted amount.',
        ],
        'uses' => [
            'Pricing a product for international buyers in dollars.',
            'Checking a USD invoice or salary in Dirhams.',
            'Comparing prices on US websites.',
        ],
        'tips' => [
            'Card payments in a foreign currency often include a 2 to 3% foreign transaction fee, so check your card terms.',
        ],
    ],
    'freelance-rate-calculator' => [
        'steps' => [
            'Enter the yearly income you want to take home.',
            'Add your yearly business costs.',
            'Set weeks off and realistic billable hours per week.',
            'Add a safety buffer and read your minimum rate.',
        ],
        'uses' => [
            'Setting your first freelance price.',
            'Checking whether a client budget is worth taking.',
            'Moving from hourly to day rates or project prices.',
        ],
        'tips' => [
            'In the UAE, include your freelance permit or licence, visa, health insurance and coworking in costs.',
            'Quote projects by value where you can; the hourly rate is your floor, not your ceiling.',
        ],
    ],
    'roi-calculator' => [
        'steps' => [
            'Enter the amount invested.',
            'Enter the final value or the amount returned.',
            'Optionally add the number of years.',
            'Read ROI, profit and annualised return.',
        ],
        'uses' => [
            'Checking whether equipment, a course or a campaign paid for itself.',
            'Comparing two investments held for different lengths of time.',
        ],
        'tips' => [
            'Include every cost in the amount invested, such as fees, delivery and your own time if it matters.',
        ],
    ],
    'working-days-calculator' => [
        'steps' => [
            'Choose the start and end dates.',
            'Select your weekend.',
            'Paste any public holiday dates, one per line.',
            'Read the number of working days.',
        ],
        'uses' => [
            'Counting a notice period or probation period.',
            'Planning a project deadline.',
            'Working out how many leave days a trip will use.',
        ],
        'tips' => [
            'Both the start and end dates are counted. If your contract says otherwise, move the start date by one day.',
        ],
    ],
    'profit-margin-calculator' => [
        'steps' => [
            'Enter your cost per item.',
            'Enter your selling price.',
            'Choose whether the price includes VAT.',
            'Read your margin, markup and profit per sale.',
        ],
        'uses' => [
            'Checking menu prices for a restaurant or cafe.',
            'Pricing products on an online store.',
            'Seeing if a discount still leaves you profit.',
        ],
        'tips' => [
            'Include packaging, delivery app commission and card fees in your cost to see the real margin.',
        ],
    ],
    'markup-calculator' => [
        'steps' => [
            'Enter your cost.',
            'Choose markup or margin and the percentage.',
            'Choose whether to add VAT.',
            'Read the selling price.',
        ],
        'uses' => [
            'Pricing new stock.',
            'Setting a wholesale and a retail price.',
            'Making sure every product hits a target margin.',
        ],
        'tips' => [
            'Round the final price to a number that feels natural to customers, like 49 or 55, then check the margin again in the profit margin calculator.',
        ],
    ],
    'break-even-calculator' => [
        'steps' => [
            'Enter your fixed costs for a month.',
            'Enter your price per unit.',
            'Enter the variable cost per unit.',
            'Read the break-even units and revenue.',
        ],
        'uses' => [
            'Planning a new shop, cafe or online store.',
            'Checking whether a price increase helps.',
            'Deciding how many orders a day you need.',
        ],
        'tips' => [
            'If the daily number looks impossible, the business needs a higher price, lower costs or both before you open.',
        ],
    ],
    'invoice-generator' => [
        'steps' => [
            'Enter your business details and, if you are VAT registered, your TRN.',
            'Enter the client and invoice number.',
            'Add the items with quantity and price.',
            'Click Print or save as PDF.',
        ],
        'uses' => [
            'Freelancers billing a client.',
            'Small shops and home businesses that do not need full accounting software yet.',
            'Sending a quick quote or proforma.',
        ],
        'tips' => [
            'Use a clear numbering system like INV-2026-001 and never reuse a number.',
            'Put your bank name and IBAN in the notes so clients can pay without asking.',
        ],
    ],
    'email-signature-generator' => [
        'steps' => [
            'Enter your name, title and company.',
            'Add phone, email and website.',
            'Pick an accent colour and optionally a logo link.',
            'Copy the preview into your email settings.',
        ],
        'uses' => [
            'Giving a whole team matching signatures.',
            'Looking professional when emailing clients.',
        ],
        'tips' => [
            'Keep it short. Four lines and one colour look more professional than banners and quotes.',
        ],
    ],
    'whatsapp-link-generator' => [
        'steps' => [
            'Enter the country code, for example 971 for the UAE.',
            'Enter the phone number without the leading 0.',
            'Add a message customers will send you.',
            'Copy and share the link.',
        ],
        'uses' => [
            'Adding an order button to your Instagram or TikTok bio.',
            'Putting a WhatsApp QR code on menus and flyers.',
            'A contact button on your website.',
        ],
        'tips' => [
            'A message like "Hi, I want to order from Instagram" tells you which channel is working.',
        ],
    ],
    'utm-builder' => [
        'steps' => [
            'Paste the page URL.',
            'Enter the source, medium and campaign name.',
            'Optionally add content and term.',
            'Copy the finished link.',
        ],
        'uses' => [
            'Seeing whether Instagram or TikTok brings more website orders.',
            'Tracking each email newsletter.',
            'Telling two versions of an ad apart.',
        ],
        'tips' => [
            'Pick one naming style and stick to it. instagram and Instagram show as two different sources.',
            'Shorten long UTM links before posting them where people can see them.',
        ],
    ],
    'roas-calculator' => [
        'steps' => [
            'Enter your ad spend.',
            'Enter revenue from those ads.',
            'Enter your profit margin.',
            'Compare your ROAS with the break-even ROAS.',
        ],
        'uses' => [
            'Checking campaign results each week.',
            'Deciding which ads to scale and which to stop.',
            'Explaining results to a client.',
        ],
        'tips' => [
            'Ad platforms often over-count sales. Compare their numbers with your real orders.',
        ],
    ],
    'cpm-calculator' => [
        'steps' => [
            'Enter ad spend.',
            'Enter impressions and clicks.',
            'Optionally enter conversions.',
            'Read CPM, CPC, CTR and cost per conversion.',
        ],
        'uses' => [
            'Comparing ads across Meta, TikTok and Google on the same terms.',
            'Reporting results to clients.',
            'Estimating budget for a target number of clicks.',
        ],
        'tips' => [
            'A low CPM with a very low CTR usually means the ad is reaching people who are not interested.',
        ],
    ],
    'conversion-rate-calculator' => [
        'steps' => [
            'Enter visitors and conversions.',
            'Enter average value per conversion.',
            'Set a target rate.',
            'Read the revenue difference.',
        ],
        'uses' => [
            'Measuring a landing page.',
            'Justifying time spent on improving a website.',
            'Comparing traffic sources.',
        ],
        'tips' => [
            'Improving conversion is often cheaper than buying more traffic.',
        ],
    ],
    'customer-lifetime-value-calculator' => [
        'steps' => [
            'Enter average order value.',
            'Enter purchases per year and years retained.',
            'Enter your margin.',
            'Read lifetime value and max acquisition cost.',
        ],
        'uses' => [
            'Setting an ad budget per customer.',
            'Deciding if a loyalty programme is worth it.',
            'Valuing regular customers of a restaurant or salon.',
        ],
        'tips' => [
            'Small improvements in how long customers stay raise lifetime value more than most price increases.',
        ],
    ],
    'meta-tag-generator' => [
        'steps' => [
            'Enter the page title and description.',
            'Add the page URL and share image.',
            'Check the length notes and preview.',
            'Copy the tags into your page head.',
        ],
        'uses' => [
            'Setting up a new landing page.',
            'Fixing ugly link previews on WhatsApp and social media.',
            'Writing better search snippets.',
        ],
        'tips' => [
            'Write the description for people, not for search engines: say what they get and why they should click.',
        ],
    ],
    'social-character-counter' => [
        'steps' => [
            'Paste or type your post.',
            'Check the tick or cross for each platform.',
            'Trim the post until it fits where you need it.',
        ],
        'uses' => [
            'Writing one caption to use on several platforms.',
            'Keeping bios under 150 characters.',
            'Making sure ad text is not cut off.',
        ],
        'tips' => [
            'Front-load the important words: most feeds cut captions after about 125 characters.',
        ],
    ],
    'instagram-fonts' => [
        'steps' => [
            'Type your text.',
            'Look through the styles.',
            'Copy the line you want and paste it into the app.',
        ],
        'uses' => [
            'Making your name or bio stand out.',
            'Highlighting one word in a caption.',
            'Styling a WhatsApp status.',
        ],
        'tips' => [
            'Use fancy text for one short phrase, not the whole caption. It is harder to read.',
        ],
    ],
    'engagement-rate-calculator' => [
        'steps' => [
            'Enter likes, comments and shares or saves.',
            'Enter followers.',
            'Optionally enter reach.',
            'Read the rates.',
        ],
        'uses' => [
            'Reporting results to a client or manager.',
            'Checking an influencer before paying them.',
            'Finding which content type works best.',
        ],
        'tips' => [
            'Saves and shares are stronger signals than likes; track them separately.',
        ],
    ],
    'social-media-image-resizer' => [
        'steps' => [
            'Choose or drop your photo.',
            'Pick the platform size.',
            'Choose fill or fit and move the photo into place.',
            'Download the JPG.',
        ],
        'uses' => [
            'Turning one photo into a post, a story and a cover.',
            'Making YouTube thumbnails the right shape.',
            'Getting a profile picture to sit in the centre.',
        ],
        'tips' => [
            'Keep text and faces away from the edges; apps often crop previews.',
        ],
    ],
    'hashtag-generator' => [
        'steps' => [
            'Describe what your post is about and where.',
            'Choose the platform.',
            'Generate and pick the tags that truly match.',
        ],
        'uses' => [
            'Finding local tags for a restaurant or shop.',
            'Getting ideas for a new niche.',
            'Building a few tag sets to rotate.',
        ],
        'tips' => [
            'Niche and local tags bring the right people. Huge tags like #love bring almost nothing.',
        ],
    ],
    'instagram-bio-generator' => [
        'steps' => [
            'Describe yourself or your business.',
            'Pick a tone and account type.',
            'Copy the bio you like and make it yours.',
        ],
        'uses' => [
            'Setting up a new business page.',
            'Refreshing an old bio.',
            'Writing bios for client accounts.',
        ],
        'tips' => [
            'Check the length with the character counter after editing.',
        ],
    ],
    'youtube-title-generator' => [
        'steps' => [
            'Describe the video.',
            'Choose a tone and long video or Short.',
            'Pick a title and match the thumbnail text to it.',
        ],
        'uses' => [
            'Planning a new video.',
            'Testing better titles on old videos.',
            'Writing titles for Shorts.',
        ],
        'tips' => [
            'The title and thumbnail should work together, not repeat the same words.',
        ],
    ],
    'product-description-generator' => [
        'steps' => [
            'List the product name and key facts.',
            'Choose tone and length.',
            'Generate, then edit to add your own voice.',
        ],
        'uses' => [
            'Filling a new online store quickly.',
            'Rewriting supplier descriptions so they are not duplicates.',
            'Writing listings for social commerce.',
        ],
        'tips' => [
            'Give real details like size, material and who it is for. Better input gives better copy.',
        ],
    ],
    'email-writer' => [
        'steps' => [
            'Describe the email you need.',
            'Choose a tone and length.',
            'Fill in the placeholders and send it from your own email.',
        ],
        'uses' => [
            'Chasing an unpaid invoice politely.',
            'Following up after a meeting.',
            'Replying to a complaint calmly.',
        ],
        'tips' => [
            'Read it once out loud before sending. If it does not sound like you, change a few words.',
        ],
    ],
    'ad-copy-generator' => [
        'steps' => [
            'Describe the offer and who it is for.',
            'Choose the ad platform and tone.',
            'Pick the best lines and test them against each other.',
        ],
        'uses' => [
            'Launching a new campaign.',
            'Refreshing ads that stopped working.',
            'Writing ad copy for clients.',
        ],
        'tips' => [
            'Lead with the benefit and the offer, then the call to action.',
        ],
    ],
    'blog-outline-generator' => [
        'steps' => [
            'Enter the topic.',
            'Choose the audience and depth.',
            'Use the outline as your writing plan.',
        ],
        'uses' => [
            'Planning a blog for your business website.',
            'Briefing a writer.',
            'Making sure a guide does not miss key questions.',
        ],
        'tips' => [
            'Add a section with something only you know, like a real example or your own numbers.',
        ],
    ],
    'paraphrasing-tool' => [
        'steps' => [
            'Paste the text.',
            'Choose a style and the number of versions.',
            'Pick the version you like and adjust it.',
        ],
        'uses' => [
            'Making a long email clearer.',
            'Simplifying instructions for customers.',
            'Shortening a caption.',
        ],
        'tips' => [
            'Use the Simple style for customer messages; short sentences get read.',
        ],
    ],
    'grammar-checker' => [
        'steps' => [
            'Paste your text.',
            'Choose American or British spelling.',
            'Choose light fixes or polish.',
            'Copy the corrected text.',
        ],
        'uses' => [
            'Checking an important email before sending.',
            'Proofreading a website page or CV.',
            'Cleaning up social posts.',
        ],
        'tips' => [
            'Read the change list. It is the fastest way to stop making the same mistake.',
        ],
    ],
    'business-name-generator' => [
        'steps' => [
            'Describe your business.',
            'Choose a style and length.',
            'Shortlist three names and check availability.',
        ],
        'uses' => [
            'Starting a new business or side project.',
            'Naming a product line.',
            'Renaming a brand.',
        ],
        'tips' => [
            'Say the name out loud and type it once. If people mishear or misspell it, keep looking.',
        ],
    ],
    'regex-tester' => [
        'steps' => [
            'Enter the pattern and flags.',
            'Paste test text.',
            'Check the highlighted matches and groups.',
            'Optionally test a replacement.',
        ],
        'uses' => [
            'Building validation for emails or phone numbers.',
            'Cleaning data with find and replace.',
            'Debugging a pattern from someone else\'s code.',
        ],
        'tips' => [
            'Use the g flag to find all matches and m when ^ and $ should work per line.',
        ],
    ],
    'csv-json-converter' => [
        'steps' => [
            'Paste CSV or JSON.',
            'Check the direction and delimiter.',
            'Copy or download the result.',
        ],
        'uses' => [
            'Turning a spreadsheet export into JSON for an app.',
            'Opening an API response in Excel.',
            'Moving product lists between systems.',
        ],
        'tips' => [
            'Excel in some regions saves CSV with semicolons; pick that delimiter if columns look merged.',
        ],
    ],
    'sql-formatter' => [
        'steps' => [
            'Paste your SQL.',
            'Choose upper or lower case keywords.',
            'Copy the formatted query.',
        ],
        'uses' => [
            'Reading a query copied from logs.',
            'Sharing SQL in a code review or chat.',
            'Tidying queries in documentation.',
        ],
        'tips' => [
            'Never paste queries containing real customer data or passwords into any website, even one that runs locally.',
        ],
    ],
    'markdown-to-html' => [
        'steps' => [
            'Paste or type Markdown.',
            'Check the preview.',
            'Copy or download the HTML.',
        ],
        'uses' => [
            'Turning notes or a README into a web page.',
            'Writing blog posts in Markdown.',
            'Formatting AI output that came back as Markdown.',
        ],
        'tips' => [
            'Two spaces or a blank line separate paragraphs in Markdown.',
        ],
    ],
    'html-entity-encoder' => [
        'steps' => [
            'Paste your text.',
            'Choose encode or decode.',
            'Copy the result.',
        ],
        'uses' => [
            'Showing code examples on a web page.',
            'Cleaning text copied from emails.',
            'Debugging double-encoded characters.',
        ],
        'tips' => [
            'Modern pages using UTF-8 do not need accented letters encoded; only < > & and quotes.',
        ],
    ],
    'slug-generator' => [
        'steps' => [
            'Paste titles, one per line.',
            'Choose separator, small words and max length.',
            'Copy the slugs.',
        ],
        'uses' => [
            'Creating product URLs for an online store.',
            'Naming blog post URLs.',
            'Cleaning file names.',
        ],
        'tips' => [
            'Do not change a slug after a page is live unless you add a redirect.',
        ],
    ],
    'image-cropper' => [
        'steps' => [
            'Choose or drop an image.',
            'Pick an aspect ratio or Free.',
            'Drag on the image to draw the crop box.',
            'Download.',
        ],
        'uses' => [
            'Cropping a passport or profile photo.',
            'Making a square product photo.',
            'Removing clutter from the edges of a picture.',
        ],
        'tips' => [
            'Crop first, then resize: you keep more detail that way.',
        ],
    ],
    'rotate-flip-image' => [
        'steps' => [
            'Choose or drop an image.',
            'Rotate, flip or straighten.',
            'Choose a format and download.',
        ],
        'uses' => [
            'Fixing sideways phone photos.',
            'Mirroring a selfie so text reads correctly.',
            'Straightening a document photo.',
        ],
        'tips' => [
            'After straightening, use the cropper to cut off the filled corners.',
        ],
    ],
    'add-watermark' => [
        'steps' => [
            'Choose or drop a photo.',
            'Type text or choose a logo file.',
            'Set position, size and opacity.',
            'Download.',
        ],
        'uses' => [
            'Branding food and product photos for social media.',
            'Protecting property or car listing photos.',
            'Marking proofs sent to clients.',
        ],
        'tips' => [
            'A transparent PNG logo at about 50% opacity looks professional without hiding the photo.',
        ],
    ],
    'image-to-base64' => [
        'steps' => [
            'Choose or drop an image.',
            'Pick the output format.',
            'Copy the result into your code.',
        ],
        'uses' => [
            'Embedding a small logo in an HTML email.',
            'Putting an icon in a CSS file.',
            'Testing an API that expects Base64 images.',
        ],
        'tips' => [
            'Compress the image first; every kilobyte becomes more text.',
        ],
    ],
    'favicon-generator' => [
        'steps' => [
            'Choose or drop your logo.',
            'Adjust background and corners.',
            'Download all sizes.',
            'Upload them to your site root and paste the tags.',
        ],
        'uses' => [
            'Adding an icon to a new website.',
            'Updating icons after a rebrand.',
            'Making home screen icons for a web app.',
        ],
        'tips' => [
            'Use just the symbol from your logo for the small sizes, not the full name.',
        ],
    ],
];
