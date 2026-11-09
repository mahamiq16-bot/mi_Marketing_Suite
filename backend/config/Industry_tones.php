<?php
// A tone/personality layer injected into every AI prompt.
// Keyed by the industry value stored in business_profiles.industry.
// Matched case-insensitively in OpenAIService.

return [
    'default' => 'Write in a clear, friendly and professional tone.',

    'food and bakery'        => 'Write in a warm, inviting tone — make the food sound irresistible. Use sensory words (golden, fresh-baked, buttery). Keep it cosy and neighbourhood-friendly.',
    'clothing and fashion'   => 'Write in a confident, aspirational tone. Keep it sleek and modern. Use style vocabulary (effortless, elevated, curated). Appeal to self-expression.',
    'beauty and salon'       => 'Write in a soft, empowering tone. Focus on confidence, self-care and transformation. Keep it warm but polished.',
    'cafe and restaurant'    => 'Write in a relaxed, welcoming tone. Make the experience feel social and enjoyable. Use words that evoke comfort and good company.',
    'handmade and crafts'    => 'Write in an authentic, personal tone. Highlight the story and care behind each piece. Use words like hand-crafted, made with love, one of a kind.',
    'health and wellness'    => 'Write in a calm, motivating tone. Focus on wellbeing, balance and positive change. Keep it encouraging without being preachy.',
    'education and tutoring' => 'Write in a clear, encouraging tone. Make learning feel achievable. Highlight progress, results and the support the learner gets.',
    'retail and shopping'    => 'Write in an energetic, deal-focused tone. Highlight value, variety and the joy of finding something great.',
    'professional services'  => 'Write in a credible, reassuring tone. Focus on expertise, reliability and results. Keep it business-appropriate.',
    'technology'             => 'Write in a sharp, forward-thinking tone. Focus on solving problems and saving time. Keep it clear — no jargon.',
];