<?php
return ['image-to-editable-pdf' => [
    'steps' => [
        'Choose English, Arabic or both, then drop in one or more pictures. Each picture becomes a page.',
        'Wait while the tool finds the text. Every piece it can read gets a dashed outline.',
        'Click a piece of text and type the new words. The old words are covered with the background colour around them.',
        'Change the font, size, colour or weight if the match is not close enough, or drag the text to move it.',
        'Use "Add text" for something new and "Erase area" to remove a stamp, a line or a mark.',
        'Pick the page size and download the PDF.',
    ],
    'uses' => [
        'Fixing a spelling mistake on a flyer or notice when the original file is lost.',
        'Updating a price or a dish name on a photo of your own menu.',
        'Changing the date or the room on a scanned timetable or event sheet.',
        'Filling in a form that you only have as a photo.',
        'Removing a phone number or an address before you share a screenshot as a PDF.',
        'Turning several scanned pages into one PDF that you can search.',
    ],
    'tips' => [
        'Use a straight, sharp, evenly lit picture. Text in a tilted photo is harder to read and new words will not follow the tilt.',
        'If a word was read wrongly, that only matters when you edit it or search the PDF. Text you do not touch stays exactly as it was in the picture.',
        'Erasing works best on a plain background. On a photo or a pattern you may see a soft patch.',
        'Undo with Ctrl+Z, or Cmd+Z on a Mac.',
        'Only change documents that are yours to change. Editing an ID, a certificate, a bank statement or a signed contract to mislead someone is illegal in most countries.',
    ],
    'faq' => [
        ['Can I edit the PDF again after I download it?', 'The words can be searched and copied, but the page itself is a picture. To make more changes, edit the picture here again, or use Image to Text to get plain text you can rewrite.'],
        ['Are deleted words really gone?', 'Yes. The changed picture is saved as one flat image and deleted words are left out of the searchable text, so nobody can uncover them in the PDF.'],
        ['Does it work with Arabic?', 'Yes, you can read and change Arabic text, and it is drawn from right to left. Arabic words show correctly in the PDF, but they cannot be searched or copied from it yet.'],
        ['Can it read handwriting?', 'Not reliably. You can still erase handwriting and type over it with "Add text".'],
        ['What if I only want to convert pictures without editing?', 'Use the JPG to PDF tool. It is quicker because it does not need to read the text.'],
    ],
]];
