<?php
/** How-to, uses and tips for config/tools-work.php. */
return [
    'quotation-maker' => [
        'steps' => [
            'Type your business details and the customer. Add a logo if you have one.',
            'List each item with a quantity and a unit price.',
            'Set a discount or tax if they apply. Both are optional.',
            'Check the "Valid until" date and the terms, then choose "Print or save as PDF".',
        ],
        'uses' => [
            'Sending a price to a new customer the same day they ask.',
            'Quoting for a repair, an event, a design job or a delivery contract.',
            'Giving a customer two versions to choose from: save one PDF, change the items, save the second.',
        ],
        'tips' => [
            'Say what is not included. Most arguments about price start with something the quote never mentioned.',
            'Keep the validity short if your costs move. Fourteen or thirty days is common.',
            'Get the yes in writing. A signed copy or a reply that says "approved" is much easier to rely on than a phone call.',
        ],
    ],
    'receipt-maker' => [
        'steps' => [
            'Enter your business and the name of the person who paid.',
            'Add what they paid for and the price.',
            'Choose the payment method and add a reference for transfers or cards.',
            'Print it, or save the PDF and send it.',
        ],
        'uses' => [
            'Cash jobs where the customer wants something in writing.',
            'Rent, tuition or club fees paid by hand.',
            'Market stalls and small shops without a till printer.',
        ],
        'tips' => [
            'Give every receipt its own number. "Next number" does this for you.',
            'Keep a copy of each PDF. You will want them when you do your books.',
            'If you are registered for VAT, your country may require a tax invoice instead of a plain receipt.',
        ],
    ],
    'purchase-order-generator' => [
        'steps' => [
            'Enter your business as the buyer and choose the supplier.',
            'Add the delivery address if it is different from your office.',
            'List the goods with quantities and agreed unit prices.',
            'Set the date you need them by, then save the PDF and send it to the supplier.',
        ],
        'uses' => [
            'Ordering stock for a shop or restaurant.',
            'Approving spending in a team before anything is bought.',
            'Buying from a new supplier when you want the price in writing.',
        ],
        'tips' => [
            'Copy the supplier\'s product codes into the description. It prevents most wrong deliveries.',
            'Ask the supplier to print your PO number on their invoice.',
            'When goods arrive, compare three things: the order, the delivery note and the invoice.',
        ],
    ],
    'delivery-note-generator' => [
        'steps' => [
            'Fill in the sender and the delivery address.',
            'Add each item with the quantity ordered and the quantity in this delivery.',
            'Look at the "Still to come" column, which is worked out for you.',
            'Print two copies: one stays with the customer and the signed one comes back to you.',
        ],
        'uses' => [
            'Sending part of an order now and the rest later.',
            'Wholesale deliveries to shops, cafes and offices.',
            'Proving that goods arrived when a customer disputes an invoice.',
        ],
        'tips' => [
            'Prices are left out on purpose, because the person who signs is often not the person who pays.',
            'Write batch or serial numbers in the description for electronics, food or medicine.',
            'Ask for a printed name as well as a signature. Many signatures cannot be read.',
        ],
    ],
    'credit-note-generator' => [
        'steps' => [
            'Enter your details and the customer.',
            'Write the number of the original invoice and the reason.',
            'List only the items or the amount you are giving back.',
            'Use the same tax rate as the invoice, then save the PDF.',
        ],
        'uses' => [
            'A customer returns goods.',
            'You charged too much or billed the wrong quantity.',
            'You agree on a discount after the invoice went out.',
        ],
        'tips' => [
            'To cancel a whole invoice, copy all its lines so the two documents add up to zero.',
            'Number credit notes in their own series, such as CN-001.',
            'Tell the customer whether you will refund the money or take it off the next bill.',
        ],
    ],
    'payslip-generator' => [
        'steps' => [
            'Enter the employer, the employee and the pay period.',
            'Add each part of the pay, such as basic salary, housing and overtime.',
            'Add deductions, such as an advance or unpaid leave.',
            'Check the net pay, save the PDF, then press "Next employee".',
        ],
        'uses' => [
            'Giving staff written proof of what they were paid.',
            'Showing how overtime or a deduction changed this month\'s salary.',
            'Small shops and restaurants without payroll software.',
        ],
        'tips' => [
            'Net pay on the slip should match the bank transfer to the cent.',
            'Explain every deduction in words. "Other" causes questions.',
            'Work out overtime first with the Overtime Pay Calculator on this site.',
        ],
    ],
    'expense-report-maker' => [
        'steps' => [
            'Write your name and what the claim is for.',
            'Add one line for each receipt with its date, category and amount.',
            'Enter any advance you were given before the trip.',
            'Print the form, attach the receipts and hand it in.',
        ],
        'uses' => [
            'Business trips and client visits.',
            'Small purchases you made for the office with your own money.',
            'Freelancers who pass costs on to a client.',
        ],
        'tips' => [
            'Photograph receipts the same day. Thermal paper fades.',
            'Fill in the amounts in one currency. Write the original amount in the description if you paid in another one.',
            'Lines marked "No" for the receipt are counted at the bottom, so the person who approves it sees them at once.',
        ],
    ],
    'meeting-minutes-maker' => [
        'steps' => [
            'Fill in the meeting, the date and who was there. Do this before it starts.',
            'Write a line for each topic. Keep decisions in their own box.',
            'Add actions with a name and a date.',
            'Save the PDF and send it while people still remember the meeting.',
        ],
        'uses' => [
            'Weekly team meetings.',
            'Client calls where the scope or the price was agreed.',
            'Clubs, building committees and school groups.',
        ],
        'tips' => [
            'Write what was decided, not everything that was said.',
            'Give every action one name. A task for "everyone" is usually done by no one.',
            'Press "Next meeting" and the actions from this one become the first topic of the next.',
        ],
    ],
    'resume-builder' => [
        'steps' => [
            'Enter your name, contact details and the job title you want.',
            'Write a short profile, then add your jobs, newest first.',
            'Under each job, write what you achieved, one point per line.',
            'Add education, skills and languages, then save the PDF.',
        ],
        'uses' => [
            'A first CV after school or college.',
            'Updating an old CV when the Word file is lost.',
            'Making a separate version for each job you apply for.',
        ],
        'tips' => [
            'Start each point with a verb and add a number when you have a true one: "Served 80 tables a night" says more than "Responsible for service".',
            'Use words from the job advert when they honestly describe you.',
            'Keep it to one page if you have less than about ten years of experience, and two at most after that.',
            'Read it aloud once, or paste it into the Grammar Checker before you send it.',
        ],
    ],
    'kanban-board' => [
        'steps' => [
            'Type a task at the bottom of a column and press Enter.',
            'Drag the card, or use the arrow buttons on a phone.',
            'Set a due date and a priority. Late tasks get a red note.',
            'Press "Download a copy" to keep a backup or move the board to another device.',
        ],
        'uses' => [
            'Keeping track of client work when you work alone.',
            'Planning a week of study, with one column for each subject.',
            'A content pipeline: idea, writing, design, posted.',
        ],
        'tips' => [
            'Keep "Doing" short. Two or three tasks at a time is a good limit.',
            'Rename the columns to match how you really work, and add your own.',
            'The last column counts as finished, so tasks there never show as late.',
        ],
    ],
    'gantt-chart-maker' => [
        'steps' => [
            'Name the project.',
            'Add each task with a start date and an end date.',
            'Type how much is done as a percentage. That part of the bar gets darker.',
            'Download a PNG for slides and email, an SVG for editing, or print it.',
        ],
        'uses' => [
            'Showing a client when each part of the work will be ready.',
            'Planning a thesis, an event or an office move.',
            'Adding a timeline to a proposal or a report.',
        ],
        'tips' => [
            'Five to fifteen tasks make a chart people will read. Split a bigger project into several charts.',
            'Leave a few free days before the final deadline.',
            '"Add task" starts the new task the day after the last one ends, so you can enter a plan in order quickly.',
        ],
    ],
];
