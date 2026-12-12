<?php
/**
 * config/tools-pro.php - the "Windows-style" everyday tools (12 Dec 2026):
 * PDF toolkit, OCR, image editor, colour picker, notepad, text compare, unit
 * and number-base converters, bulk renamer, audio converter, MOV to MP4.
 * Merged into config/routes.php. Content: config/tool-content-pro.php.
 * Everything runs in the browser.
 */

$t = static function (string $slug, string $cat, string $nav, string $title, string $h1, string $desc, string $kw, string $intro, array $faq): array {
    return [
        'slug' => $slug, 'category' => $cat, 'nav' => $nav,
        'title' => $title . ' | Shehanly', 'h1' => $h1, 'description' => $desc,
        'keywords' => $kw, 'intro' => $intro, 'updated' => '2026-12-12', 'faq' => $faq,
    ];
};

return [

    'merge-pdf' => $t('merge-pdf', 'Document Converters', 'Merge PDF',
        'Merge PDF Files Free - Combine PDFs Online, No Upload',
        'Merge PDF files',
        'Combine several PDF files into one, in any order you like. Free, no sign-up, no watermark, and your files never leave your device.',
        'merge pdf, combine pdf, join pdf files, merge pdf free, pdf merger, combine pdf files into one',
        'Drop your PDFs, drag them into the right order and download one combined file. The merging happens in your browser, so private documents are never uploaded.',
        [
            ['Is there a limit on how many PDFs I can merge?', 'No fixed limit. Very large sets (hundreds of MB) depend on your device\'s memory.'],
            ['Will the quality change?', 'No. Pages are copied as they are, with text, links and images untouched.'],
        ]),

    'split-pdf' => $t('split-pdf', 'Document Converters', 'Split PDF',
        'Split PDF Free - Extract Pages from a PDF Online',
        'Split a PDF',
        'Extract pages from a PDF, split it into single pages, or cut it every N pages. Pick pages from thumbnails. Free and private: nothing is uploaded.',
        'split pdf, extract pages from pdf, separate pdf pages, pdf splitter, remove pages from pdf, cut pdf',
        'Click the pages you want or type ranges like 1-3, 7. Save them as a new PDF, or split the whole file into separate pages in one ZIP.',
        [
            ['Can I remove pages from a PDF?', 'Yes. Select every page except the ones you want to remove, then extract them into a new PDF.'],
            ['Are bookmarks kept?', 'The pages, text, links and images are kept. The original bookmarks list is not carried over.'],
        ]),

    'compress-pdf' => $t('compress-pdf', 'Document Converters', 'Compress PDF',
        'Compress PDF Free - Reduce PDF File Size Online',
        'Compress a PDF',
        'Make a PDF smaller for email and upload forms. Choose strong, medium or high quality. Free, no sign-up, and the file stays on your device.',
        'compress pdf, reduce pdf size, make pdf smaller, pdf compressor, shrink pdf, compress pdf to 1mb',
        'Too big to email or upload? Choose how small you need it and download the compressed PDF. Works best on scanned documents and PDFs full of photos.',
        [
            ['How much smaller will my PDF get?', 'Scanned and photo-heavy PDFs often shrink by 50-90%. PDFs that are mostly text are already small and may not shrink much.'],
            ['Will the text still be selectable?', 'The "Smaller file" mode turns pages into images, so text is no longer selectable. Use "Keep text selectable" if you need that.'],
        ]),

    'jpg-to-pdf' => $t('jpg-to-pdf', 'Document Converters', 'JPG to PDF',
        'JPG to PDF Converter Free - Images to PDF Online',
        'JPG to PDF converter',
        'Turn JPG, PNG and other photos into one PDF. Set the order, page size, orientation and margins. Free, no watermark, nothing uploaded.',
        'jpg to pdf, image to pdf, png to pdf, photos to pdf, convert jpg to pdf, picture to pdf, scan to pdf',
        'Put receipts, scans or photos into one tidy PDF. Drop the images, arrange them, and download the PDF straight away.',
        [
            ['Can I add many images?', 'Yes. Each image becomes one page, in the order you set.'],
            ['Which image types work?', 'JPG, PNG, WebP, GIF and BMP. For iPhone HEIC photos, convert them with our HEIC to JPG tool first.'],
        ]),

    'pdf-to-jpg' => $t('pdf-to-jpg', 'Document Converters', 'PDF to JPG',
        'PDF to JPG Converter Free - Save PDF Pages as Images',
        'PDF to JPG converter',
        'Convert PDF pages to JPG or PNG images in high quality (up to 300 dpi). One page or all of them, downloaded as a ZIP. Free and private.',
        'pdf to jpg, pdf to image, pdf to png, convert pdf to jpg, save pdf as image, pdf page to picture',
        'Need a page as a picture for a post, slide or form? Choose the pages and quality, then download JPG or PNG images.',
        [
            ['What resolution should I choose?', '150 dpi is right for screens and sharing. Choose 300 dpi for printing.'],
            ['Can I convert a password-protected PDF?', 'Yes, if you know the password: you will be asked for it.'],
        ]),

    'image-to-text' => $t('image-to-text', 'Image Tools', 'Image to Text (OCR)',
        'Image to Text Converter (OCR) Free - English & Arabic',
        'Image to text converter (OCR)',
        'Copy text from photos, screenshots and scanned PDFs with free OCR. Supports English and Arabic. Runs in your browser: nothing is uploaded.',
        'image to text, ocr online, extract text from image, picture to text, screenshot to text, arabic ocr, scanned pdf to text',
        'Got a photo of a document, a screenshot or a scanned PDF? Drop it here and get editable text you can copy, in English, Arabic or both.',
        [
            ['How accurate is it?', 'Clear printed text is usually read almost perfectly. Handwriting, very small text and blurry photos are much harder.'],
            ['Is it really private?', 'Yes. The OCR engine runs in your browser, so your images are never sent anywhere.'],
        ]),

    'image-editor' => $t('image-editor', 'Image Tools', 'Image Editor & Annotator',
        'Free Online Image Editor - Crop, Annotate & Blur Screenshots',
        'Image editor and screenshot annotator',
        'Crop, rotate and mark up pictures and screenshots: arrows, boxes, highlighter, text, and blur or pixelate to hide private details. Free, nothing uploaded.',
        'online image editor, annotate screenshot, blur image online, pixelate image, crop image, add arrow to screenshot, snipping tool online, markup image',
        'Like Snipping Tool and Paint in one: paste a screenshot, point things out with arrows and boxes, hide names or numbers, and save.',
        [
            ['Can I paste a screenshot?', 'Yes. Take a screenshot, then press Ctrl+V (⌘ V on a Mac) on this page.'],
            ['Is pixelate safe for hiding passwords or card numbers?', 'Pixelate and blur are drawn into the saved image, so the original pixels are gone. For very short text, draw a solid box over it to be completely safe.'],
        ]),

    'color-picker-from-image' => $t('color-picker-from-image', 'Image Tools', 'Colour Picker from Image',
        'Color Picker from Image - Get HEX & RGB from Any Picture',
        'Colour picker from an image',
        'Pick any colour from a picture or screenshot and get its HEX, RGB and HSL codes, plus the image\'s main colour palette. Free and private.',
        'color picker from image, image color picker, get color from image, hex from image, eyedropper online, color palette from image',
        'Upload or paste a picture, move the magnifier over it and click to grab the exact colour. You also get the picture\'s main colours as a palette.',
        [
            ['Is the colour exact?', 'Yes. It reads the exact pixel you click. Photos have slightly different shades in every pixel, so the palette shows the overall main colours.'],
            ['Can I use it for a website or brand?', 'Yes. Copy the HEX codes, or copy the whole palette as CSS variables.'],
        ]),

    'online-notepad' => $t('online-notepad', 'Text Tools', 'Online Notepad',
        'Online Notepad - Free Notes That Save in Your Browser',
        'Online notepad',
        'A simple, private notepad that saves as you type. Several notes, word count, download as .txt. No account, and notes never leave your device.',
        'online notepad, notepad online, browser notepad, quick notes, text editor online, write notes online free',
        'Notepad for any computer or phone. Type, close the tab, and your notes are still here next time on this device.',
        [
            ['Where are my notes saved?', 'In your browser\'s storage on this device. They are not uploaded and are not visible on other devices.'],
            ['Can I lose my notes?', 'Clearing your browser data or using a private window removes them, so download anything important.'],
        ]),

    'text-compare' => $t('text-compare', 'Text Tools', 'Text Compare (Diff)',
        'Text Compare - Find the Difference Between Two Texts',
        'Text compare (diff checker)',
        'Compare two texts and see exactly what was added, removed or changed. By word, line or character, side by side. Free and private.',
        'text compare, diff checker, compare two texts, find differences, compare documents online, text diff',
        'Paste the old and new version of a contract, essay or code. Changes are highlighted instantly: red for removed, green for added.',
        [
            ['Is my text uploaded?', 'No. The comparison runs in your browser.'],
            ['Can I compare Word documents?', 'Copy the text out of each document and paste it here. For PDFs, use our PDF to Word tool first.'],
        ]),

    'unit-converter' => $t('unit-converter', 'Calculators', 'Unit Converter',
        'Unit Converter - Length, Weight, Temperature & More',
        'Unit converter',
        'Convert length, weight, temperature, volume, area, speed, data, time, energy, pressure and fuel economy. Type in any unit, see them all.',
        'unit converter, convert units, cm to inches, kg to lbs, celsius to fahrenheit, km to miles, litres to gallons, mb to gb',
        'Every everyday conversion in one place: type a value in any box and all the other units update instantly.',
        [
            ['Are US and UK gallons different?', 'Yes. A US gallon is 3.785 litres and a UK gallon is 4.546 litres. Both are listed.'],
            ['Is a GB 1000 or 1024 MB?', 'Both are used. Storage makers use 1000 (GB); Windows uses 1024 (shown here as GiB). Both are listed.'],
        ]),

    'number-base-converter' => $t('number-base-converter', 'Developer Utilities', 'Number Base Converter',
        'Binary, Hex, Decimal & Octal Converter - Number Base Converter',
        'Number base converter',
        'Convert numbers between binary, octal, decimal, hexadecimal and any base up to 36, exactly, even for huge numbers. Text to binary and hex too.',
        'binary converter, hex to decimal, decimal to binary, number base converter, binary to text, octal converter, base 36',
        'Programmer calculator mode in your browser: type in any base and see every other one instantly.',
        [
            ['Does it handle very large numbers?', 'Yes. It uses exact big-integer maths, so numbers of any length are converted without rounding.'],
            ['Can I convert text to binary?', 'Yes. The text box at the bottom shows any text as UTF-8 binary and hex.'],
        ]),

    'bulk-file-renamer' => $t('bulk-file-renamer', 'File Converters', 'Bulk File Renamer',
        'Bulk File Renamer Online - Rename Many Files at Once',
        'Bulk file renamer',
        'Rename hundreds of files at once with patterns, numbering, find and replace, dates and case changes. Preview every name, download as a ZIP.',
        'bulk rename files, batch rename, rename multiple files, file renamer, rename photos, powerrename online',
        'Rename a folder of photos or documents in one go: set a pattern like Holiday-{n}, check the preview, and download the renamed files.',
        [
            ['Are my original files changed?', 'No. Browsers cannot rename files on your disk, so you get renamed copies in a ZIP. Your originals stay as they are.'],
            ['Can I use regular expressions?', 'Yes. Tick "Use regular expression" for advanced find and replace.'],
        ]),

    'audio-converter' => $t('audio-converter', 'Audio & Video', 'Audio Converter & Trimmer',
        'Audio Converter & Cutter - MP3, WAV, M4A Online Free',
        'Audio converter and trimmer',
        'Convert M4A, WAV, OGG, FLAC and video soundtracks to MP3 or WAV, and trim, fade and adjust volume. Free, private, no upload.',
        'audio converter, mp3 converter, m4a to mp3, wav to mp3, audio cutter, trim mp3, video to mp3, ringtone maker',
        'Make a ringtone, cut a voice note or pull the sound from a video: drop the file, set start and end, and save as MP3 or WAV.',
        [
            ['Which files can I open?', 'MP3, WAV, M4A/AAC, OGG, Opus and FLAC in most browsers, and the sound track of MP4 and MOV videos.'],
            ['Which MP3 quality should I choose?', '192 kbps is a good default. Use 128 for voice and 320 for the best music quality.'],
        ]),

    'mov-to-mp4' => $t('mov-to-mp4', 'Audio & Video', 'MOV to MP4',
        'MOV to MP4 Converter Free - iPhone Video to MP4 Online',
        'MOV to MP4 converter',
        'Convert iPhone and Mac MOV videos, MKV, AVI and WebM to MP4 in your browser. Fast mode keeps full quality. Free, no upload, no watermark.',
        'mov to mp4, convert mov to mp4, iphone video to mp4, mkv to mp4, video converter online, quicktime to mp4',
        'iPhone and Mac videos are often .MOV files that some websites and Windows apps will not accept. Turn them into MP4 here: the video never leaves your device.',
        [
            ['Will I lose quality?', 'Not in Fast mode: the video is re-packaged without being re-encoded. Most compatible mode re-encodes it at high quality.'],
            ['Why does the first conversion take longer?', 'The video engine (about 10 MB compressed) is downloaded once, then reused.'],
        ]),

    'whatsapp-deleted-messages' => $t('whatsapp-deleted-messages', 'Privacy & Communication', 'WhatsApp Deleted Messages',
        'WhatsApp Deleted Messages Checker - Find Deleted Messages in a Chat',
        'WhatsApp deleted messages checker',
        'See every deleted message in a WhatsApp chat: who deleted it and when. Compare with an older chat export to read what deleted messages said. Private: nothing is uploaded.',
        'whatsapp deleted messages, see deleted whatsapp messages, read deleted messages whatsapp, whatsapp chat export viewer, this message was deleted, recover deleted whatsapp messages',
        'Export a WhatsApp chat and drop it here to list every "This message was deleted", with who deleted it, when, and the messages around it. Add an older export of the same chat and the tool shows the original text of any message it still contains.',
        [
            ['Can a website recover deleted WhatsApp messages from my phone?', 'No. No website can read your phone. Sites that claim to are fake. This tool works with chat exports you make yourself, and can only show original text that an older export still contains.'],
            ['How can I see deleted messages in the future?', 'On Android 11 and later, turn on Notification history (Settings > Notifications > Advanced settings > Notification history). Deleted messages you were notified about then stay readable there.'],
        ]),

];
