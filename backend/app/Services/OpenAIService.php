<?php

namespace App\Services;

use App\Models\BusinessProfile;
use App\Models\ContentType;
use App\Models\PromptSchemaTemplate;
use Illuminate\Support\Facades\Http;
use Illuminate\Support\Facades\Log;

class OpenAIService
{
    // Keys each content type's JSON must contain; replies without them are rejected
    private const REQUIRED_KEYS = [
        'facebook_ad' => ['headline', 'primary_text', 'call_to_action'],
        'social_caption' => ['captions'],
        'hashtag_set' => ['hashtags'],
        'email_subject' => ['subject_lines'],
        'campaign_strategy' => ['goal', 'weeks', 'success_measures'],
    ];

    // Keys that hold a list rather than a single piece of text
    private const LIST_KEYS = ['captions', 'hashtags', 'subject_lines', 'weeks', 'success_measures'];

    // Which provider answered the last request: mock, groq or openrouter
    private string $lastProvider = 'mock';

    // Turn a profile and a content type (plus the owner's own request, if any) into a finished prompt
    public function buildPrompt(BusinessProfile $profile, ContentType $type, ?string $brief = null): array
    {
        // Try the profile's own industry first, then fall back to General
        $template = PromptSchemaTemplate::where('content_type_id', $type->id)
            ->where('industry', $profile->industry)
            ->first();

        if (! $template) {
            $template = PromptSchemaTemplate::where('content_type_id', $type->id)
                ->where('industry', 'General')
                ->firstOrFail();
        }

        // Where the customers are, added to the audience so every template uses it,
        // for example "Craft lovers, based in Lahore"
        $audience = $profile->target_audience;
        if ($profile->target_area) {
            $audience .= ', based in ' . $profile->target_area;
        }

        // The budget with its currency, for example "15000 PKR"
        $budget = $profile->monthly_budget !== null
            ? (float) $profile->monthly_budget . ' ' . ($profile->currency ?? config('marketing.default_currency'))
            : 'not provided';

        // Each {blank} in the template is replaced by the profile's value
        $blanks = [
            '{business_name}' => $profile->business_name,
            '{industry}' => $profile->industry,
            '{target_audience}' => $audience,
            '{target_area}' => $profile->target_area ?? 'not provided',
            '{brand_tone}' => $profile->brand_tone,
            '{description}' => $profile->description ?? 'not provided',
            '{monthly_budget}' => $budget,
        ];

        $prompt = str_replace(array_keys($blanks), array_values($blanks), $template->template_text);

        // The owner's own words about what they need this time (FR-3, FR-4), for example
        // "Eid sale, 20% off all cakes, order by 25 March". The AI must build the content around it.
        if ($brief !== null && trim($brief) !== '') {
            $prompt .= "\n\nTHE OWNER'S REQUEST (follow it closely)\n" . trim($brief)
                . "\nWrite the content about exactly this request. Use its details (offers, products, dates, places) where they fit, "
                . "and do not invent prices, discounts or dates that are not given. Keep the same JSON format.";
        }

        // Inject the industry tone so the AI writes in the right voice for this business
        $tones = require config_path('industry_tones.php');
        $key   = strtolower(trim($profile->industry ?? ''));
        $tone  = $tones[$key] ?? $tones['default'];
        $prompt .= "\n\nTONE INSTRUCTION\n" . $tone;

        return [
            'prompt' => $prompt,
            'token_limit' => $template->token_limit,
            'required_keys' => self::REQUIRED_KEYS[$type->slug] ?? [],
        ];
    }

    // The one method the rest of the app calls; AI_MODE decides who answers
    public function generate(string $prompt, int $tokenLimit, array $requiredKeys = []): string
    {
        $this->lastProvider = 'mock';

        // "groq" is still accepted so older .env files keep working
        if (! in_array(config('ai.mode'), ['live', 'groq'])) {
            return $this->mockReply($prompt, $requiredKeys);
        }

        // Tried in this order; the first good answer wins
        $providers = [
            'groq' => [config('ai.groq_key'), config('ai.groq_model'), config('ai.groq_base_url')],
            'openrouter' => [config('ai.openrouter_key'), config('ai.openrouter_model'), config('ai.openrouter_base_url')],
        ];

        $errors = [];

        foreach ($providers as $name => [$key, $model, $baseUrl]) {
            try {
                $text = $this->callProvider($name, $key, $model, $baseUrl, $prompt, $tokenLimit);

                // A reply in the wrong shape counts as a failure, just like an empty one
                if ($requiredKeys) {
                    $text = $this->checkJson($name, $text, $requiredKeys);
                }

                $this->lastProvider = $name;

                return $text;
            } catch (\Throwable $e) {
                // Note the failure for the developer, then try the next provider
                $errors[] = $e->getMessage();
                Log::warning("AI provider {$name} failed", ['error' => $e->getMessage()]);
            }
        }

        throw new \Exception('All AI providers failed: ' . implode(' | ', $errors));
    }

    public function lastProvider(): string
    {
        return $this->lastProvider;
    }

    // Fake reply for development: free, needs no key, same JSON shape as the real thing
    private function mockReply(string $prompt, array $requiredKeys): string
    {
        $note = '[MOCK OUTPUT] Sample text, not written by an AI.';

        if (! $requiredKeys) {
            return $note . ' Prompt used: ' . $prompt;
        }

        $data = [];
        foreach ($requiredKeys as $key) {
            $data[$key] = in_array($key, self::LIST_KEYS) ? [$note] : $note;
        }

        return json_encode($data, JSON_UNESCAPED_UNICODE | JSON_UNESCAPED_SLASHES);
    }

    // Groq and OpenRouter both use the same OpenAI-style format, so one method serves both
    private function callProvider(string $name, ?string $key, ?string $model, ?string $baseUrl, string $prompt, int $tokenLimit): string
    {
        if (! $key || ! $model || ! $baseUrl) {
            throw new \Exception("{$name}: key, model or base URL missing in .env");
        }

        $response = Http::withToken($key)
            ->timeout(30)
            ->post(rtrim($baseUrl, '/') . '/chat/completions', [
                'model' => $model,
                'messages' => [['role' => 'user', 'content' => $prompt]],
                'max_tokens' => $tokenLimit,
            ]);

        if ($response->failed()) {
            throw new \Exception("{$name}: request failed with status " . $response->status());
        }

        $text = $response->json('choices.0.message.content');

        // A blank reply is useless to the user, so treat it as a failure
        if (! is_string($text) || trim($text) === '') {
            throw new \Exception("{$name}: empty reply");
        }

        return trim($text);
    }

    // Make sure the reply is valid JSON with every required key, then return it tidied
    private function checkJson(string $name, string $text, array $requiredKeys): string
    {
        // Some models wrap JSON in ```json ... ``` marks; remove them
        $clean = preg_replace('/^```(?:json)?\s*|\s*```$/i', '', trim($text));

        $data = json_decode($clean, true);

        if (! is_array($data)) {
            throw new \Exception("{$name}: reply was not valid JSON");
        }

        foreach ($requiredKeys as $key) {
            if (empty($data[$key])) {
                throw new \Exception("{$name}: JSON is missing \"{$key}\"");
            }
        }

        return json_encode($data, JSON_UNESCAPED_UNICODE | JSON_UNESCAPED_SLASHES);
    }
}