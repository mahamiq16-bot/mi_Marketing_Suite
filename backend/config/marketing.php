<?php

// Rule-based budget guidance (FR-7).
// Every number here is a documented design decision, informed by the sources in the dev log,
// kept in one place so it can be explained in the viva and adjusted after evaluation.
return [

    // Budget bands, checked from the top; 'max' is the highest monthly budget in the band
    'bands' => [
        'free' => [
            'max' => 0,
            'label' => 'Free channels only',
            'split' => [],
        ],
        'starter' => [
            'max' => 299,
            'label' => 'Starter',
            // A small budget works best focused on one paid channel instead of spread thin
            'split' => ['social_ads' => 70, 'content' => 20, 'email' => 10],
        ],
        'growing' => [
            'max' => 999,
            'label' => 'Growing',
            'split' => ['social_ads' => 40, 'search_ads' => 30, 'email' => 15, 'content' => 15],
        ],
        'established' => [
            'max' => null,
            'label' => 'Established',
            'split' => ['social_ads' => 35, 'search_ads' => 35, 'email' => 15, 'content' => 15],
        ],
    ],

    // Plain-English names shown to the owner
    'channels' => [
        'social_ads' => 'Facebook and Instagram ads',
        'search_ads' => 'Google search ads',
        'email' => 'Email and WhatsApp tools',
        'content' => 'Photos, design and printed flyers',
    ],

    // Industry groups: a profile's free-text industry is matched by keyword, top to bottom
    'industries' => [
        'food' => [
            'label' => 'Food and drink',
            'keywords' => ['bakery', 'cafe', 'café', 'restaurant', 'food', 'coffee', 'catering', 'takeaway'],
            // Visual products are discovered on social media, so 10 points move from search to social
            'shift' => ['from' => 'search_ads', 'to' => 'social_ads', 'points' => 10],
            'ideas' => [
                'A behind-the-scenes photo or short video of today\'s bake',
                'A weekly special announced on the same day every week',
                'Ask customers to share photos of their order, and repost them',
            ],
        ],
        'beauty' => [
            'label' => 'Beauty and personal care',
            'keywords' => ['salon', 'beauty', 'spa', 'barber', 'nail', 'hair', 'makeup'],
            'shift' => ['from' => 'search_ads', 'to' => 'social_ads', 'points' => 10],
            'ideas' => [
                'Before-and-after photos, with the client\'s permission',
                'Short tip videos, such as how to make a style last longer',
                'Remind regular clients to rebook by WhatsApp',
            ],
        ],
        'fitness' => [
            'label' => 'Fitness and wellbeing',
            'keywords' => ['gym', 'fitness', 'yoga', 'pilates', 'trainer', 'sport'],
            'shift' => ['from' => 'search_ads', 'to' => 'social_ads', 'points' => 10],
            'ideas' => [
                'Member success stories, with permission',
                'A free taster session for first-timers',
                'A weekly workout tip video',
            ],
        ],
        'retail' => [
            'label' => 'Retail',
            'keywords' => ['shop', 'store', 'retail', 'boutique', 'clothing', 'fashion', 'gift'],
            'shift' => null,
            'ideas' => [
                'Post new arrivals as soon as they land',
                'Gift guides in the weeks before holidays',
                'Email regular customers when popular items are back in stock',
            ],
        ],
        'services' => [
            'label' => 'Local services',
            'keywords' => ['plumb', 'clean', 'accountant', 'consult', 'repair', 'tutor', 'electric', 'service'],
            // People search for a service when they need it, so 10 points move from social to search
            'shift' => ['from' => 'social_ads', 'to' => 'search_ads', 'points' => 10],
            'ideas' => [
                'Ask for a Google review after every finished job',
                'Answer one common customer question in a post each week',
                'Show before-and-after results of your work',
            ],
        ],
        'general' => [
            'label' => 'General',
            'keywords' => [],
            'shift' => null,
            'ideas' => [
                'Introduce the people behind the business',
                'Share a customer review each week',
                'Post useful tips related to what you sell',
            ],
        ],
    ],

    // Shown to everyone, including owners with no budget
    'free_actions' => [
        'Claim and complete your free Google Business Profile, so you appear on Google Search and Maps.',
        'Post on Facebook and Instagram at least three times a week.',
        'Collect customer emails or WhatsApp numbers, with permission, to share news and offers.',
    ],

    'note' => 'A common guideline is for small businesses to spend about 7–8% of revenue on marketing. These splits are starting points: check what brings customers in each month, and adjust.',
];