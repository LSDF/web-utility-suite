<?php
/**
 * config/tool-content-archive.php - how-to, uses, tips and FAQ for the tools
 * in config/tools-archive.php. Same shape as config/tool-content.php.
 */

return [

    'rar-to-zip' => [
        'steps' => [
            'Click the drop area or drag a .rar file onto it.',
            'If the archive has a password, type it when asked.',
            'Wait a moment while it is unpacked and repacked. The .zip downloads by itself.',
            'Open the ZIP on any computer or phone, or check the list of files inside first.',
        ],
        'uses' => [
            'Opening a RAR attachment on a computer where you cannot install WinRAR.',
            'Sending files to someone whose phone or Mac cannot open RAR.',
            'Uploading to a website that only accepts ZIP files.',
            'Getting rid of WinRAR trial reminders for good.',
        ],
        'tips' => [
            'Split archives (file.part1.rar, file.part2.rar) cannot be joined in the browser. Use WinRAR or 7-Zip on a computer for those.',
            'Downloads that stopped early make broken RAR files. If conversion fails, download the file again.',
            'Only open archives from people you trust: a ZIP made from a RAR still contains the same files.',
        ],
        'faq' => [
            ['Is RAR to ZIP conversion free?', 'Yes, with no limit on the number of files and no sign-up.'],
            ['Does it work on iPhone and Android?', 'Yes. Choose the RAR from the Files app or your downloads; the ZIP saves like any other download.'],
            ['Is RAR 5 supported?', 'Yes, both RAR 4 and the newer RAR 5 format.'],
        ],
    ],

    '7z-to-zip' => [
        'steps' => [
            'Click the drop area or drag a .7z file onto it.',
            'Type the password if the archive asks for one.',
            'The .zip downloads by itself when it is ready.',
        ],
        'uses' => [
            'Opening a 7Z download on a Mac or phone without 7-Zip.',
            'Sharing files with colleagues who only have Windows\' built-in ZIP support.',
            'Uploading to a site or app that accepts ZIP only.',
        ],
        'tips' => [
            'Very large 7Z files with solid compression need a lot of memory. A desktop browser handles them best.',
            'Want just one file from the archive? The unzip tool lets you download files one by one.',
        ],
        'faq' => [
            ['Is 7Z better than ZIP?', '7Z usually makes smaller files. ZIP is more compatible. Convert when the person receiving the files matters more than a few megabytes.'],
            ['Are my files uploaded?', 'No. Everything happens in your browser.'],
        ],
    ],

    'archive-converter' => [
        'steps' => [
            'Drop any archive: RAR, 7Z, TAR, TAR.GZ, ISO, CAB and more.',
            'The format is detected automatically; type a password if asked.',
            'Download the ZIP, which opens on every device.',
        ],
        'uses' => [
            'Opening .tar.gz or .tgz files from Linux servers and developers on Windows.',
            'Getting files out of an ISO image without mounting it.',
            'Turning an old CAB or LHA archive into something modern.',
            'Making any download easy to open for less technical family members.',
        ],
        'tips' => [
            'A single .gz or .bz2 file (not .tar.gz) holds just one file: it comes out as one file inside the ZIP.',
            'Disc images (ISO) can be several GB; the browser handles up to about 1 GB comfortably.',
        ],
        'faq' => [
            ['What is a TAR.GZ file?', 'A TAR archive (many files joined together) compressed with gzip. It is common on Linux and macOS. Windows users usually find ZIP easier.'],
            ['Is it safe to convert unknown archives?', 'Converting is safe, because nothing in the archive is run. Be careful with what you open afterwards, especially .exe files.'],
        ],
    ],

    'zip-extractor' => [
        'steps' => [
            'Drop a ZIP, RAR, 7Z or TAR file onto the box.',
            'Type the password if the archive is protected.',
            'Browse the list of files and click Download next to the ones you need, or download everything as one ZIP.',
        ],
        'uses' => [
            'Opening a RAR or 7Z file on an iPhone, iPad, Android phone or Chromebook.',
            'Grabbing one document from a huge archive without unpacking it all.',
            'Checking what is inside a download before you trust it.',
            'Unzipping on a work computer where you are not allowed to install software.',
        ],
        'tips' => [
            'The list shows the full folder path of each file, so you can tell files with the same name apart.',
            'For more than a handful of files, "Download all as ZIP" is quicker than downloading them one by one.',
        ],
        'faq' => [
            ['Does it support password-protected ZIP and RAR files?', 'Yes. Type the password when asked; it is used only in your browser.'],
            ['Can it open split archives?', 'Not split archives (part1, part2...). Use WinRAR or 7-Zip on a computer for those.'],
        ],
    ],

    'create-zip' => [
        'steps' => [
            'Drop files onto the box, or click "Add a whole folder".',
            'Add more files in several goes if you need to, and remove any you do not want.',
            'Type a name for the ZIP and click Create ZIP.',
        ],
        'uses' => [
            'Sending many photos or documents as one email attachment.',
            'Uploading a folder to a site that accepts a single file only.',
            'Backing up a project folder before you change it.',
            'Handing in coursework that has to be submitted as a ZIP.',
        ],
        'tips' => [
            'Text, spreadsheets and documents shrink a lot when zipped; photos and videos hardly at all.',
            'Email services usually limit attachments to about 20-25 MB. For bigger ZIPs, share a cloud link instead.',
            'Folder structure is kept when you add a whole folder, so the person receiving it sees the same layout.',
        ],
        'faq' => [
            ['Can I add a password to the ZIP?', 'Not yet. For sensitive files, share them through a service that encrypts them, or use 7-Zip on a computer.'],
            ['Do non-English file names work?', 'Yes. File names in Arabic, Hindi, Chinese and other languages are stored correctly.'],
        ],
    ],
];
