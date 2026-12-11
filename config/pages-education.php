<?php
/**
 * config/pages-education.php
 * Turns /education-guides into a real page (it previously fell through to a
 * 302 redirect because the routes.php entry had no 'type' => 'page').
 * Content: everyday Office skills + defensive "stay safe online" basics.
 */
return [
    'education-guides' => [
        'slug' => 'education-guides',
        'category' => 'Guides',
        'type' => 'page',
        'nav' => 'Education Guides',
        'updated' => '2026-12-11',
        'title' => 'Excel, Word & PowerPoint Tips + How to Spot Phishing | Shehanly',
        'h1' => 'Education guides: Office skills and staying safe online',
        'description' => 'Practical Excel formulas, Word references and PowerPoint animation tips, plus a plain-language guide to spotting phishing and protecting your accounts.',
        'keywords' => 'excel formulas, xlookup, word table of contents, word citations, powerpoint animations, morph transition, how to spot phishing, two factor authentication',
        'intro' => 'Two quick-reference guides in one place: the Office features people search for most often, and the habits that stop the scams and account takeovers that hit everyday users.',
        'body' => [
            ['h2' => 'Excel: the formulas worth knowing'],
            'Every formula starts with an equals sign. Once that clicks, a small set of functions covers most real work, from budgets to sales lists.',
            ['ul' => [
                'Basic maths: =A1+B1, =A1*0.2, and =SUM(A1:A10) for a whole range.',
                'Decisions: =IF(A1>100,"High","Low") returns one value or another based on a test.',
                'Lookups: =XLOOKUP(value, lookup_range, return_range) replaces VLOOKUP and works in any direction. On older versions use =INDEX(return_range, MATCH(value, lookup_range, 0)).',
                'Counting and totals with conditions: =COUNTIF(range, criteria) and =SUMIF(range, criteria, sum_range). Use COUNTIFS and SUMIFS for more than one condition.',
                'Joining text: =TEXTJOIN(" ", TRUE, A1:C1), plus LEFT, RIGHT and MID to cut text apart.',
                'Fixed references: $A$1 stays pointed at the same cell when you copy a formula down a column.',
            ]],
            ['h3' => 'Three features that save hours'],
            ['ul' => [
                'PivotTables (Insert > PivotTable): drag fields into Rows, Columns and Values to summarise thousands of rows in seconds.',
                'Conditional formatting (Home tab): colour cells automatically, for example every invoice past its due date.',
                'Data validation (Data tab): turn a cell into a dropdown list so a shared sheet stays consistent.',
            ]],
            'Google Sheets uses almost identical formulas, so everything above works there too.',

            ['h2' => 'Word: let the program do the formatting'],
            ['ul' => [
                'Use Styles (Home tab) such as Heading 1 and Heading 2 instead of making text bold and big by hand. Styles power the navigation pane and the table of contents.',
                'Table of contents: References > Table of Contents. After editing, right-click it and choose Update Field.',
                'Citations: References > Insert Citation, pick APA, MLA or Chicago from the Style list, then References > Bibliography builds the list for you.',
                'Footnotes and endnotes: References > Insert Footnote.',
                'Cross-references: References > Cross-reference keeps "see Figure 3" correct when content moves.',
                'Mail merge (Mailings tab): connect an Excel list and produce one personalised letter or label per row.',
            ]],
            'Finished document going to a client? Convert it with the free Word to PDF tool so the layout looks the same on every device.',
            ['link' => ['href' => '/word-to-pdf', 'text' => 'Open the Word to PDF converter']],

            ['h2' => 'PowerPoint: animation without the cringe'],
            ['ul' => [
                'Animations tab: Entrance, Emphasis, Exit and Motion Path effects apply to the selected object.',
                'Animation Pane: reorder effects and choose On Click, With Previous or After Previous to control timing.',
                'Triggers: make an animation play only when a specific object is clicked, useful for quizzes.',
                'Slide Master (View tab): set fonts, colours and your logo once for the whole deck.',
                'Morph transition: duplicate a slide, move or resize objects, and Morph animates the change smoothly.',
            ]],
            'Rule of thumb: one purposeful animation per slide beats five decorative ones.',

            ['h2' => 'Staying safe online: spot a scam before it costs you'],
            'Most account takeovers do not involve clever hacking. They start with a message that persuades someone to hand over a password or a code. Knowing the common patterns is the best defence.',
            ['ul' => [
                'Phishing: an email or message pretending to be your bank, a delivery company or your boss, pushing you to click a link and "verify" something.',
                'Smishing and vishing: the same trick by SMS or phone call, often claiming a parcel is held or an account is locked.',
                'Pretexting: someone poses as IT support or a supplier with a believable story to get information.',
                'Baiting: a free download or a found USB stick that installs something harmful once opened.',
            ]],
            ['h3' => 'Habits that block almost all of it'],
            ['ul' => [
                'Pressure is the red flag. Urgent deadlines, threats and "do not tell anyone" are signs to slow down.',
                'Check requests through a channel you already trust: call the number on your card, not the one in the message.',
                'Never type a password or one-time code into a page you reached from an unexpected link.',
                'Turn on two-factor authentication for email, banking and social accounts.',
                'Use a different strong password for every important account, stored in a password manager.',
                'Not sure where a link goes? Decode it first without opening it.',
            ]],
            ['link' => ['href' => '/password-generator', 'text' => 'Generate a strong password in your browser']],
            ['link' => ['href' => '/phishing-url-check-guide', 'text' => 'How to decode a suspicious URL without visiting it']],
            ['h3' => 'Check your own public footprint'],
            'Search your name and usernames the way a stranger would, review which details are visible on your social profiles, and remove location data from photos before posting them. Only look at information that is intentionally public, and use it to protect yourself, never to track or target someone else.',
        ],
        'faq' => [
            ['Do these Excel formulas work in Google Sheets?', 'Yes. SUM, IF, XLOOKUP, COUNTIF, SUMIF and TEXTJOIN all work in Google Sheets with the same syntax.'],
            ['Why does my Word table of contents not update?', 'It only refreshes when asked. Right-click it, choose Update Field, then Update entire table.'],
            ['What is the single best protection against phishing?', 'Two-factor authentication plus never entering a password from a link you did not expect. Together they stop the large majority of account takeovers.'],
        ],
    ],
];
