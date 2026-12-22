<?php
/** How-to, uses and tips for the tools in config/tools-dec22.php. */

return [
    'rotate-pdf' => [
        'steps' => [
            'Drop your PDF into the box.',
            'Click any page that is sideways, or use the buttons to turn all pages.',
            'Press "Save rotated PDF" to download the fixed copy.',
        ],
        'uses' => [
            'Fixing a phone or office scan that came out sideways.',
            'Turning wide tables so they can be read on a screen.',
            'Correcting one upside-down page before sending a contract.',
        ],
        'tips' => [
            'A page turned the wrong way? Keep clicking: four clicks bring it back to the start.',
            'Previews show the first 60 pages, but the "All" buttons turn every page.',
        ],
    ],
    'pdf-page-numbers' => [
        'steps' => [
            'Choose a PDF.',
            'Pick the position and the format.',
            'Set the first number and any pages to leave out.',
            'Press "Add page numbers".',
        ],
        'uses' => [
            'Numbering a thesis or report after joining chapters.',
            'Preparing a set of documents for a lawyer or an authority.',
            'Making printed handouts easy to put back in order.',
        ],
        'tips' => [
            'If the number sits on top of existing text, raise or lower "Distance from the edge".',
            'Merge your files first, then number them, so the count runs through.',
        ],
    ],
    'watermark-pdf' => [
        'steps' => [
            'Choose the PDF.',
            'Type the watermark text and pick a layout and colour.',
            'Adjust strength and size, and list pages if you do not want all of them.',
            'Press "Add watermark".',
        ],
        'uses' => [
            'Marking a quotation or design as a draft.',
            'Writing the receiver\'s name over a copy of an ID so it cannot be reused.',
            'Protecting sample pages of a course or e-book.',
        ],
        'tips' => [
            'On copies of your passport or Emirates ID, write who it is for and the date.',
            'A strength between 12 and 25 keeps the text below readable.',
        ],
    ],
    'sign-pdf' => [
        'steps' => [
            'Choose the PDF.',
            'Draw or type your signature.',
            'Pick the page, then click the spot where it should go.',
            'Press "Sign and download".',
        ],
        'uses' => [
            'Signing a rental form, quotation or permission slip from your phone.',
            'Adding initials to a page.',
            'Returning paperwork while travelling, without a printer.',
        ],
        'tips' => [
            'On a phone, turn the screen sideways for more room to draw.',
            'To sign two places, sign once, then open the signed file and sign again.',
        ],
    ],
    'pdf-to-text' => [
        'steps' => [
            'Choose a PDF.',
            'Turn on page markers if you want to know which page the text came from.',
            'Copy the text or download it as a .txt file.',
        ],
        'uses' => [
            'Quoting from a report without fixing broken lines.',
            'Preparing a document for translation.',
            'Counting the words in a PDF.',
        ],
        'tips' => [
            'Paste the result into our Word Counter for reading time and word totals.',
            'If copying is blocked in your PDF reader, check that you are allowed to reuse the text.',
        ],
    ],
    'pdf-metadata-editor' => [
        'steps' => [
            'Choose a PDF to see its details.',
            'Change any field, or press "Empty all fields".',
            'Press "Save PDF" to get the edited copy.',
        ],
        'uses' => [
            'Removing your employer\'s name before you send a CV.',
            'Giving a brochure a proper title for Google and browser tabs.',
            'Checking who made a document and with which program.',
        ],
        'tips' => [
            'Emptying every field also removes the created and changed dates.',
            'Add keywords to files you archive, so your computer\'s search can find them.',
        ],
    ],
    'pdf-pages-per-sheet' => [
        'steps' => [
            'Choose a PDF.',
            'Pick how many pages go on each sheet and the paper size.',
            'Add borders or change the spacing if you like.',
            'Press "Create sheets".',
        ],
        'uses' => [
            'Printing lecture slides four to a page.',
            'Making pocket-size revision notes.',
            'Giving a client an overview of a long presentation.',
        ],
        'tips' => [
            'Wide slides fit best with 2 or 6 per sheet.',
            'Set the spacing to 0 for the largest possible text.',
        ],
    ],
    'pdf-booklet-maker' => [
        'steps' => [
            'Choose a PDF.',
            'Pick your paper and the reading direction.',
            'Press "Make booklet".',
            'Print on both sides, flip on the short edge, then fold the stack.',
        ],
        'uses' => [
            'Printing an event programme or prayer booklet.',
            'Making a small manual or a children\'s story.',
            'Turning lecture notes into something you can carry.',
        ],
        'tips' => [
            'Test with the first two sheets before you print a long booklet.',
            'Over about 60 pages, make two booklets: a thick stack does not fold flat.',
        ],
    ],
    'reorder-pdf-pages' => [
        'steps' => [
            'Choose a PDF.',
            'Drag pages, or use the arrows on a phone.',
            'Press x under pages you do not need.',
            'Press "Save new order".',
        ],
        'uses' => [
            'Moving an attachment to the end of a file.',
            'Removing blank pages from a scan.',
            'Turning round a document that was scanned from the last page.',
        ],
        'tips' => [
            'Use "Reverse all" for a pile that was scanned upside down.',
            'To bring in pages from another file, merge the PDFs first.',
        ],
    ],
    'grayscale-pdf' => [
        'steps' => [
            'Choose the PDF.',
            'Pick the quality: Normal is right for most printing.',
            'Press "Make black and white".',
        ],
        'uses' => [
            'Cutting the cost of printing a long report.',
            'Saving colour ink at home.',
            'Checking that a chart still makes sense without colour.',
        ],
        'tips' => [
            'Choose "Sharp" for small text, "Smaller file" for email.',
            'For charts, use patterns or labels, because two colours can turn into the same grey.',
        ],
    ],
    'dark-mode-pdf' => [
        'steps' => [
            'Choose the PDF.',
            'Pick a quality.',
            'Press "Make dark PDF" and open the new copy in any reader.',
        ],
        'uses' => [
            'Studying at night without a bright white page.',
            'Reading long papers on a phone with an OLED screen.',
            'Showing notes on a screen in a dark room.',
        ],
        'tips' => [
            'Keep the white original for printing: a dark page uses a lot of ink.',
            'Text becomes part of a picture, so search will not work in the dark copy.',
        ],
    ],
    'flatten-pdf-form' => [
        'steps' => [
            'Fill in the form in your PDF reader and save it.',
            'Drop the saved file here.',
            'Press "Flatten form" and send the new copy.',
        ],
        'uses' => [
            'Sending a finished application or registration form.',
            'Fixing forms that print without the answers.',
            'Joining filled forms, which often lose data when merged.',
        ],
        'tips' => [
            'Check the flattened copy before you send it.',
            'Flatten before merging several forms that use the same field names.',
        ],
    ],
    'merge-odd-even-pdf' => [
        'steps' => [
            'Scan all the front sides to one PDF.',
            'Turn the pile over and scan the back sides to a second PDF.',
            'Choose both files here.',
            'Press "Merge both scans".',
        ],
        'uses' => [
            'Scanning two-sided contracts on a one-sided scanner.',
            'Digitising old books and exam papers.',
            'Repairing files that were scanned in two rounds.',
        ],
        'tips' => [
            'Check the first and last few pages before you throw away the paper.',
            'If the order is wrong, change the "reverse order" setting and merge again.',
        ],
    ],
    'resize-pdf-to-a4' => [
        'steps' => [
            'Choose the PDF.',
            'Pick the new page size and direction.',
            'Add a white margin if your printer cuts the edges.',
            'Press "Resize pages".',
        ],
        'uses' => [
            'Turning a US Letter document into A4 before printing.',
            'Tidying up a PDF made from phone photos.',
            'Meeting the A4 rule of an application website.',
        ],
        'tips' => [
            'Add a 5 mm margin if the edges get lost when printing.',
            'The page size does not change the file size much: use Compress PDF for that.',
        ],
    ],
    'file-splitter' => [
        'steps' => [
            'Choose a file.',
            'Type the biggest size allowed for one part.',
            'Press "Split file" and allow several downloads if your browser asks.',
        ],
        'uses' => [
            'Sending a big file through a mailbox with a size limit.',
            'Copying a file over 4 GB to an old FAT32 USB stick.',
            'Uploading to a form that accepts only small files.',
        ],
        'tips' => [
            'Choose a size a little below the limit: 20 MB for a 25 MB mailbox, because email makes attachments bigger.',
            'On Windows you can also join the parts with the command copy /b.',
        ],
    ],
    'file-joiner' => [
        'steps' => [
            'Download all the parts to one folder.',
            'Choose or drop them here together.',
            'Check the name of the finished file.',
            'Press "Join parts".',
        ],
        'uses' => [
            'Opening a large file that someone emailed in pieces.',
            'Joining files made by HJSplit, 7-Zip volumes ending in .001 or our File Splitter.',
            'Rebuilding a backup that was split across disks.',
        ],
        'tips' => [
            'Compare the size of the joined file with the original.',
            'After joining a .7z.001 set, rename the result to end in .7z.',
        ],
    ],
    'compare-two-files' => [
        'steps' => [
            'Choose the first file.',
            'Choose the second file.',
            'The answer appears by itself.',
        ],
        'uses' => [
            'Checking a backup before you delete the original.',
            'Finding out which "final" version is really different.',
            'Making sure a large download copied without damage.',
        ],
        'tips' => [
            'For text and code, use Text Compare to see the changes line by line.',
            'If the publisher gives a SHA-256 code, use our Hash Generator instead.',
        ],
    ],
    'file-type-checker' => [
        'steps' => [
            'Drop one or more files into the box.',
            'Read the real type under each name.',
            'If the ending is wrong, download a copy with the right one.',
        ],
        'uses' => [
            'Opening a download that arrived without an ending.',
            'Finding out why a "photo" will not open.',
            'Checking an email attachment that looks strange.',
        ],
        'tips' => [
            'DOCX, XLSX and PPTX files are ZIP files inside, and the tool tells them apart.',
            'Never open a file reported as a Windows program if you expected a document.',
        ],
    ],
    'base64-to-file' => [
        'steps' => [
            'Paste the Base64 text.',
            'Check the type and size, and the preview if it is an image.',
            'Type a name and download the file.',
        ],
        'uses' => [
            'Testing an API that returns a PDF or picture as text.',
            'Saving an image that is built into HTML or CSS.',
            'Looking at a file stored in a database column.',
        ],
        'tips' => [
            'If decoding fails, check that you copied the text to the very end.',
            'To go the other way, use Image to Base64.',
        ],
    ],
    'csv-splitter' => [
        'steps' => [
            'Choose a CSV file.',
            'Pick rows per file, number of files or a column.',
            'Press "Split and download ZIP".',
        ],
        'uses' => [
            'Uploading contacts to a system that takes 1,000 rows at a time.',
            'Sending each branch only its own rows.',
            'Opening a data export that is too big for Excel.',
        ],
        'tips' => [
            'Files are saved so that Excel shows Arabic and accents correctly.',
            'To put files back together, use the CSV Merger.',
        ],
    ],
    'csv-merger' => [
        'steps' => [
            'Choose all the CSV files together.',
            'Decide on the source column and on duplicates.',
            'Press "Merge CSV files".',
        ],
        'uses' => [
            'Joining twelve monthly reports into one year.',
            'Combining contact lists from several people.',
            'Putting bank or shop exports together for your accountant.',
        ],
        'tips' => [
            'Column names must match, but capital letters do not matter.',
            'Semicolon and tab files can be mixed with comma files.',
        ],
    ],
    'vcf-to-csv' => [
        'steps' => [
            'Export your contacts from the phone or iCloud as a .vcf file.',
            'Drop it here.',
            'Check the preview and press "Download CSV".',
        ],
        'uses' => [
            'Backing up phone contacts in a form you can read.',
            'Moving client numbers into a CRM or mailing tool.',
            'Cleaning up duplicates in a spreadsheet.',
        ],
        'tips' => [
            'On iCloud.com, open Contacts, select all, then choose Export vCard.',
            'In Excel, format phone columns as Text so leading zeros and + signs stay.',
        ],
    ],
    'csv-to-vcf' => [
        'steps' => [
            'Save your list as CSV with a header row.',
            'Drop it here and check which column is which.',
            'Add an extra word to every name if you like.',
            'Press "Create VCF file".',
        ],
        'uses' => [
            'Adding a new customer list to a work phone.',
            'Saving a team, class or event list.',
            'Moving contacts out of an old system.',
        ],
        'tips' => [
            'Write numbers with the country code, such as +971501234567, so they work abroad and in WhatsApp.',
            'Rows without a phone number or email are skipped.',
        ],
    ],
    'gpx-to-csv' => [
        'steps' => [
            'Export the track as GPX or KML.',
            'Drop the file here.',
            'Read the summary, then download the CSV.',
        ],
        'uses' => [
            'Studying a hike, run or ride in a spreadsheet.',
            'Getting coordinates out of a Google Earth file.',
            'Checking delivery or survey routes.',
        ],
        'tips' => [
            'Your home may be the first point: delete those rows before you share.',
            'In the CSV, distance_km adds up from the start.',
        ],
    ],
    'remove-photo-metadata' => [
        'steps' => [
            'Drop one or many photos into the box.',
            'Look at what each one reveals.',
            'Download the clean copy, or all of them as a ZIP.',
        ],
        'uses' => [
            'Selling something online with photos taken at home.',
            'Sending pictures of children to a group.',
            'Publishing photos on your own website.',
        ],
        'tips' => [
            'iPhone HEIC photos: use HEIC to JPG, which also removes this data.',
            'To stop it at the source, turn off location for your camera app.',
        ],
    ],
    'voice-recorder' => [
        'steps' => [
            'Press "Start recording" and allow the microphone.',
            'Speak. You can pause and go on.',
            'Press "Stop", listen and download.',
        ],
        'uses' => [
            'Recording a voice-over or a reading exercise.',
            'Keeping a spoken note or an idea for a song.',
            'Practising a speech or an interview.',
        ],
        'tips' => [
            'Stay about a hand\'s width from the microphone and away from fans.',
            'Ask before you record other people: in many places, the UAE included, recording someone without permission is against the law.',
        ],
    ],
    'screen-recorder' => [
        'steps' => [
            'Tick the microphone box if you want to talk.',
            'Press "Start recording" and choose a tab, window or screen.',
            'Press "Stop", check the video and download it.',
        ],
        'uses' => [
            'Showing a customer or colleague how something works.',
            'Reporting a bug with proof.',
            'Recording your own presentation.',
        ],
        'tips' => [
            'Turn on Do Not Disturb first, so private messages do not appear.',
            'Close other tabs before long recordings, because the video is kept in memory until you download it.',
        ],
    ],
    'svg-to-png' => [
        'steps' => [
            'Drop an SVG or paste its code.',
            'Type a width or press a size button.',
            'Pick the format and background.',
            'Press "Download image".',
        ],
        'uses' => [
            'Sending a logo to someone who cannot open SVG.',
            'Making app icons and social profile pictures.',
            'Turning icon code from a website into an image.',
        ],
        'tips' => [
            'For print, export at least 2000 pixels wide.',
            'Need a favicon set? Export 512 px here, then use the Favicon Generator.',
        ],
    ],
    'compress-image-to-kb' => [
        'steps' => [
            'Type the limit or press one of the buttons.',
            'Drop your photos.',
            'Check the new size and download.',
        ],
        'uses' => [
            'Uploading a photo for a visa, passport or exam.',
            'Sending documents to a job portal with a small limit.',
            'Making product pictures load faster.',
        ],
        'tips' => [
            'Crop the photo first: fewer pixels leave more quality for the face.',
            'Some forms also ask for a size in pixels. Use Image Resizer first, then this tool.',
        ],
    ],
    'split-image-grid' => [
        'steps' => [
            'Choose an image.',
            'Pick the layout, or type your own rows and columns.',
            'Choose how to crop, and check the lines.',
            'Download the ZIP.',
        ],
        'uses' => [
            'Making a banner across three Instagram posts.',
            'Cutting a sprite sheet or scan into single pictures.',
            'Preparing a puzzle for children.',
        ],
        'tips' => [
            'Keep faces and words away from the cutting lines.',
            'Use a picture at least 3000 pixels wide for a three-post row.',
        ],
    ],
    'join-images' => [
        'steps' => [
            'Drop all the pictures at once, or add more later.',
            'Move them into the right order.',
            'Choose the layout and spacing.',
            'Download the result.',
        ],
        'uses' => [
            'Joining chat or web screenshots into one long picture.',
            'Showing before and after.',
            'Putting both sides of an ID card on one page.',
        ],
        'tips' => [
            'Choose PNG for screenshots with small text.',
            'For a PDF with one picture per page, use JPG to PDF.',
        ],
    ],
    'passport-photo-sheet' => [
        'steps' => [
            'Choose a clear portrait on a plain background.',
            'Pick the photo size and your paper.',
            'Zoom and move until the face is in the middle.',
            'Download the sheet and print it.',
        ],
        'uses' => [
            'Printing spare photos for a visa or work permit.',
            'Making photos for a school or sports club.',
            'Saving the price of a photo studio.',
        ],
        'tips' => [
            'Stand facing a window, half a metre from a white wall, so there are no shadows.',
            'Measure one printed photo with a ruler before you cut them all.',
        ],
    ],
    'circle-crop-image' => [
        'steps' => [
            'Choose a photo.',
            'Pick a shape, then zoom and move the face into place.',
            'Add a border if you like.',
            'Download the PNG.',
        ],
        'uses' => [
            'Making a team page with matching round portraits.',
            'Adding a round photo to a CV or signature.',
            'Turning a logo into an app-style icon.',
        ],
        'tips' => [
            'Leave some space above the hair: a circle cuts the corners.',
            'A border in your brand colour makes different photos look like a set.',
        ],
    ],
    'image-dpi-changer' => [
        'steps' => [
            'Type the DPI you need or press a button.',
            'Drop your JPG or PNG files.',
            'Check the print size and download.',
        ],
        'uses' => [
            'Sending pictures to a magazine, journal or print shop.',
            'Fixing artwork that opens far too large in Word or Photoshop.',
            'Preparing photos for a printed catalogue.',
        ],
        'tips' => [
            'The print size under each file shows what 300 DPI really gives you.',
            'For WebP or HEIC, convert to JPG first.',
        ],
    ],
    'make-background-transparent' => [
        'steps' => [
            'Choose the picture.',
            'Click the background in the preview to pick its colour.',
            'Raise "Strength" until the background is gone.',
            'Download the PNG.',
        ],
        'uses' => [
            'Making a digital signature for documents.',
            'Putting a logo on a coloured flyer or website.',
            'Cleaning up a scanned stamp or drawing.',
        ],
        'tips' => [
            'Take signature photos in daylight, without a shadow from your hand.',
            '"Make it black" turns a pale pen signature into a strong one.',
        ],
    ],
    'color-blindness-simulator' => [
        'steps' => [
            'Choose a picture or screenshot.',
            'Pick a type of colour blindness.',
            'Lower the strength to see milder forms.',
            'Save the view to show your team.',
        ],
        'uses' => [
            'Checking charts and maps before you publish them.',
            'Testing the red and green states in an app.',
            'Showing students how others see a picture.',
        ],
        'tips' => [
            'Never use colour alone: add labels, icons or patterns.',
            'Blue with orange is one of the safest colour pairs.',
        ],
    ],
    'compare-two-images' => [
        'steps' => [
            'Choose the first picture.',
            'Choose the second one.',
            'Move the slider, or switch to "Show differences in red".',
        ],
        'uses' => [
            'Checking a website before and after an update.',
            'Comparing two versions of a design or floor plan.',
            'Showing a repair or cleaning result.',
        ],
        'tips' => [
            'PNG screenshots give a cleaner result than JPG.',
            'Raise the tolerance to 20 to 30 for photos and scans.',
        ],
    ],
    'poster-maker' => [
        'steps' => [
            'Choose a picture.',
            'Set how many sheets wide the poster should be.',
            'Check the size and the lines in the preview.',
            'Download the PDF and print it at 100%.',
        ],
        'uses' => [
            'Decorating a party, classroom or shop.',
            'Printing a large map or a sewing pattern.',
            'Making a cheap banner for an event.',
        ],
        'tips' => [
            'Print with "actual size", never "fit to page", or the pieces will not match.',
            'Cut the right and bottom margins only, then glue over the overlap.',
        ],
    ],
    'reverse-audio' => [
        'steps' => [
            'Choose a sound file.',
            'Press "Reverse".',
            'Listen, then download the WAV.',
        ],
        'uses' => [
            'Making a rising "whoosh" from a cymbal or a clap.',
            'Trying the reverse-singing challenge.',
            'Creating strange voices for a video.',
        ],
        'tips' => [
            'Reverse only the last second of a sound to build tension before a cut.',
            'Use the Voice Recorder to make a clip first.',
        ],
    ],
    'change-audio-speed' => [
        'steps' => [
            'Choose a sound file.',
            'Pick a speed and what happens to the pitch.',
            'Press "Change speed", listen and download.',
        ],
        'uses' => [
            'Writing down an interview.',
            'Learning a song or a language at half speed.',
            'Fitting a voice-over into a shorter video.',
        ],
        'tips' => [
            '1.25x saves 12 minutes on every hour and is still easy to follow.',
            'To cut parts out, use the Audio Converter & Trimmer first.',
        ],
    ],
    'audio-joiner' => [
        'steps' => [
            'Add your sound files.',
            'Move them into the right order.',
            'Set the silence and loudness.',
            'Press "Join", listen and download.',
        ],
        'uses' => [
            'Joining WhatsApp voice notes into one file.',
            'Adding an intro and outro to a podcast.',
            'Making one long track for an event or class.',
        ],
        'tips' => [
            'Add one second of silence between speakers.',
            '"Equally loud" helps when some clips are much quieter than others.',
        ],
    ],
    'video-frame-extractor' => [
        'steps' => [
            'Choose a video.',
            'Pause near the moment you want and step frame by frame.',
            'Press "Save this frame", or export many frames as a ZIP.',
        ],
        'uses' => [
            'Making a thumbnail for YouTube or Reels.',
            'Getting a still photo from a family video.',
            'Studying a sports movement step by step.',
        ],
        'tips' => [
            'Choose PNG if you want to edit the picture later.',
            'Film in 4K when you know you need photos: each frame then has 8 megapixels.',
        ],
    ],
    'srt-time-shifter' => [
        'steps' => [
            'Drop your SRT or VTT file, or paste it.',
            'Type the seconds, such as 2.5 or -1.2.',
            'Set a start time if only a part is wrong.',
            'Download the fixed file.',
        ],
        'uses' => [
            'Matching downloaded subtitles to your version of a film.',
            'Moving subtitles after you added an intro to a video.',
            'Repairing timing after a cut in the middle.',
        ],
        'tips' => [
            'Note when the first line is spoken and when its subtitle appears. The difference is your number.',
            'Check one line near the end to be sure there is no drift.',
        ],
    ],
    'srt-to-vtt' => [
        'steps' => [
            'Drop or paste your subtitles.',
            'Choose the format you need.',
            'Copy or download the result and give the file the right ending.',
        ],
        'uses' => [
            'Adding captions to an HTML video on your website.',
            'Uploading captions from Zoom or Teams to YouTube.',
            'Opening web captions in a video editor.',
        ],
        'tips' => [
            'Save the file as UTF-8, so Arabic and accents show correctly.',
            'Timing wrong as well? Use the Subtitle Shifter.',
        ],
    ],
    'srt-to-text' => [
        'steps' => [
            'Drop or paste the subtitles.',
            'Pick paragraphs, lines or times.',
            'Copy the text or download it.',
        ],
        'uses' => [
            'Turning a video into a blog post.',
            'Making study notes from a lecture.',
            'Translating what was said in an interview.',
        ],
        'tips' => [
            'Paste the result into the Text Summarizer for a short version.',
            'Turn on removal of sound notes to drop [music] and [applause].',
        ],
    ],
    'time-duration-calculator' => [
        'steps' => [
            'Type one time per line.',
            'Add a pay rate per hour if you want the money too.',
            'Read the total and the decimal hours.',
        ],
        'uses' => [
            'Adding up time spent on a client project.',
            'Totalling the length of songs or videos.',
            'Checking hours on a time sheet.',
        ],
        'tips' => [
            '1:30 means one hour thirty minutes. For minutes and seconds write 0:01:30.',
            'Paste a whole column from Excel: each row becomes a line.',
        ],
    ],
    'time-card-calculator' => [
        'steps' => [
            'Write one shift per line with start, end and break minutes.',
            'Enter pay per hour, the weekly limit and the overtime rate.',
            'Read the totals and hours per shift.',
        ],
        'uses' => [
            'Checking that your payslip is right.',
            'Preparing hours for staff in a restaurant or shop.',
            'Billing freelance work by the hour.',
        ],
        'tips' => [
            'Leave the pay empty if you only need the hours.',
            'Keep the text of each week in a note, so you can paste it back later.',
        ],
    ],
    'date-difference-calculator' => [
        'steps' => [
            'Choose the two dates.',
            'Decide if the last day counts.',
            'Type a number of days to add if you need a deadline.',
        ],
        'uses' => [
            'Checking how long you may stay on a visa.',
            'Finding the due date of a 60-day invoice.',
            'Counting down to a wedding or an exam.',
        ],
        'tips' => [
            'For business days only, use the Working Days calculator.',
            'Type a negative number to go back in time.',
        ],
    ],
    'cbm-calculator' => [
        'steps' => [
            'Measure one box on the outside, in centimetres.',
            'Enter the number of boxes and the weight of one.',
            'Add the freight price per CBM for a cost estimate.',
        ],
        'uses' => [
            'Comparing shipping quotes for goods from China or India.',
            'Deciding between a shared and a full container.',
            'Checking how many cartons to order.',
        ],
        'tips' => [
            'Measure the finished carton, not the product. A few centimetres on each side add up quickly.',
            'Goods on pallets need more space: add the pallet to the height.',
        ],
    ],
    'volumetric-weight-calculator' => [
        'steps' => [
            'Measure the parcel and weigh it.',
            'Choose the divisor.',
            'Read the weight you will pay for.',
        ],
        'uses' => [
            'Setting shipping prices for an online shop.',
            'Choosing the right box for a product.',
            'Checking a courier bill that looks too high.',
        ],
        'tips' => [
            'Measure the longest points, bulges included. Couriers do that by machine.',
            'Clothes in a bag instead of a box often drop below the size limit.',
        ],
    ],
    'paper-weight-calculator' => [
        'steps' => [
            'Choose a paper size or type your own.',
            'Enter the GSM and the number of sheets.',
            'Read the total weight.',
        ],
        'uses' => [
            'Estimating the postage of a mailing.',
            'Booking a courier for flyers or catalogues.',
            'Counting sheets by weighing a pile.',
        ],
        'tips' => [
            'For a booklet, count sheets, not pages, and add the cover separately.',
            'Weigh a pile, divide by the weight of one sheet and you know how many you have.',
        ],
    ],
    'cctv-storage-calculator' => [
        'steps' => [
            'Enter the number of cameras and their quality.',
            'Set the hours per day and the days to keep.',
            'Lower the share for motion-only recording.',
            'Read the disk size.',
        ],
        'uses' => [
            'Planning cameras for a shop, villa or warehouse.',
            'Checking an installer\'s quotation.',
            'Finding out why a recorder keeps too few days.',
        ],
        'tips' => [
            'Buy disks made for surveillance: they are built to write all day.',
            'Busy scenes and night noise raise the bitrate, so keep the 10% spare.',
        ],
    ],
    'video-file-size-calculator' => [
        'steps' => [
            'Enter the length and bitrate to get the size.',
            'Or type a size limit and read the bitrate to use.',
        ],
        'uses' => [
            'Exporting a video that must stay under an email or portal limit.',
            'Checking how much card space a day of filming needs.',
            'Estimating upload time and storage.',
        ],
        'tips' => [
            'Under about 2 Mbps, export at 720p instead of 1080p for a cleaner picture.',
            'See how long the upload takes with the Download Time calculator.',
        ],
    ],
    'download-time-calculator' => [
        'steps' => [
            'Enter the file size and unit.',
            'Enter your speed in Mbps.',
            'Lower the real speed if you use Wi-Fi.',
        ],
        'uses' => [
            'Planning a game or film download.',
            'Checking if an online backup will finish overnight.',
            'Deciding if a faster plan is worth the price.',
        ],
        'tips' => [
            'A cable is often much faster than Wi-Fi two rooms away.',
            'Start huge downloads at night when the network is quiet.',
        ],
    ],
    'screen-ppi-calculator' => [
        'steps' => [
            'Type the pixels across and down.',
            'Type the diagonal in inches.',
            'Read the density, the real size and the distance.',
        ],
        'uses' => [
            'Choosing between two monitors or TVs.',
            'Checking if a TV fits your furniture.',
            'Planning artwork for a digital sign.',
        ],
        'tips' => [
            'Measure the visible screen from corner to corner, without the frame.',
            'If you sit farther away than the distance shown, more pixels will not look sharper.',
        ],
    ],
    'tile-calculator' => [
        'steps' => [
            'Measure length and width in metres.',
            'Enter the tile size in centimetres.',
            'Add the number of tiles in a box and the price.',
        ],
        'uses' => [
            'Planning a bathroom, kitchen or balcony.',
            'Checking a contractor\'s order.',
            'Comparing the cost of two tile sizes.',
        ],
        'tips' => [
            'Buy all boxes from the same batch: colours differ slightly between batches.',
            'Keep a few spare tiles for repairs, since designs are often discontinued.',
        ],
    ],
    'paint-calculator' => [
        'steps' => [
            'Measure length, width and height.',
            'Count doors and windows.',
            'Set the coats and the coverage from the tin.',
        ],
        'uses' => [
            'Buying paint for a bedroom or rental flat.',
            'Checking the quantity in a painter\'s quotation.',
            'Working out paint for a shop.',
        ],
        'tips' => [
            'Two thin coats look better than one thick one.',
            'Buy the full amount at once, so the colour is the same everywhere.',
        ],
    ],
    'unit-price-calculator' => [
        'steps' => [
            'Write one product per line: name, price, amount.',
            'The cheapest moves to the top.',
            'See how many percent more the others cost.',
        ],
        'uses' => [
            'Checking supermarket offers on your phone.',
            'Comparing suppliers for a restaurant.',
            'Choosing between refill and new bottle.',
        ],
        'tips' => [
            'A cheap big pack is no saving if half of it goes bad.',
            'Use the drained weight for tins, not the total weight.',
        ],
    ],
    'final-grade-calculator' => [
        'steps' => [
            'Enter your current grade in percent.',
            'Enter how many percent the final counts.',
            'Enter the grade you want.',
        ],
        'uses' => [
            'Planning revision before exams.',
            'Deciding which subject needs the most time.',
            'Showing students what is still possible.',
        ],
        'tips' => [
            'Your current grade must be the average of everything before the final.',
            'Aim a few percent higher than the result, as a cushion.',
        ],
    ],
    '3d-print-cost-calculator' => [
        'steps' => [
            'Copy the grams and hours from your slicer.',
            'Enter your prices for filament and electricity.',
            'Add wear, work, failures and profit.',
            'Read the price to charge.',
        ],
        'uses' => [
            'Selling prints online or at a market.',
            'Quoting a custom part for a client.',
            'Comparing the cost of two materials.',
        ],
        'tips' => [
            'Include supports: your slicer\'s grams already do.',
            'Count the time for removing supports and packing. It is often more than the material costs.',
        ],
    ],
    'amount-in-words' => [
        'steps' => [
            'Type the amount.',
            'Choose the currency.',
            'Copy the words in normal or capital letters.',
        ],
        'uses' => [
            'Filling in cheques without mistakes.',
            'Writing totals on invoices and receipts.',
            'Preparing contracts that need the amount in words.',
        ],
        'tips' => [
            'If words and figures differ on a cheque, banks usually go by the words or refuse it, so check both.',
            'Draw a line through the empty space after the amount.',
        ],
    ],
    'hijri-date-converter' => [
        'steps' => [
            'Pick a Gregorian date to see the Hijri date.',
            'Or type a Hijri day, month and year to see the Gregorian date.',
        ],
        'uses' => [
            'Filling in forms that ask for a Hijri birth date.',
            'Reading dates on Saudi documents.',
            'Planning ahead for Ramadan and Eid.',
        ],
        'tips' => [
            'A Hijri year is about 11 days shorter, so dates move earlier each year.',
            'For official papers, use the date printed on the document if it differs.',
        ],
    ],
    'iban-validator' => [
        'steps' => [
            'Paste one IBAN per line, with or without spaces.',
            'Read the result under each one.',
            'Copy or download the list.',
        ],
        'uses' => [
            'Checking staff IBANs before payroll.',
            'Making sure a supplier\'s IBAN was typed correctly.',
            'Cleaning a list of accounts.',
        ],
        'tips' => [
            'If a supplier emails you a "new IBAN", call them on a number you already know. This is a common fraud.',
            'The check finds every single wrong character and nearly all swapped ones.',
        ],
    ],
    'time-zone-converter' => [
        'steps' => [
            'Choose the date, time and city.',
            'Add the cities to compare.',
            'Read the times, or copy the list into a message.',
        ],
        'uses' => [
            'Planning a call with clients abroad.',
            'Telling family what time a flight lands for them.',
            'Posting on social media when another country is awake.',
        ],
        'tips' => [
            'Always write the city with the time in invitations.',
            'In the weeks when some countries have changed their clocks, check again.',
        ],
    ],
    'bulk-qr-code-generator' => [
        'steps' => [
            'Write one link or text per line, with a name after a comma.',
            'Set the size and whether to print the name.',
            'Preview the first four.',
            'Download the ZIP.',
        ],
        'uses' => [
            'Table codes for a restaurant menu.',
            'Tickets or badges for an event.',
            'Labels for equipment or stock.',
        ],
        'tips' => [
            'Test one printed code with two different phones before you print them all.',
            'Codes on stickers should be at least 2 cm wide.',
        ],
    ],
    'bulk-barcode-generator' => [
        'steps' => [
            'Paste one code per line, with a file name after a comma if you like.',
            'Choose the barcode type.',
            'Preview, then download the ZIP.',
        ],
        'uses' => [
            'Labelling stock in a small shop or warehouse.',
            'Preparing barcodes for a product catalogue.',
            'Making asset tags for office equipment.',
        ],
        'tips' => [
            'Leave white space on both sides, or scanners will not read the code.',
            'Work out how many label sheets you need with the Barcode Label Sheet Calculator.',
        ],
    ],
    'graph-paper-generator' => [
        'steps' => [
            'Choose a pattern and paper size.',
            'Set the spacing, margin and colour.',
            'Type the number of pages and download the PDF.',
        ],
        'uses' => [
            'Maths homework and technical sketches.',
            'Bullet journals and planning pages.',
            'Handwriting practice in any language.',
        ],
        'tips' => [
            'Light grey or light blue lines disappear behind your pen.',
            'Print on both sides for a notebook: grids match if the margins are the same.',
        ],
    ],
    'calendar-event-generator' => [
        'steps' => [
            'Enter the name, start and length.',
            'Add a place or link, a reminder and repeats.',
            'Download the .ics file or use the Google link.',
        ],
        'uses' => [
            'Wedding, party and class invitations.',
            'Webinars and customer appointments.',
            'Repeating payment or renewal reminders.',
        ],
        'tips' => [
            'Put the meeting link in the place field, so it can be tapped.',
            'If the time changes, send a new file and ask guests to delete the old event.',
        ],
    ],
    'random-team-generator' => [
        'steps' => [
            'Paste one name per line.',
            'Choose teams, people per team or winners.',
            'Press "Mix" and copy the result.',
        ],
        'uses' => [
            'Making groups in class.',
            'Splitting players for a game.',
            'Drawing winners from giveaway comments.',
        ],
        'tips' => [
            'Record your screen while you draw winners, so followers can see it was fair.',
            'Remove repeated names first with Remove Duplicate Lines.',
        ],
    ],
    'remove-duplicate-lines' => [
        'steps' => [
            'Paste the list, one item per line.',
            'Choose how to treat repeats and the order.',
            'Copy or download the clean list.',
        ],
        'uses' => [
            'Cleaning a mailing list before a campaign.',
            'Finding order numbers that appear twice.',
            'Tidying keyword lists for ads and SEO.',
        ],
        'tips' => [
            '"Show only the repeated lines" is a quick way to find double entries.',
            'To clean rows with several columns, use the CSV Merger and remove duplicates there.',
        ],
    ],
    'text-to-speech' => [
        'steps' => [
            'Paste your text.',
            'Choose language, voice and speed.',
            'Press "Read aloud". You can pause at any time.',
        ],
        'uses' => [
            'Hearing mistakes in your own writing.',
            'Listening to a long article while you cook.',
            'Checking how a foreign word sounds.',
        ],
        'tips' => [
            'Voices called "Natural" or "Enhanced" sound best.',
            'Set the speed to 0.8 when you are learning a language.',
        ],
    ],
    'invisible-character-detector' => [
        'steps' => [
            'Paste the text or drop a file.',
            'See how many hidden characters there are and which.',
            'Copy the clean text, or show where they were.',
        ],
        'uses' => [
            'Fixing code or a formula with an "unexpected character" error.',
            'Cleaning product data before an import.',
            'Checking usernames, coupons and links.',
        ],
        'tips' => [
            'If two words look the same but do not match, check both here.',
            'Non-breaking spaces from web pages often stop Excel from reading numbers.',
        ],
    ],
    'extract-emails' => [
        'steps' => [
            'Paste the text or drop a file.',
            'Choose the separator and the order.',
            'Copy or download the list.',
        ],
        'uses' => [
            'Getting guest addresses out of an email thread.',
            'Cleaning an export from an old system.',
            'Building a BCC line for a club or class.',
        ],
        'tips' => [
            'Choose "Semicolon" to paste straight into Outlook.',
            'Use BCC for groups, so people do not see each other\'s address.',
        ],
    ],
    'extract-phone-numbers' => [
        'steps' => [
            'Paste the text or drop a file.',
            'Choose the country for local numbers and the format.',
            'Copy the result.',
        ],
        'uses' => [
            'Preparing numbers for WhatsApp Business.',
            'Cleaning a customer list with mixed formats.',
            'Getting numbers out of old chats or documents.',
        ],
        'tips' => [
            'Turn the list into phone contacts with CSV to VCF.',
            'Message only people who gave you their number for that purpose.',
        ],
    ],
    'bulk-find-and-replace' => [
        'steps' => [
            'Paste your text or drop a file.',
            'Write one change per line as old => new.',
            'Copy or download the result.',
        ],
        'uses' => [
            'Updating names and prices in many paragraphs.',
            'Hiding customer names before you share a text.',
            'Adapting a template for another city or client.',
        ],
        'tips' => [
            'Turn on "Whole words only", so "art" does not change "start".',
            'Keep your list in a note and use it again next month.',
        ],
    ],
    'add-text-to-lines' => [
        'steps' => [
            'Paste your lines.',
            'Type what to add before and after.',
            'Choose the number style and copy the result.',
        ],
        'uses' => [
            'Building links, codes or HTML lists.',
            'Numbering questions or steps.',
            'Adding quotes or commas for a script.',
        ],
        'tips' => [
            'To put the lines into one row afterwards, use List to Comma Separated.',
            'Choose 001 numbering for file names, so they sort correctly.',
        ],
    ],
    'list-to-comma-separated' => [
        'steps' => [
            'Paste the column or line.',
            'Choose direction, separator and quotes.',
            'Copy the result.',
        ],
        'uses' => [
            'Filtering many order numbers in one search.',
            'Writing SQL or JSON from a spreadsheet.',
            'Pasting tags or keywords into a form.',
        ],
        'tips' => [
            'Remove repeats first with Remove Duplicate Lines.',
            'Outlook wants semicolons between addresses, not commas.',
        ],
    ],
    'mail-merge-text' => [
        'steps' => [
            'Copy your table from Excel with its header row and paste it.',
            'Write the message with {column} names.',
            'Copy or download all messages.',
        ],
        'uses' => [
            'Payment reminders with name and amount.',
            'Product descriptions from a price list.',
            'Certificates, labels and table cards.',
        ],
        'tips' => [
            'Test with two rows before you paste hundreds.',
            'Works for code too: one SQL or HTML line per row.',
        ],
    ],
    'word-frequency-counter' => [
        'steps' => [
            'Paste a text or drop a file.',
            'Choose single words or phrases.',
            'Read the list or download the CSV.',
        ],
        'uses' => [
            'Finding repeated words in an essay.',
            'Reading the main topics in customer reviews.',
            'Studying vocabulary in another language.',
        ],
        'tips' => [
            'Two-word phrases tell you more than single words.',
            'Open the CSV in Excel to make a chart.',
        ],
    ],
    'remove-arabic-tashkeel' => [
        'steps' => [
            'Paste Arabic text.',
            'Choose which marks to remove.',
            'Copy the result.',
        ],
        'uses' => [
            'Preparing text for search or a database.',
            'Making social posts easier to read.',
            'Fixing copied text with long stretched lines.',
        ],
        'tips' => [
            'Keep the original of verses and poems: the marks matter there.',
            'Numbers wrong too? Use the Arabic Numerals Converter.',
        ],
    ],
    'arabic-numerals-converter' => [
        'steps' => [
            'Paste your text or numbers.',
            'Choose the target digits.',
            'Copy the result.',
        ],
        'uses' => [
            'Copying numbers from Arabic documents into Excel.',
            'Writing price lists with Arabic digits.',
            'Dialling a number written in Arabic digits.',
        ],
        'tips' => [
            'Paste a whole column at once: the line breaks stay.',
            'The order of digits is the same in both, from left to right.',
        ],
    ],
    'html-table-to-csv' => [
        'steps' => [
            'Copy the HTML of the table or save the page as a file.',
            'Paste it or drop the file.',
            'Download the CSV.',
        ],
        'uses' => [
            'Getting statistics from a website into Excel.',
            'Saving a report that has no export button.',
            'Moving a price table to a new website.',
        ],
        'tips' => [
            'Tables that load while you scroll must be fully visible before you copy.',
            'Check a site\'s rules before you reuse its data.',
        ],
    ],
    'csv-to-sql' => [
        'steps' => [
            'Paste a CSV with a header row or drop the file.',
            'Type the table name and choose the database.',
            'Copy the SQL or download it.',
        ],
        'uses' => [
            'Filling a test database.',
            'Moving a spreadsheet into an app.',
            'Preparing seed data for a project.',
        ],
        'tips' => [
            'Read the CREATE TABLE and set your own keys and lengths.',
            'Run it inside a transaction, so you can undo it.',
        ],
    ],
    'csv-to-markdown-table' => [
        'steps' => [
            'Paste your cells or CSV.',
            'Choose the alignment.',
            'Copy the Markdown.',
        ],
        'uses' => [
            'Adding tables to a README or wiki.',
            'Posting data on Reddit or in a GitHub issue.',
            'Giving tables to an AI assistant in a clear form.',
        ],
        'tips' => [
            'Keep tables under about six columns, or they are cut off on phones.',
            'To see the result, paste it into Markdown to HTML.',
        ],
    ],
    'json-compare' => [
        'steps' => [
            'Paste the old JSON on the left.',
            'Paste the new JSON on the right.',
            'Read the list of changes and copy it.',
        ],
        'uses' => [
            'Checking what changed in an API response.',
            'Comparing settings of two servers.',
            'Reviewing translation or config files.',
        ],
        'tips' => [
            '"Not valid JSON"? Repair it with the JSON Formatter first.',
            'If one item was inserted at the start of an array, all later items show as changed.',
        ],
    ],
    'json-to-typescript' => [
        'steps' => [
            'Paste a JSON sample.',
            'Choose interface or type.',
            'Copy the code into your project.',
        ],
        'uses' => [
            'Typing a REST API without documentation.',
            'Starting a new frontend quickly.',
            'Checking the shape of a config file.',
        ],
        'tips' => [
            'Use a sample with several items, so optional fields are found.',
            'Rename "Root" to something meaningful.',
        ],
    ],
    'xml-formatter' => [
        'steps' => [
            'Paste XML or drop a file.',
            'Choose the indentation or minify.',
            'Copy or download the result.',
        ],
        'uses' => [
            'Reading e-invoices and bank files.',
            'Finding an error in a sitemap or feed.',
            'Tidying SVG code.',
        ],
        'tips' => [
            'An "&" in a link must be written as &amp;, the most common XML mistake.',
            'Text with mixed tags, such as bold words, can get new line breaks: check documents before you publish them.',
        ],
    ],
    'jsonl-converter' => [
        'steps' => [
            'Paste your data or drop a file.',
            'Choose the other format or CSV.',
            'Copy or download the result.',
        ],
        'uses' => [
            'Preparing data to fine-tune an AI model.',
            'Opening log files in Excel.',
            'Checking an export from BigQuery or MongoDB.',
        ],
        'tips' => [
            'The error message gives the line number, which helps with a broken file.',
            'To add new records to a JSONL file, just add lines at the end.',
        ],
    ],
    'px-to-rem-converter' => [
        'steps' => [
            'Type a px or rem value for a quick answer.',
            'Or paste your CSS and copy the converted code.',
        ],
        'uses' => [
            'Making an old website easier to read for everyone.',
            'Turning a Figma design into CSS.',
            'Checking spacing in a design system.',
        ],
        'tips' => [
            'Media queries in rem follow the browser\'s font setting, not your html font size.',
            '24 px is 1.5 rem and 8 px is 0.5 rem: the two you will need most.',
        ],
    ],
    'chmod-calculator' => [
        'steps' => [
            'Tick the boxes, or type a number or letters.',
            'Read the note about safety.',
            'Copy the command.',
        ],
        'uses' => [
            'Fixing "permission denied" on a server.',
            'Setting safe permissions for WordPress.',
            'Understanding the output of ls -l.',
        ],
        'tips' => [
            'Folders need "execute" to be opened, which is why they use 755.',
            'To change folders only: find . -type d -exec chmod 755 {} +',
        ],
    ],
    'subnet-calculator' => [
        'steps' => [
            'Type an address with a prefix or mask.',
            'Read the range and the mask.',
            'Choose a split to list the smaller networks.',
        ],
        'uses' => [
            'Planning an office or home network.',
            'Setting firewall and VPN rules.',
            'Studying for a networking exam.',
        ],
        'tips' => [
            'A wildcard mask is what Cisco access lists ask for.',
            'Leave room to grow: use a /25 for 60 devices, not a /26.',
        ],
    ],
    'htaccess-redirect-generator' => [
        'steps' => [
            'Paste one redirect per line: old address, new address.',
            'Choose the type and server.',
            'Copy the rules into your server file and test a few links.',
        ],
        'uses' => [
            'Moving to a new shop system or website design.',
            'Joining two similar articles.',
            'Fixing "not found" pages in Search Console.',
        ],
        'tips' => [
            'Send each old page to its closest match, not everything to the homepage.',
            'Avoid chains: point old addresses straight to the final page.',
        ],
    ],
    'microphone-test' => [
        'steps' => [
            'Press "Start test" and allow the microphone.',
            'Speak normally and watch the verdict.',
            'Record 5 seconds to hear how you sound.',
        ],
        'uses' => [
            'Checking a headset before a meeting or interview.',
            'Choosing the better of two microphones.',
            'Finding out if the problem is your mic or the app.',
        ],
        'tips' => [
            'If it works here but not in Zoom or Teams, choose the right mic inside that app.',
            'Bluetooth headsets often sound worse on calls. Try the laptop\'s own mic to compare.',
        ],
    ],
    'webcam-test' => [
        'steps' => [
            'Press "Start camera" and allow it.',
            'Choose another camera if you have more than one.',
            'Check the picture and the numbers.',
        ],
        'uses' => [
            'Preparing for a job interview or online class.',
            'Testing a new or second-hand webcam.',
            'Using the screen as a mirror.',
        ],
        'tips' => [
            'Sit facing the window, not with your back to it.',
            'A frame rate that drops to 15 usually means too little light.',
        ],
    ],
    'keyboard-tester' => [
        'steps' => [
            'Click on the page once.',
            'Press every key, one after another.',
            'Look for keys that did not turn green.',
        ],
        'uses' => [
            'Checking a used laptop before you buy it.',
            'Finding a double-typing key on a mechanical keyboard.',
            'Testing how many keys a gaming keyboard can handle.',
        ],
        'tips' => [
            'Hold W, A and Space together: cheap keyboards lose one of them.',
            'The key code shown is useful for programmers.',
        ],
    ],
    'dead-pixel-test' => [
        'steps' => [
            'Clean the screen with a soft cloth.',
            'Press "Start full screen test".',
            'Go through all colours and look closely at each corner.',
        ],
        'uses' => [
            'Testing a new monitor, TV or phone.',
            'Checking a used laptop before you pay.',
            'Finding burn-in on an OLED screen.',
        ],
        'tips' => [
            'Wipe the spot first: many "dead pixels" are dust.',
            'The grey screen shows burn-in and cloudy areas best.',
        ],
    ],
    'speaker-test' => [
        'steps' => [
            'Turn the volume down first.',
            'Press Left, Both and Right.',
            'Run the bass sweep and listen for rattling.',
        ],
        'uses' => [
            'Setting up a new sound system.',
            'Testing used headphones.',
            'Finding out which speaker in the car is broken.',
        ],
        'tips' => [
            'Only one side works? Move the plug a little: a loose cable is the usual reason.',
            'Never run the sweeps at full volume, because they can damage small speakers and your ears.',
        ],
    ],
    'refresh-rate-test' => [
        'steps' => [
            'Keep this tab in front and wait 5 seconds.',
            'Compare the result with what your screen should do.',
            'Watch the blocks: more frames look smoother.',
        ],
        'uses' => [
            'Checking a new gaming monitor.',
            'Seeing if a cable or dock limits your screen.',
            'Comparing two phones.',
        ],
        'tips' => [
            'With two monitors, move the browser to the one you want to test.',
            'Plug in the laptop: many slow the screen down on battery.',
        ],
    ],
    'gamepad-tester' => [
        'steps' => [
            'Connect by USB or Bluetooth.',
            'Press any button.',
            'Try every button, move the sticks in full circles and test the vibration.',
        ],
        'uses' => [
            'Checking a used controller before you buy it.',
            'Proving drift for a warranty claim.',
            'Finding button numbers for game development.',
        ],
        'tips' => [
            'Some USB cables only charge. If nothing happens, use another one.',
            'Drift can sometimes be cured with contact cleaner around the stick.',
        ],
    ],
    'touch-screen-test' => [
        'steps' => [
            'Press "Full screen".',
            'Rub your finger over every square.',
            'Put all fingers down to count them.',
        ],
        'uses' => [
            'Checking a used phone before you pay.',
            'Testing a repair before you leave the shop.',
            'Finding out why typing goes wrong in one place.',
        ],
        'tips' => [
            'Clean and dry the screen: water causes false touches.',
            'Test in both directions, because the edges fail first.',
        ],
    ],
    'mouse-tester' => [
        'steps' => [
            'Move the pointer into the box.',
            'Press each button and turn the wheel.',
            'Click slowly 20 times and watch for a warning.',
        ],
        'uses' => [
            'Proving a fault for a warranty claim.',
            'Checking a used gaming mouse.',
            'Finding out if the problem is the mouse or the computer.',
        ],
        'tips' => [
            'Try another USB port and surface before you give up on a mouse.',
            'A wheel that jumps back often only needs dust blown out.',
        ],
    ],
    'tone-generator' => [
        'steps' => [
            'Set a low volume.',
            'Type a frequency or move the slider.',
            'Press Play and choose a wave shape.',
        ],
        'uses' => [
            'Tuning to 440 Hz.',
            'Finding what rattles at a certain bass note.',
            'Physics lessons about sound.',
        ],
        'tips' => [
            'Raise the volume slowly: high tones hurt before they seem loud.',
            'Square and sawtooth waves sound much louder than a sine at the same setting.',
        ],
    ],
];
