<?php
/**
 * config/tools-archive.php - file converter / archive tools (12 Dec 2026).
 * Merged into config/routes.php. All run in the browser: libarchive.js
 * (WebAssembly) reads the archive, shared/docx-writer.js writes the ZIP.
 * Long-form content: config/tool-content-archive.php.
 */

return [

    'rar-to-zip' => [
        'slug' => 'rar-to-zip',
        'category' => 'File Converters',
        'nav' => 'RAR to ZIP',
        'title' => 'RAR to ZIP Converter - Free, Online, No Upload | Shehanly',
        'h1' => 'RAR to ZIP converter',
        'description' => 'Convert RAR files to ZIP free in your browser, with no WinRAR needed. Supports RAR 4 and RAR 5 and password-protected archives. Nothing is uploaded, so your files stay private.',
        'keywords' => 'rar to zip, convert rar to zip, rar to zip converter, open rar without winrar, rar5 to zip, extract rar online',
        'intro' => 'Drop a .rar file and get a .zip a few seconds later. ZIP opens on every Windows PC, Mac and phone without extra software. The conversion happens inside your browser tab, so your files never leave your device.',
        'updated' => '2026-12-12',
        'faq' => [
            ['Do I need WinRAR to convert RAR to ZIP?', 'No. This tool reads RAR 4 and RAR 5 archives directly in your browser and writes a standard ZIP file.'],
            ['Can I convert ZIP to RAR here?', 'No website can do that properly: creating RAR files needs WinRAR\'s own proprietary compressor, which only WinRAR is licensed to use. ZIP is the most compatible format anyway, so most people are better off keeping ZIP.'],
        ],
    ],

    '7z-to-zip' => [
        'slug' => '7z-to-zip',
        'category' => 'File Converters',
        'nav' => '7Z to ZIP',
        'title' => '7Z to ZIP Converter - Convert 7-Zip Files Online Free | Shehanly',
        'h1' => '7Z to ZIP converter',
        'description' => 'Convert 7-Zip (.7z) archives to ZIP free in your browser, so they open on any computer or phone without 7-Zip. No upload, no sign-up, no watermark.',
        'keywords' => '7z to zip, convert 7z to zip, 7zip to zip, open 7z file online, 7z converter',
        'intro' => 'Drop a .7z file and download a .zip. Windows, macOS, iPhone and Android all open ZIP files on their own, while 7Z usually needs an extra app. Everything happens in your browser.',
        'updated' => '2026-12-12',
        'faq' => [
            ['Why convert 7Z to ZIP?', '7Z often compresses better, but many computers and phones cannot open it without installing 7-Zip. ZIP opens everywhere.'],
            ['Will the ZIP be bigger?', 'Usually a little, because ZIP compression is less aggressive than 7Z. The files inside are exactly the same.'],
        ],
    ],

    'archive-converter' => [
        'slug' => 'archive-converter',
        'category' => 'File Converters',
        'nav' => 'Archive to ZIP Converter',
        'title' => 'Archive Converter - RAR, 7Z, TAR, TAR.GZ, ISO to ZIP Free | Shehanly',
        'h1' => 'Archive converter (any archive to ZIP)',
        'description' => 'Convert RAR, 7Z, TAR, TAR.GZ, TGZ, BZ2, XZ, ISO and CAB archives to ZIP free in your browser. One tool for every compressed file format, with nothing uploaded.',
        'keywords' => 'archive converter, tar.gz to zip, tgz to zip, tar to zip, iso to zip, cab to zip, convert compressed file, file compressor converter',
        'intro' => 'Not sure what kind of archive you have? Drop it here. The format is detected automatically and repacked as a ZIP, the format every device opens without extra software.',
        'updated' => '2026-12-12',
        'faq' => [
            ['Which formats can it read?', 'ZIP, RAR 4 and 5, 7Z, TAR, TAR.GZ / TGZ, TAR.BZ2, TAR.XZ, GZ, BZ2, XZ, ISO, CAB, LHA, CPIO and XAR.'],
            ['Can it make RAR or 7Z files?', 'It makes ZIP files, the most compatible format. Creating RAR needs WinRAR\'s proprietary compressor, so no honest online tool can do it.'],
        ],
    ],

    'zip-extractor' => [
        'slug' => 'zip-extractor',
        'category' => 'File Converters',
        'nav' => 'Unzip Files Online',
        'title' => 'Unzip Files Online - Open ZIP, RAR & 7Z Without Software | Shehanly',
        'h1' => 'Unzip files online (ZIP, RAR, 7Z extractor)',
        'description' => 'Open ZIP, RAR, 7Z and TAR files online and download the files inside one by one, with no WinRAR or 7-Zip needed. Works on phones, Chromebooks and locked-down work PCs. Nothing is uploaded.',
        'keywords' => 'unzip online, zip extractor, open zip file online, open rar file online, extract rar online, rar extractor, 7z extractor, unzip on iphone',
        'intro' => 'Drop an archive to see everything inside it, then download just the files you need, or all of them at once. Handy on a phone, a Chromebook or a work computer where you cannot install WinRAR or 7-Zip.',
        'updated' => '2026-12-12',
        'faq' => [
            ['Can I open a RAR file without WinRAR?', 'Yes. Drop it here and download the files inside. RAR 4 and RAR 5 are supported.'],
            ['Are my files uploaded?', 'No. The archive is opened inside your browser tab and the files are saved straight to your device.'],
        ],
    ],

    'create-zip' => [
        'slug' => 'create-zip',
        'category' => 'File Converters',
        'nav' => 'Create ZIP File',
        'title' => 'Create ZIP File Online - Zip Files & Folders Free | Shehanly',
        'h1' => 'Create a ZIP file online',
        'description' => 'Zip files and whole folders online for free: add files, name the ZIP and download it. Keeps folder structure and non-English file names. Nothing is uploaded.',
        'keywords' => 'create zip file, zip files online, compress files to zip, make zip file, zip folder online, file compressor online',
        'intro' => 'Add files or a whole folder, choose a name and download one tidy ZIP, ready to email or upload. Zipping happens in your browser, so even large or private files never leave your device.',
        'updated' => '2026-12-12',
        'faq' => [
            ['Is there a size limit?', 'There is no fixed limit, but very large sets of files depend on your device\'s memory. Up to a few hundred MB works well on most computers.'],
            ['Will zipping make my photos smaller?', 'Only a little. Photos and videos are already compressed. To really shrink photos, use the image compressor first.'],
        ],
    ],
];
