<?php

return [
    'mode'       => env('AI_MODE', 'mock'),
    'groq_key'   => env('GROQ_API_KEY'),
    'groq_model' => env('GROQ_MODEL', 'llama-3.1-8b-instant'),
    'or_key'     => env('OPENROUTER_API_KEY'),
    'or_model'   => env('OPENROUTER_MODEL', 'mistralai/mistral-7b-instruct'),

    'cache_days' => (int) env('AI_CACHE_DAYS', 7),

    'cloudflare_account_id' => env('CLOUDFLARE_ACCOUNT_ID'),
    'cloudflare_token'      => env('CLOUDFLARE_API_TOKEN'),
    'image_model'           => env('IMAGE_MODEL', '@cf/black-forest-labs/flux-1-schnell'),
    'image_steps'           => (int) env('IMAGE_STEPS', 4),
];