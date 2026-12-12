<?php
/**
 * config/tool-content-mac.php - how-to, uses, tips and FAQ for the tools in
 * config/tools-mac.php. Same shape as config/tool-content.php.
 */

return [

    'heic-to-jpg' => [
        'steps' => [
            'Drop one or more .HEIC photos onto the box, or click to choose them.',
            'Pick JPG (works everywhere), PNG or WebP, and the quality.',
            'Download each photo, or all of them as one ZIP.',
        ],
        'uses' => [
            'Uploading iPhone photos to a website or form that rejects HEIC.',
            'Opening iPhone photos on a Windows PC without extra software.',
            'Sending photos to family or colleagues who cannot open HEIC.',
            'Removing location data from photos before sharing them.',
        ],
        'tips' => [
            'To stop your iPhone making HEIC files: Settings > Camera > Formats > Most Compatible.',
            'On an iPhone, AirDrop and Mail often convert to JPG automatically when needed.',
            'Live Photos keep only the still picture. The short video part is not included.',
        ],
        'faq' => [
            ['Are my photos uploaded?', 'No. They are decoded and converted inside your browser using WebAssembly. Nothing leaves your device.'],
            ['Can I convert many photos at once?', 'Yes. Drop a whole batch and download them all as one ZIP.'],
            ['Is the photo\'s date and location kept?', 'No. Camera details and GPS location are removed, which makes the photos safer to share.'],
        ],
    ],

    'mac-keyboard-shortcuts' => [
        'steps' => [
            'Type a Windows shortcut you already know (for example Ctrl+Shift+Esc) to see the Mac version.',
            'Or search the list by what you want to do: screenshot, rename, paste, tab...',
            'Use the key symbol guide to read the shortcuts: ⌘ is Command, ⌥ is Option, ⇧ is Shift.',
        ],
        'uses' => [
            'Getting productive quickly after switching from Windows to a Mac.',
            'Finding the screenshot shortcuts for work or school.',
            'Force quitting a frozen app.',
            'Learning Finder shortcuts to manage files faster.',
        ],
        'tips' => [
            'Most Windows Ctrl shortcuts become ⌘ Command shortcuts on a Mac.',
            'Hold ⌘ in many apps to see which shortcuts are available in their menus.',
            'On newer MacBooks, the 🌐 globe key works as the fn key.',
        ],
        'faq' => [
            ['How do I right-click on a Mac?', 'Click with two fingers on the trackpad, or hold ⌃ Control and click.'],
            ['How do I cut and paste a file in Finder?', 'Copy it with ⌘ C, then press ⌥ ⌘ V in the new folder to move it there.'],
        ],
    ],

    'mac-special-characters' => [
        'steps' => [
            'Search for a character, or browse the groups.',
            'Click a character to copy it. It also collects in the "Your characters" box.',
            'Or learn its shortcut: ⌥ is the Option key, ⇧ is Shift.',
        ],
        'uses' => [
            'Typing prices in euros or pounds on a US-layout MacBook.',
            'Writing names and words with accents in French, Spanish or German.',
            'Adding ©, ™ and ® to documents and websites.',
            'Using ⌘ ⌥ ⇧ symbols when writing Mac instructions.',
        ],
        'tips' => [
            'Press ⌃ ⌘ Space to open Emoji & Symbols, which has every character.',
            'Hold ⌥ Option with Keyboard Viewer open (menu bar > Input menu) to see every Option character on your keyboard.',
            'Shortcuts differ on British and other keyboard layouts; the copy button always works.',
        ],
        'faq' => [
            ['How do I type the degree symbol on a Mac?', 'Press ⌥ Option + ⇧ Shift + 8.'],
            ['How do I type an em dash on a Mac?', 'Press ⌥ Option + ⇧ Shift + - (hyphen). An en dash is ⌥ Option + - (hyphen).'],
        ],
    ],

    'clean-mac-zip' => [
        'steps' => [
            'Drop a ZIP that was made on a Mac.',
            'The __MACOSX folder, .DS_Store and ._ files are removed automatically.',
            'Download the clean ZIP and check the list of what was removed if you like.',
        ],
        'uses' => [
            'Sending project files to Windows users without hidden clutter.',
            'Uploading coursework or themes to systems that reject __MACOSX folders.',
            'Publishing downloads on a website that look professional.',
            'Deploying a ZIP to a web server without .DS_Store files.',
        ],
        'tips' => [
            'To avoid clutter in the first place, make ZIPs in Terminal with: zip -r -X archive.zip folder -x "*.DS_Store"',
            'Copying files to a USB drive from a Mac also creates ._ files; this tool cleans those out of archives too.',
        ],
        'faq' => [
            ['Is .DS_Store dangerous?', 'Not dangerous, but it can reveal folder and file names, so it is best removed before publishing files online.'],
            ['Does it work with RAR or 7Z files?', 'Yes. They are read, cleaned and saved as a ZIP.'],
        ],
    ],

    'png-to-icns' => [
        'steps' => [
            'Drop a square PNG, JPG or SVG (1024 × 1024 is ideal).',
            'Choose whether to apply the macOS rounded-square shape, fill the square or add a background.',
            'Check the preview at every size, then download the .icns, or an .iconset for Xcode.',
        ],
        'uses' => [
            'Giving your own Mac app or Electron app a proper icon.',
            'Changing the icon of a folder or drive in Finder.',
            'Preparing an iconset for an Xcode project.',
            'Making a custom icon for a script or shortcut app.',
        ],
        'tips' => [
            'Keep important detail away from the edges: small sizes like 16 × 16 show very little.',
            'A transparent PNG looks best with the macOS shape option turned on.',
            'Finder may cache old icons. If the new icon does not appear, log out and back in.',
        ],
        'faq' => [
            ['Which sizes are inside the .icns?', '16, 32, 64, 128, 256, 512 and 1024 pixels, including the @2x Retina versions macOS asks for.'],
            ['Can I make a Windows .ico instead?', 'Not with this tool. It makes Mac .icns files and iconsets.'],
        ],
    ],
];
