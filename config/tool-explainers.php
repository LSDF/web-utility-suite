<?php
/**
 * config/tool-explainers.php - longer, original write-ups for the most used
 * tools: how the maths works, a worked example and the mistakes people make.
 * Rendered by index.php under "What people use it for". Added 23 Dec 2026 so
 * the pages AdSense reviewers see first carry more of their own content.
 *
 * Shape: slug => ['title' => string, 'paragraphs' => string[],
 *                 'example' => ['title' => string, 'lines' => string[]]]
 */

return [
    'uae-vat-calculator' => [
        'title' => 'How UAE VAT is worked out',
        'paragraphs' => [
            'The UAE charges VAT at a standard rate of 5%. Adding it is simple: multiply the price before VAT by 0.05 to get the tax, or by 1.05 to get the total. Taking VAT out of a total is where most mistakes happen. The VAT inside a VAT-inclusive price is 5/105 of that price, not 5% of it, because the 5% was charged on the smaller, pre-VAT amount.',
            'On a tax invoice the VAT is usually worked out per line and rounded to the nearest fils, then added up. If you add up the lines first and apply 5% to the total, you can end up a fils or two away from the supplier\'s figure. Neither is wrong, but when you are checking an invoice, do it the same way the supplier did. The calculator lets you add line items for that reason.',
            'Not every sale carries 5%. Some supplies are zero-rated, such as exports of goods and international transport: VAT is charged at 0%, and the business can still reclaim VAT on its costs. Others are exempt, such as most residential rent and local passenger transport: no VAT is charged and the business cannot reclaim the VAT it paid on related costs. If an invoice shows no VAT, it is worth knowing which of the two it is.',
        ],
        'example' => [
            'title' => 'Worked example',
            'lines' => [
                'A designer quotes AED 1,200 before VAT. VAT is 1,200 x 0.05 = AED 60, so the invoice total is AED 1,260.',
                'A receipt shows AED 525 including VAT. The price before VAT is 525 / 1.05 = AED 500, and the VAT is AED 25.',
                'The common mistake: 525 x 0.95 = AED 498.75. That takes 5% off the total instead of finding the original price, and it is AED 1.25 out.',
            ],
        ],
    ],

    'uae-gratuity-calculator' => [
        'title' => 'How end-of-service gratuity is calculated',
        'paragraphs' => [
            'For private-sector employees under the federal Labour Law (Federal Decree-Law No. 33 of 2021), gratuity is based on your last basic salary only. Housing, transport and other allowances are left out, which is why the figure is often smaller than people expect. Your daily wage is the basic monthly salary divided by 30.',
            'You earn 21 days of basic wage for each of your first five years, and 30 days for each year after that. Part years count in proportion once you have completed one full year of continuous service. Days of unpaid leave are not counted as service. The total can never be more than two years of wage.',
            'Under the old law, resigning early reduced the amount. The 2021 law removed those reductions, so for most contracts the same formula applies whether you resign or your employer ends the contract. Your employer can deduct amounts you genuinely owe, such as an unpaid advance, and should pay the balance within 14 days of the contract ending.',
        ],
        'example' => [
            'title' => 'Worked examples',
            'lines' => [
                'Basic salary AED 8,000, seven full years of service. Daily wage: 8,000 / 30 = AED 266.67.',
                'First five years: 5 x 21 x 266.67 = AED 28,000. Years six and seven: 2 x 30 x 266.67 = AED 16,000. Total gratuity: AED 44,000.',
                'Basic salary AED 6,000, three and a half years. Daily wage AED 200. Gratuity: 3.5 x 21 x 200 = AED 14,700.',
                'Same AED 6,000 salary but only 11 months of service: no gratuity yet, because the first full year has not been completed.',
            ],
        ],
    ],

    'loan-calculator' => [
        'title' => 'What your monthly payment is made of',
        'paragraphs' => [
            'Most personal, car and home loans use a reducing balance: each month you pay interest only on what you still owe. Early payments are mostly interest and later ones are mostly principal, even though the instalment stays the same. That is why paying off part of a loan early saves more in the first years than in the last.',
            'Some offers quote a flat rate instead, where interest is charged on the full original amount for the whole term. A flat rate looks much lower than a reducing rate for the same loan. Before you compare two offers, make sure both are quoted the same way, or compare the monthly payment and the total you will repay.',
            'The term changes the total cost more than most people expect. A shorter term means a higher instalment but much less interest, because the balance falls faster. Use the yearly schedule to see how much you still owe at any point, which helps if you plan to sell a car or settle a loan early.',
        ],
        'example' => [
            'title' => 'Worked example',
            'lines' => [
                'AED 100,000 at 7% a year, reducing balance, over 5 years (60 months): the instalment is about AED 1,980 and total interest is about AED 18,807.',
                'In the first month, AED 583 of the payment is interest and about AED 1,397 reduces the balance. After one year you still owe about AED 82,690.',
                'The same loan over 4 years: about AED 2,395 a month, with total interest of about AED 14,942, roughly AED 3,865 less.',
                'A 4% flat rate on the same loan over 5 years costs AED 20,000 in interest (AED 2,000 a month). That is the same as about 7.4% on a reducing balance, so the "lower" rate is actually the dearer one here.',
            ],
        ],
    ],

    'percentage-calculator' => [
        'title' => 'Percentages that trip people up',
        'paragraphs' => [
            'Every percentage question has three parts: the whole, the part and the percentage. If you know any two, you can find the third. "What is 15% of 240?" multiplies, "What percent is 36 of 240?" divides, and "36 is 15% of what?" divides the other way. Picking the right question in the calculator is most of the work.',
            'Percentage changes are always measured from the starting value, so increases and decreases are not symmetrical. A price that rises by 25% and then falls by 25% ends lower than where it started. Discounts that stack work the same way: 20% off and then a further 10% off is 28% off in total, not 30%.',
            'Be careful with percentage points. If an interest rate moves from 4% to 5%, it has risen by one percentage point, but by 25% in relative terms. News reports and bank offers often mix the two, and the difference can be large.',
        ],
        'example' => [
            'title' => 'Worked examples',
            'lines' => [
                'Salary up from AED 12,000 to AED 13,200: the rise is 1,200, and 1,200 / 12,000 x 100 = 10%.',
                'You paid AED 150 after a 25% discount. The original price was 150 / 0.75 = AED 200, not 150 x 1.25 = AED 187.50.',
                'AED 500 with 20% off and then another 10% off: 500 x 0.8 x 0.9 = AED 360, which is 28% off in total.',
            ],
        ],
    ],
];
