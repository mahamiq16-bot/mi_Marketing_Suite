<?php

namespace App\Http\Controllers;

use App\Models\BusinessProfile;
use App\Models\ContentCache;
use App\Models\ContentType;
use App\Models\GeneratedContent;
use App\Services\OpenAIService;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class ContentController extends Controller
{
    public function generate(Request $request): JsonResponse
    {
        // Start the clock, so every request records how long it took
        $start = microtime(true);

        $data = $request->validate([
            'business_profile_id' => 'required|integer',
            'content_type' => 'required|string|exists:content_types,slug',
        ]);

        // Searching inside the user's own profiles gives 404 for someone else's
        $profile = $request->user()->businessProfiles()->findOrFail($data['business_profile_id']);

        $type = ContentType::where('slug', $data['content_type'])->firstOrFail();

        $ai = new OpenAIService;
        $built = $ai->buildPrompt($profile, $type);

        // Same mode, type and prompt always give the same fingerprint
        $hash = hash('sha256', config('ai.mode') . '|' . $type->id . '|' . $built['prompt']);

        $cached = ContentCache::where('prompt_hash', $hash)->first();

        // An out-of-date entry is removed, so a fresh answer is made below.
        // Entries with no expiry date (made before Day 16) never expire.
        if ($cached && $cached->expires_at && $cached->expires_at->isPast()) {
            $cached->delete();
            $cached = null;
        }

        if ($cached) {
            // No AI call, so no cost
            $cached->increment('hit_count');

            $original = $cached->generatedContent;

            $content = $this->saveContent($request, $profile, $type, $built['prompt'], $original->output_text, $original->provider, true, $start);

            return response()->json(['content' => $content, 'from_cache' => true]);
        }

        try {
            $text = $ai->generate($built['prompt'], $built['token_limit'], $built['required_keys']);
        } catch (\Exception $e) {
            // Details are already in the log; the user gets a plain message
            return response()->json(['message' => 'The AI service is busy right now. Please try again in a minute.'], 503);
        }

        $content = $this->saveContent($request, $profile, $type, $built['prompt'], $text, $ai->lastProvider(), false, $start);

        // Remember this fingerprint until it expires (AI_CACHE_DAYS, 7 by default)
        ContentCache::create([
            'business_profile_id' => $profile->id,
            'content_type_id' => $type->id,
            'prompt_hash' => $hash,
            'generated_content_id' => $content->id,
            'cached_at' => now(),
            'expires_at' => now()->addDays(config('ai.cache_days')),
        ]);

        return response()->json([
            'content' => $content,
            'from_cache' => false,
            'provider' => $ai->lastProvider(),
        ], 201);
    }

    // List the logged-in user's saved content, newest first
    public function history(Request $request): JsonResponse
    {
        $items = $request->user()->generatedContents()
            ->with('contentType')
            ->latest()
            ->get();

        return response()->json($items);
    }

    // Edit the text of one saved item, only if it belongs to the logged-in user
        public function update(Request $request, int $id): JsonResponse
    {
        $data = $request->validate([
            'output_text' => 'required|string',
        ]);

        // Searching inside the user's own content gives 404 for someone else's
        $content = $request->user()->generatedContents()->findOrFail($id);

        $content->update($data);

        // Edited text must not be handed out later as a cached AI answer
        ContentCache::where('generated_content_id', $content->id)->delete();

        return response()->json($content);
    }

    // One place that saves a result to the user's history, with how long it took
    private function saveContent(Request $request, BusinessProfile $profile, ContentType $type, string $prompt, string $text, ?string $provider, bool $isCached, float $start): GeneratedContent
    {
        return $request->user()->generatedContents()->create([
            'business_profile_id' => $profile->id,
            'content_type_id' => $type->id,
            'prompt_input' => $prompt,
            'output_text' => $text,
            'provider' => $provider,
            'is_cached' => $isCached,
            'response_ms' => (int) round((microtime(true) - $start) * 1000),
        ]);
    }
}