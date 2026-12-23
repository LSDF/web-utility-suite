<?php
return ['ai-prompt-builder' => [
    'steps' => [
        'Write the task as one direct instruction that starts with a verb, such as "Write", "Compare" or "Find the bug in".',
        'Add the background the AI cannot guess: who you are, what you sell, what you have already tried.',
        'Say who will read the answer. "A customer who has never used our app" gives a very different result from "a developer".',
        'Choose the format and length so you do not have to ask for a rewrite.',
        'List what to avoid, and paste one example if you have a style in mind.',
        'Read the "Still missing" line, fill the gaps that matter, then copy the prompt into your AI app.',
    ],
    'uses' => [
        'Restaurant example: "Write 5 Instagram captions for our new chicken kottu. Readers are office workers in Dubai Marina. Under 20 words each, no hashtags." The reader and the limit do most of the work.',
        'Code example: "Find why this function returns null for an empty list. PHP 8.2. Explain the cause first, then show only the changed lines." Asking for the cause first makes the answer easier to check.',
        'Email example: "Reply to this customer whose order was two days late. Apologise once, offer 10% off the next order, keep it under 90 words." Naming the exact offer stops the AI from inventing one.',
        'Study example: "Explain subnetting to a first-year IT student. Use one worked example with 192.168.1.0/26, then give me 3 practice questions without answers."',
        'Saving a prompt your whole team can reuse, with only the background changed each time.',
        'Turning a messy voice note or a list of thoughts into one clear request.',
    ],
    'tips' => [
        'Say what to do, not only what to avoid. "Use short sentences" works better than "do not be boring".',
        'One good example beats a paragraph describing the style.',
        'Give real numbers. "Under 90 words" is a limit; "short" is an opinion.',
        'For facts, ask the AI to say when it is not sure, and check names, prices and laws yourself.',
        'If the answer is wrong, change one part of the prompt and try again. Changing everything hides what helped.',
        'Remove passwords, customer names and ID numbers before pasting anything into an AI app.',
    ],
    'faq' => [
        ['How long should a prompt be?', 'As long as it needs to be to remove guessing. A simple rewrite may need one sentence. A report for a client may need several paragraphs of background. Extra words that repeat the same point do not help.'],
        ['Do I need to give the AI a role?', 'It is optional. "Act as an accountant" can set the tone and vocabulary, but background and a clear task usually make a bigger difference.'],
        ['Why does the AI invent facts?', 'Language models produce likely text, and likely is not always true. Paste the source you want it to use, ask it to use only that source, and tick the box that asks it to admit when it is unsure.'],
        ['What is prompt engineering?', 'It is writing instructions for an AI, testing them on several real inputs and improving them until the results are reliable. The testing matters as much as the wording.'],
    ],
]];
