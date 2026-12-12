<?php
/**
 * config/tool-content-pro.php - how-to, uses, tips and FAQ for the tools in
 * config/tools-pro.php. Same shape as config/tool-content.php.
 */

return [

    'merge-pdf' => [
        'steps' => ['Drop two or more PDF files onto the box, or click to choose them.', 'Drag them, or use the arrows, to put them in the right order.', 'Name the new file and click Merge. The combined PDF downloads straight away.'],
        'uses' => ['Combining a CV, cover letter and certificates into one application.', 'Joining scanned pages that were saved as separate files.', 'Putting invoices or receipts for one month into a single PDF.', 'Sending one attachment instead of many.'],
        'tips' => ['Add more files at any time: they are added to the end of the list.', 'To merge only some pages, use Split PDF first, then merge the results.', 'Password-protected PDFs need to be unlocked before merging.'],
        'faq' => [
            ['Are my PDFs uploaded?', 'No. The merge runs in your browser with the pdf-lib library, so the files stay on your device.'],
            ['Is there a watermark?', 'No. The merged PDF contains only your pages.'],
            ['Does it work on iPhone?', 'Yes. Choose the PDFs from the Files app and download the merged file there.'],
        ],
    ],

    'split-pdf' => [
        'steps' => ['Drop a PDF onto the box, or click to choose it.', 'Click the pages you want, type a range such as 1-3, 8, or pick "Every page" or "Every N pages".', 'Click Split. One result downloads as a PDF; several are bundled in a ZIP.'],
        'uses' => ['Taking a single page out of a long report or statement.', 'Removing blank or unwanted pages before sending.', 'Splitting a scanned batch into one PDF per document.', 'Sending only the relevant pages of a contract.'],
        'tips' => ['Shift-click is not needed: just click each page thumbnail to select or unselect it.', 'Ranges can go backwards, for example 5-1, to reverse the page order.', 'To rotate or reorder before splitting, merge the PDF with itself in a new order.'],
        'faq' => [
            ['Will splitting reduce quality?', 'No. Pages are copied without any re-compression.'],
            ['Can I split a very large PDF?', 'Yes. Hundreds of pages work fine on a computer; phones may struggle with very large files.'],
            ['Is it free?', 'Yes, with no limit and no sign-up.'],
        ],
    ],

    'compress-pdf' => [
        'steps' => ['Drop the PDF onto the box, or click to choose it.', 'Choose a level: Strong for the smallest file, Medium for a balance, High for print quality, or keep text selectable.', 'Click Compress. You see the new size before it downloads.'],
        'uses' => ['Getting a PDF under an email limit (often 10 or 25 MB).', 'Meeting upload limits on visa, job and government portals.', 'Shrinking scanned documents taken with a phone.', 'Saving storage space on your phone or cloud drive.'],
        'tips' => ['Scanned PDFs shrink the most. Text-only PDFs are usually small already.', 'If the result is not smaller, the tool tells you and keeps your original.', 'Need an exact size like under 1 MB? Start with Medium and use Strong if it is still too big.'],
        'faq' => [
            ['How does it make the file smaller?', 'The image modes redraw each page as a well-compressed JPEG. The text mode cleans up and re-packs the PDF structure.'],
            ['Is my document safe?', 'Yes. It never leaves your device.'],
            ['Why is my text no longer selectable?', 'The image-based modes flatten each page. Choose "Keep text selectable" to avoid this.'],
        ],
    ],

    'jpg-to-pdf' => [
        'steps' => ['Drop your images onto the box, or click to choose them.', 'Put them in order with the arrows, and remove any you do not need.', 'Choose page size, orientation and margin, then click Create PDF.'],
        'uses' => ['Turning photos of receipts or documents into one PDF.', 'Making a PDF portfolio of designs or photos.', 'Sending scanned ID or certificate photos as a single PDF.', 'Printing several photos with consistent margins.'],
        'tips' => ['"Fit image" makes each page exactly the size of its photo, with no white border.', 'A4 is standard in the UAE and most countries; Letter is used in the US.', 'For HEIC photos from an iPhone, convert them with HEIC to JPG first.'],
        'faq' => [
            ['Is the image quality kept?', 'Yes. JPG and PNG images are placed in the PDF without being re-compressed.'],
            ['Is there a watermark?', 'No.'],
            ['Are my photos uploaded?', 'No. The PDF is built in your browser.'],
        ],
    ],

    'pdf-to-jpg' => [
        'steps' => ['Drop a PDF onto the box, or click to choose it.', 'Choose JPG or PNG, the resolution, and which pages to convert.', 'Click Convert. One page downloads as an image; more pages come in a ZIP.'],
        'uses' => ['Posting a PDF page on social media.', 'Putting a page into a slide deck or document.', 'Uploading a PDF to a form that only accepts images.', 'Making preview thumbnails of a document.'],
        'tips' => ['PNG is sharper for text and diagrams; JPG is smaller for photos.', 'Use 300 dpi for printing and 150 dpi for screens.', 'Type a range like 2-4 to convert only those pages.'],
        'faq' => [
            ['Is it free?', 'Yes, with no page limit and no watermark.'],
            ['Are fonts shown correctly?', 'Yes. Pages are drawn with the same engine Firefox uses to show PDFs.'],
            ['Is my PDF uploaded?', 'No. Everything happens in your browser.'],
        ],
    ],

    'image-to-text' => [
        'steps' => ['Drop an image, screenshot or scanned PDF onto the box, or paste a screenshot.', 'Choose English, Arabic, or both.', 'Wait a few seconds, then copy the text or download it as a .txt file.'],
        'uses' => ['Copying text from a photo of a document or sign.', 'Getting text out of a screenshot that cannot be selected.', 'Turning a scanned PDF into editable text.', 'Reading Arabic or English text from images in the UAE.'],
        'tips' => ['Crop the image to just the text and make sure it is straight and in focus.', 'The first run downloads the language data (a few MB), then it is cached.', 'Choose only the language you need: it is faster and more accurate.'],
        'faq' => [
            ['Which languages are supported?', 'English and Arabic, separately or together.'],
            ['Can it read handwriting?', 'Neat handwriting sometimes works, but OCR is designed for printed text.'],
            ['How many PDF pages can it read?', 'Up to the first 20 pages of a PDF at a time.'],
        ],
    ],

    'image-editor' => [
        'steps' => ['Drop a picture, choose one, or paste a screenshot with Ctrl+V / ⌘ V.', 'Pick a tool: crop, draw, arrow, box, highlight, text, pixelate or blur.', 'Save as PNG or JPG, or copy the edited image to paste it into a chat or email.'],
        'uses' => ['Pointing out a problem in a screenshot for support or a colleague.', 'Hiding names, phone numbers or faces before sharing a picture.', 'Cropping and rotating phone photos.', 'Adding labels and arrows to instructions.'],
        'tips' => ['Ctrl+Z undoes and Ctrl+Shift+Z redoes.', 'Drag over private text with Pixelate: the original pixels are permanently replaced.', 'PNG keeps screenshots sharpest; JPG is smaller for photos.'],
        'faq' => [
            ['Is my picture uploaded?', 'No. All editing happens in your browser.'],
            ['Does it work on a phone?', 'Yes, with touch. A bigger screen is easier for precise edits.'],
            ['Can I add text in Arabic?', 'Yes. Type it in the text box and click where it should go.'],
        ],
    ],

    'color-picker-from-image' => [
        'steps' => ['Drop a picture, choose one, or paste a screenshot.', 'Move over the picture: the magnifier shows the exact pixel.', 'Click to pick the colour. The HEX code is copied, and RGB and HSL are shown too.'],
        'uses' => ['Matching a brand or logo colour for a website or design.', 'Getting the colour of something in a photo.', 'Building a colour palette from an inspiration image.', 'Checking the exact colour used in a screenshot of an app.'],
        'tips' => ['Zoom into the area first in the image editor if the detail is tiny.', '"Copy palette as CSS" gives you ready-to-paste CSS variables.', 'Use our Colour Converter to check contrast between the colours you pick.'],
        'faq' => [
            ['Is my image uploaded?', 'No. It is read inside your browser.'],
            ['Which formats work?', 'JPG, PNG, WebP, GIF and other images your browser can open.'],
            ['Why do photos have so many shades?', 'Light, shadow and compression change every pixel slightly. The palette shows the main colours overall.'],
        ],
    ],

    'online-notepad' => [
        'steps' => ['Start typing: the note saves itself as you type.', 'Click "+ New note" for another note and switch between them at the top.', 'Download a note as .txt, or open a .txt file to edit it.'],
        'uses' => ['Jotting down quick notes on a shared or work computer.', 'Writing a draft without distractions or formatting.', 'Keeping a scratchpad of links, numbers or to-dos.', 'Editing a plain .txt file without installing anything.'],
        'tips' => ['Tab inserts a tab instead of leaving the text box.', 'Switch to Monospace for code and lists that need to line up.', 'Notes stay only on this device, so download anything you need elsewhere.'],
        'faq' => [
            ['Can anyone else see my notes?', 'No. They are saved only in your own browser and never sent to a server.'],
            ['Do notes sync between devices?', 'No. That would require uploading them. Download a note to move it.'],
            ['Is there a size limit?', 'Browsers allow around 5 MB of notes in total, which is millions of words.'],
        ],
    ],

    'text-compare' => [
        'steps' => ['Paste the original text on the left and the changed text on the right.', 'Choose to compare by words, lines or characters.', 'Read the result: removed text is red and struck through, added text is green.'],
        'uses' => ['Seeing what changed between two versions of a contract.', 'Checking edits someone made to your essay or article.', 'Comparing config files or code snippets.', 'Spotting a small difference between two long lists.'],
        'tips' => ['"Lines" is best for code and lists; "Words" for normal writing.', 'Tick "Ignore spaces" if only the spacing or indentation changed.', 'Side by side view is easier on a wide screen.'],
        'faq' => [
            ['Is my text private?', 'Yes. It is compared in your browser and not sent anywhere.'],
            ['How long can the texts be?', 'Tens of thousands of words work fine on a computer.'],
            ['Can it compare files?', 'Copy and paste the text from each file. Plain text, Word and PDF text all work.'],
        ],
    ],

    'unit-converter' => [
        'steps' => ['Choose a type such as Length, Weight or Temperature.', 'Type a value into any unit\'s box.', 'Read every other unit, and click Copy next to the one you need.'],
        'uses' => ['Converting recipe amounts between cups, grams and millilitres.', 'Checking heights and weights in feet, inches, kg and pounds.', 'Converting speeds, distances and fuel economy for driving.', 'Understanding storage sizes in MB, GB, GiB and TB.'],
        'tips' => ['Commas are allowed when typing large numbers.', 'Gold in the UAE is often sold by the tola: it is in the Weight list.', 'For currency, use our UAE currency tools instead, as rates change daily.'],
        'faq' => [
            ['How accurate are the conversions?', 'They use the official exact definitions, such as 1 inch = 2.54 cm, and show up to 10 significant digits.'],
            ['Why are there two kinds of gallon?', 'The US and UK gallon are different sizes. Both are listed.'],
            ['Does it work offline?', 'Once the page has loaded, yes.'],
        ],
    ],

    'number-base-converter' => [
        'steps' => ['Type a number in binary, octal, decimal or hexadecimal.', 'Every other base updates instantly.', 'Use "Any other base" for bases up to 36, or the text box to see text as binary and hex.'],
        'uses' => ['Converting hex colour or memory values to decimal.', 'Checking binary flags and bit masks.', 'Learning or teaching number systems.', 'Turning text into binary or hex.'],
        'tips' => ['Prefixes like 0x, 0b and 0o are accepted and ignored.', 'Spaces and underscores in numbers are ignored, so 1111_0000 works.', 'Negative numbers start with a minus sign.'],
        'faq' => [
            ['Is there a size limit?', 'No practical limit: big-integer maths keeps every digit exact.'],
            ['Does it handle fractions?', 'No. It converts whole numbers only.'],
            ['What encoding is used for text?', 'UTF-8, so Arabic and emoji are shown as several bytes.'],
        ],
    ],

    'bulk-file-renamer' => [
        'steps' => ['Drop the files you want to rename, or click to choose them.', 'Set a pattern, find and replace, numbering, prefix, suffix or case.', 'Check the preview, then download the renamed files as one ZIP.'],
        'uses' => ['Renaming holiday photos to Trip-01, Trip-02 and so on.', 'Removing "Copy of" or other text from many file names.', 'Adding dates to file names for filing.', 'Making names lowercase with dashes for a website.'],
        'tips' => ['Use the Order menu to number files by name, date or size.', 'Duplicate names get (2), (3) added automatically so nothing is overwritten.', 'Characters Windows does not allow in names are replaced with a dash.'],
        'faq' => [
            ['Why do I get a ZIP?', 'For security, browsers cannot rename files on your computer. The ZIP has renamed copies; unzip it where you want them.'],
            ['Are my files uploaded?', 'No. The ZIP is built in your browser.'],
            ['How many files can I rename?', 'Up to 5,000 files, or about 1.5 GB in total, at a time.'],
        ],
    ],

    'audio-converter' => [
        'steps' => ['Drop an audio file or a video, or click to choose it.', 'Set the start and end, by typing times or clicking the waveform.', 'Choose MP3 or WAV, optional fades and volume, then click Convert & download.'],
        'uses' => ['Turning WhatsApp or iPhone voice notes into MP3.', 'Making a ringtone from part of a song.', 'Saving the sound from a video as MP3.', 'Converting WAV recordings to smaller MP3 files.'],
        'tips' => ['A 1-2 second fade out makes cut clips sound natural.', 'Mono halves the file size and is fine for voice.', 'WAV is uncompressed: best for editing, but large.'],
        'faq' => [
            ['Is it free and private?', 'Yes. Conversion happens in your browser and nothing is uploaded.'],
            ['Can I convert to M4A or OGG?', 'Not yet: MP3 and WAV are supported because they play everywhere.'],
            ['Why can my browser not open a file?', 'Each browser supports different formats. Chrome and Edge open the most.'],
        ],
    ],

    'mov-to-mp4' => [
        'steps' => ['Drop a .MOV video (or MKV, AVI, WebM), or click to choose it.', 'Choose Fast for no quality loss, or Most compatible for older devices.', 'Click Convert to MP4 and wait for the download.'],
        'uses' => ['Uploading iPhone videos to websites that only accept MP4.', 'Playing Mac screen recordings on Windows.', 'Sending videos that work on every phone and TV.', 'Converting MKV downloads to MP4.'],
        'tips' => ['Fast mode finishes in seconds because it does not re-encode the video.', 'If a Fast result will not play, run it again with Most compatible.', 'Close other tabs for very long videos: re-encoding uses a lot of memory.'],
        'faq' => [
            ['Is my video uploaded?', 'No. It is converted inside your browser with ffmpeg compiled to WebAssembly.'],
            ['Is there a size limit?', 'Up to about 1.5 GB, depending on your device\'s memory.'],
            ['Is there a watermark?', 'No.'],
        ],
    ],

    'whatsapp-deleted-messages' => [
        'steps' => [
            'In WhatsApp, open the chat and export it: Android ⋮ > More > Export chat; iPhone tap the name > Export Chat. Choose Without media.',
            'Drop the .txt or .zip file here. Every deleted message is listed with who deleted it, when, and the messages around it.',
            'To read what deleted messages said, also drop an older export of the same chat made before they were deleted.',
        ],
        'uses' => [
            'Seeing how many messages were deleted in a group and by whom.',
            'Finding the context around a deleted message: what was said just before and after.',
            'Reading the original text of deleted messages from an earlier export you saved.',
            'Keeping a dated record of deletions for a work or family group.',
        ],
        'tips' => [
            'Android 11+: turn on Notification history now. Deleted messages that arrived as notifications stay readable there (Samsung: Settings > Notifications > Advanced settings > Notification history).',
            'Export important chats regularly: each export is a snapshot you can compare later.',
            'An older chat backup on Google Drive or iCloud may still have deleted messages, but restoring it replaces the chats on your phone, so export your current chats first.',
            'Messages deleted with "Delete for me" leave no trace in the other person\'s export.',
        ],
        'faq' => [
            ['Are my chats uploaded?', 'No. The export is read inside your browser and never sent anywhere. Close the page and nothing is kept.'],
            ['Which phones and languages work?', 'Exports from Android and iPhone, in English, Arabic, Hindi, Spanish, French, German, Portuguese and Turkish.'],
            ['Why is no original text shown?', 'The original can only come from an older export made before the message was deleted. WhatsApp removes deleted text from the phone, so a new export never contains it.'],
            ['Is it legal to use?', 'Use it on chats you are part of. Reading other people\'s private chats without permission may break privacy laws.'],
        ],
    ],

];
