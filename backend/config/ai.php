<?php

return [
    // mock, groq or openai
    'mode' => env('AI_MODE', 'mock'),

    // Groq: the main provider
    'groq_key' => env('GROQ_API_KEY'),
    'groq_model' => env('GROQ_MODEL', 'openai/gpt-oss-120b'),
    'groq_base_url' => env('GROQ_BASE_URL', 'https://api.groq.com/openai/v1'),

    // OpenRouter: the fallback provider, using a free model
    'openrouter_key' => env('OPENROUTER_API_KEY'),
    'openrouter_model' => env('OPENROUTER_MODEL'),
    'openrouter_base_url' => env('OPENROUTER_BASE_URL', 'https://openrouter.ai/api/v1'),

    // OpenAI: kept for a future paid option
    'openai_key' => env('OPENAI_API_KEY'),
    'openai_model' => env('OPENAI_MODEL', 'gpt-4o-mini'),
    
       // How many days a cached answer is reused before a fresh one is made
       'cache_days' => (int) env('AI_CACHE_DAYS', 7),
];