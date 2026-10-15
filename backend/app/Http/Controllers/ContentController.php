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

    // List the logged-in user's saved content, newest first, with optional filters (FR-6)
    public function history(Request $request): JsonResponse
    {
        // Every filter is optional; wrong values get a plain-English 422
        $filters = $request->validate([
            'content_type' => 'nullable|string|exists:content_types,slug',
            'profile_id' => 'nullable|integer',
            'search' => 'nullable|string|max:100',
            'per_page' => 'nullable|integer|min:1|max:50',
        ], [
            'content_type.exists' => 'Please choose one of the five content types.',
            'profile_id.integer' => 'The business profile must be chosen from your list.',
            'search.max' => 'Please keep your search under 100 characters.',
            'per_page.integer' => 'Items per page must be a number.',
            'per_page.max' => 'You can show at most 50 items per page.',
        ]);

        // Starting from the user's own content means other users' items can never appear
        $items = $request->user()->generatedContents()
            ->with(['contentType:id,slug,label', 'businessProfile:id,business_name'])
            ->when($filters['content_type'] ?? null, function ($query, $slug) {
                $query->whereHas('contentType', fn ($type) => $type->where('slug', $slug));
            })
            ->when($filters['profile_id'] ?? null, function ($query, $profileId) {
                $query->where('business_profile_id', $profileId);
            })
            // The search word is sent as a bound value, so it can never change the SQL itself
            ->when($filters['search'] ?? null, function ($query, $term) {
                $query->where('output_text', 'like', '%' . $term . '%');
            })
            // Newest first; id breaks ties when two items share the same second
            ->latest()
            ->orderByDesc('id')
            ->paginate($filters['per_page'] ?? 10);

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

    // Delete one saved item, only if it belongs to the logged-in user (FR-5)
    public function destroy(Request $request, int $id): JsonResponse
    {
        // Searching inside the user's own content gives 404 for someone else's
        $content = $request->user()->generatedContents()->findOrFail($id);

        // Its cache entry (if any) is removed too, by the database's cascade rule
        $content->delete();

        // 204 means "done, and there is nothing to send back"
        return response()->json(null, 204);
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