<?php

return [
    // "mock" (free, no key needed) or "live" (Groq first, then OpenRouter)
    'mode' => env('AI_MODE', 'mock'),

    // Text AI. Both providers use the same OpenAI-style API, so each needs a key, a model and an address.
    // OpenAIService reads these exact names; ContentTest checks that live mode works with them.
    'groq_key' => env('GROQ_API_KEY'),
    'groq_model' => env('GROQ_MODEL', 'llama-3.1-8b-instant'),
    'groq_base_url' => env('GROQ_BASE_URL', 'https://api.groq.com/openai/v1'),

    'openrouter_key' => env('OPENROUTER_API_KEY'),
    'openrouter_model' => env('OPENROUTER_MODEL', 'mistralai/mistral-7b-instruct'),
    'openrouter_base_url' => env('OPENROUTER_BASE_URL', 'https://openrouter.ai/api/v1'),

    // How many days a saved answer can be used as a backup when the AI is down
    'cache_days' => (int) env('AI_CACHE_DAYS', 7),

    // Image AI: Cloudflare Workers AI
    'cloudflare_account_id' => env('CLOUDFLARE_ACCOUNT_ID'),
    'cloudflare_token' => env('CLOUDFLARE_API_TOKEN'),
    'image_model' => env('IMAGE_MODEL', '@cf/black-forest-labs/flux-1-schnell'),
    'image_steps' => (int) env('IMAGE_STEPS', 4),
];