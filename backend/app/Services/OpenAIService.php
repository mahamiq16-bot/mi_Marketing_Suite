<?php

namespace App\Services;

use App\Models\BusinessProfile;
use App\Models\ContentType;
use App\Models\PromptSchemaTemplate;
use Illuminate\Support\Facades\Http;

class OpenAIService
{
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
        $mode = config('ai.mode');

        if ($mode === 'groq') {
            return $this->callGroq($prompt, $tokenLimit);
        }

        if ($mode === 'openai') {
            return $this->callOpenAI($prompt, $tokenLimit);
        }

        return $this->mockReply($prompt);
    }

    // Fake reply for development: free, needs no key
    private function mockReply(string $prompt): string
    {
        return '[MOCK OUTPUT] This is sample text, not written by an AI. Prompt used: ' . $prompt;
    }

    private function callGroq(string $prompt, int $tokenLimit): string
    {
        if (! config('ai.groq_key')) {
            throw new \Exception('GROQ_API_KEY is empty. Set AI_MODE=mock or add the key to .env.');
        }

        $response = Http::withToken(config('ai.groq_key'))
            ->timeout(30)
            ->post('https://api.groq.com/openai/v1/chat/completions', [
                'model' => config('ai.groq_model'),
                'messages' => [['role' => 'user', 'content' => $prompt]],
                'max_tokens' => $tokenLimit,
            ]);

        if ($response->failed()) {
            throw new \Exception('Groq request failed: ' . $response->status());
        }

        return $response->json('choices.0.message.content');
    }

    private function callOpenAI(string $prompt, int $tokenLimit): string
    {
        // This one Not enabled yet: remove the next line and the comment marks below to turn it on
        throw new \Exception('OpenAI mode is not enabled yet. Set AI_MODE=mock.');

        /*
        $response = Http::withToken(config('ai.openai_key'))
            ->timeout(30)
            ->post('https://api.openai.com/v1/chat/completions', [
                'model' => config('ai.openai_model'),
                'messages' => [['role' => 'user', 'content' => $prompt]],
                'max_tokens' => $tokenLimit,
            ]);

        if ($response->failed()) {
            throw new \Exception('OpenAI request failed: ' . $response->status());
        }

        return $response->json('choices.0.message.content');
        */
    }
}