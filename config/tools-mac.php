<?php
/**
 * config/tools-mac.php - Mac & iPhone tools (12 Dec 2026). Merged into
 * config/routes.php. All run in the browser. Content: tool-content-mac.php.
 */

return [

    'heic-to-jpg' => [
        'slug' => 'heic-to-jpg',
        'category' => 'Mac Tools',
        'nav' => 'HEIC to JPG',
        'title' => 'HEIC to JPG Converter - iPhone & Mac Photos to JPG Free | Shehanly',
        'h1' => 'HEIC to JPG converter',
        'description' => 'Convert iPhone and Mac HEIC photos to JPG, PNG or WebP free, in batches, right in your browser. Works on Windows, Mac and Android. No upload, no sign-up, location data removed.',
        'keywords' => 'heic to jpg, heic to jpeg, convert heic to jpg, iphone photo to jpg, heic converter, heic to png, open heic on windows, heif to jpg',
        'intro' => 'iPhones and Macs save photos as HEIC, which many websites, Windows apps and older devices cannot open. Drop your photos here to turn them into JPG in seconds. Everything happens in your browser, so your pictures stay on your device.',
        'updated' => '2026-12-12',
        'faq' => [
            ['What is a HEIC file?', 'HEIC (High Efficiency Image Container) is the photo format iPhones and iPads have used since iOS 11. It makes files about half the size of JPG, but many apps and websites still cannot open it.'],
            ['Will converting reduce the quality?', 'At the default 90% quality the difference is not visible. Choose PNG if you need a copy with no compression at all.'],
        ],
    ],

    'mac-keyboard-shortcuts' => [
        'slug' => 'mac-keyboard-shortcuts',
        'category' => 'Mac Tools',
        'nav' => 'Mac Keyboard Shortcuts',
        'title' => 'Mac Keyboard Shortcuts - Windows to Mac Shortcut Finder | Shehanly',
        'h1' => 'Mac keyboard shortcuts (with Windows equivalents)',
        'description' => 'Searchable list of Mac keyboard shortcuts for copy, paste, screenshots, Finder, Safari and more, each with its Windows equivalent. Type a Windows shortcut to get the Mac one.',
        'keywords' => 'mac keyboard shortcuts, mac shortcuts, windows to mac shortcuts, mac screenshot shortcut, force quit mac, mac copy paste, command key mac, macbook shortcuts',
        'intro' => 'Switched from Windows? Type a Windows shortcut you already know, such as Ctrl+Shift+Esc, and see the Mac version straight away. Or search the full list of everyday, screenshot, text, Finder and browser shortcuts.',
        'updated' => '2026-12-12',
        'faq' => [
            ['Which key is Ctrl on a Mac?', 'For most shortcuts, Windows Ctrl becomes ⌘ Command on a Mac: Ctrl+C is ⌘ C, Ctrl+V is ⌘ V. The Mac also has a Control key (⌃), but it is used less often.'],
            ['How do I take a screenshot on a Mac?', '⇧ ⌘ 3 captures the whole screen, ⇧ ⌘ 4 lets you drag to select an area, and ⇧ ⌘ 5 opens the screenshot and screen recording toolbar.'],
        ],
    ],

    'mac-special-characters' => [
        'slug' => 'mac-special-characters',
        'category' => 'Mac Tools',
        'nav' => 'Mac Symbols & Accents',
        'title' => 'Mac Special Characters - Type €, °, é, ™ & ⌘ on a Mac | Shehanly',
        'h1' => 'Mac special characters, symbols and accents',
        'description' => 'Copy special characters and see how to type them on a Mac keyboard: euro €, pound £, degree °, ™, ©, accents like é and ñ, dashes, quotes, maths symbols and the ⌘ ⌥ ⇧ key symbols.',
        'keywords' => 'mac special characters, how to type euro on mac, degree symbol mac, mac symbols, option key shortcuts, accent marks mac, command symbol, em dash mac',
        'intro' => 'Click a character to copy it, or learn the Option-key shortcut to type it yourself. Covers currency, signs, punctuation, maths, accented letters and the Mac key symbols you see in menus.',
        'updated' => '2026-12-12',
        'faq' => [
            ['How do I type the euro sign on a Mac?', 'Press ⌥ Option + ⇧ Shift + 2 on a US or ABC keyboard. On a British keyboard it is ⌥ Option + 2.'],
            ['How do I type accents like é on a Mac?', 'Press ⌥ Option + E, let go, then press E. Or hold the E key down and pick the accent from the menu that appears.'],
        ],
    ],

    'clean-mac-zip' => [
        'slug' => 'clean-mac-zip',
        'category' => 'Mac Tools',
        'nav' => 'Clean Mac ZIP',
        'title' => 'Remove __MACOSX & .DS_Store from ZIP Files Online | Shehanly',
        'h1' => 'Clean Mac ZIP (remove __MACOSX and .DS_Store)',
        'description' => 'Remove the __MACOSX folder, .DS_Store and ._ files that macOS adds to ZIP files, so they open cleanly on Windows and Linux. Free, in your browser, nothing uploaded.',
        'keywords' => 'remove __macosx, remove ds_store from zip, macosx folder in zip, clean zip mac, ds_store windows, zip without __macosx, ._ files',
        'intro' => 'ZIP files made on a Mac (right-click > Compress) include hidden __MACOSX folders and .DS_Store files that show up as clutter on Windows, in LMS uploads and on web servers. Drop a ZIP here to get a clean copy with only your real files.',
        'updated' => '2026-12-12',
        'faq' => [
            ['What is the __MACOSX folder?', 'macOS stores extra file information (resource forks and extended attributes) there when it makes a ZIP. Windows and Linux do not need it, so it just looks like junk.'],
            ['Are any of my real files removed?', 'No. Only __MACOSX, .DS_Store, ._ files and a few other macOS system items are removed. You can see the exact list after cleaning.'],
        ],
    ],

    'png-to-icns' => [
        'slug' => 'png-to-icns',
        'category' => 'Mac Tools',
        'nav' => 'ICNS Icon Maker',
        'title' => 'PNG to ICNS Converter - Make a Mac App Icon Online | Shehanly',
        'h1' => 'PNG to ICNS converter (Mac app icon maker)',
        'description' => 'Turn a PNG, JPG or SVG into a macOS .icns app icon with all 10 sizes from 16 to 1024 pixels, optional rounded-square shape, or an .iconset for Xcode. Free and private.',
        'keywords' => 'png to icns, icns converter, mac app icon, make icns, icon to icns, iconset generator, macos icon maker, custom folder icon mac',
        'intro' => 'Drop a square picture and download a ready-made .icns icon for your Mac app, folder or drive. Turn on the macOS shape to get the rounded square and margin that Apple\'s own icons use.',
        'updated' => '2026-12-12',
        'faq' => [
            ['What size should my picture be?', '1024 × 1024 pixels, or an SVG. Smaller pictures work, but the largest sizes will look soft.'],
            ['How do I change a folder icon on a Mac?', 'Open the .icns file in Preview, press ⌘ A then ⌘ C to copy it. Select the folder, press ⌘ I, click the small icon at the top left of the Info window and press ⌘ V.'],
        ],
    ],
];
