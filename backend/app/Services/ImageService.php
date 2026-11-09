<?php

namespace App\Services;

use Illuminate\Support\Facades\Http;
use RuntimeException;

class ImageService
{
    /**
     * Generate an image from a text prompt.
     * Returns a base64-encoded JPEG string (no data-URL prefix).
     */
    public function generate(string $prompt): string
    {
        if (config('ai.mode') === 'mock') {
            return $this->mockImage();
        }

        $accountId = config('ai.cloudflare_account_id');
        $token     = config('ai.cloudflare_token');
        $model     = config('ai.image_model');
        $steps     = config('ai.image_steps');

        $url = "https://api.cloudflare.com/client/v4/accounts/{$accountId}/ai/run/{$model}";

        $response = Http::withToken($token)
            ->timeout(30)
            ->post($url, ['prompt' => $prompt, 'steps' => $steps]);

        if (! $response->successful()) {
            throw new RuntimeException('Image generation failed: ' . $response->body());
        }

        $image = $response->json('result.image');

        if (! $image) {
            throw new RuntimeException('No image returned by Cloudflare.');
        }

        return $image;
    }

    /**
     * A tiny 1×1 transparent PNG encoded as base64.
     * Used in mock mode so the frontend still gets a valid image.
     */
    private function mockImage(): string
    {
        return 'iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNk+M9QDwADhgGAWjR9awAAAABJRU5ErkJggg==';
    }
}