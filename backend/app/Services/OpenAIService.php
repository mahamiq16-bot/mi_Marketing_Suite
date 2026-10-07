<?php

namespace App\Services;

use App\Models\BusinessProfile;
use App\Models\ContentType;
use App\Models\PromptSchemaTemplate;
use Illuminate\Support\Facades\Http;
use Illuminate\Support\Facades\Log;

class OpenAIService
{
    // Which provider answered the last request: mock, groq or openrouter
    private string $lastProvider = 'mock';

    // Turn a profile and a content type into a finished prompt
    public function buildPrompt(BusinessProfile $profile, ContentType $type): array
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

        // Each {blank} in the template is replaced by the profile's value
        $blanks = [
            '{business_name}' => $profile->business_name,
            '{industry}' => $profile->industry,
            '{target_audience}' => $profile->target_audience,
            '{brand_tone}' => $profile->brand_tone,
            '{description}' => $profile->description ?? 'not provided',
            '{monthly_budget}' => $profile->monthly_budget ?? 'not provided',
        ];

        $prompt = str_replace(array_keys($blanks), array_values($blanks), $template->template_text);

        return [
            'prompt' => $prompt,
            'token_limit' => $template->token_limit,
        ];
    }

    // The one method the rest of the app calls; AI_MODE decides who answers
    public function generate(string $prompt, int $tokenLimit): string
    {
        $this->lastProvider = 'mock';

        // "groq" is still accepted so older .env files keep working
        if (! in_array(config('ai.mode'), ['live', 'groq'])) {
            return $this->mockReply($prompt);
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

    // Fake reply for development: free, needs no key
    private function mockReply(string $prompt): string
    {
        return '[MOCK OUTPUT] This is sample text, not written by an AI. Prompt used: ' . $prompt;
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
}