<?php

namespace Tests\Feature;

use App\Models\ContentCache;
use App\Models\User;
use Database\Seeders\ContentTypeSeeder;
use Database\Seeders\PromptSchemaTemplateSeeder;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Facades\Http;
use Laravel\Sanctum\Sanctum;
use Tests\TestCase;

class ContentTest extends TestCase
{
    // Rebuild the test database before each test, so every test starts empty
    use RefreshDatabase;

    // A valid Facebook ad, as the AI would send it
    private const AD = '{"headline":"Fresh bread daily","primary_text":"Baked every morning.","call_to_action":"Order Now"}';

    private int $profileId;

    // Runs before every test: lookup data, a logged-in user and one profile
    protected function setUp(): void
    {
        parent::setUp();

        // Content types and templates are needed to build a prompt
        $this->seed([ContentTypeSeeder::class, PromptSchemaTemplateSeeder::class]);

        // Mock mode: no real AI calls and no quota used (phpunit.xml sets this too)
        config(['ai.mode' => 'mock']);

        $user = User::factory()->create();
        Sanctum::actingAs($user);

        $this->profileId = $user->businessProfiles()->create([
            'business_name' => 'Sweet Crumbs',
            'industry' => 'Bakery',
            'target_audience' => 'Local families',
            'brand_tone' => 'Friendly',
        ])->id;
    }

    // Live mode with made-up keys and the given fake replies, so no real AI is ever called
    private function fakeLiveAi(array $replies): void
    {
        config([
            'ai.mode' => 'live',
            'ai.groq_key' => 'test-groq-key',
            'ai.groq_model' => 'groq-test-model',
            'ai.groq_base_url' => 'https://api.groq.com/openai/v1',
            'ai.openrouter_key' => 'test-openrouter-key',
            'ai.openrouter_model' => 'openrouter-test-model',
            'ai.openrouter_base_url' => 'https://openrouter.ai/api/v1',
        ]);

        // Any request not faked here fails the test
        Http::preventStrayRequests();
        Http::fake($replies);
    }

    // The same request as P8 in Thunder Client
    private function generate()
    {
        return $this->postJson('/api/generate', [
            'business_profile_id' => $this->profileId,
            'content_type' => 'facebook_ad',
        ]);
    }

    // FR-3: the first request is generated, saved, timed and cached
    public function test_first_generate_creates_content_and_cache_entry(): void
    {
        $response = $this->generate();

        $response->assertStatus(201);
        $response->assertJson(['from_cache' => false, 'provider' => 'mock']);

        // Assert: the output is JSON with the keys a Facebook ad needs
        $output = json_decode($response->json('content.output_text'), true);
        $this->assertArrayHasKey('headline', $output);
        $this->assertArrayHasKey('primary_text', $output);
        $this->assertArrayHasKey('call_to_action', $output);

        // Assert: saved once, timed, and cached with an expiry date
        $this->assertDatabaseCount('generated_contents', 1);
        $this->assertNotNull($response->json('content.response_ms'));
        $this->assertDatabaseCount('content_cache', 1);
        $this->assertTrue(ContentCache::first()->expires_at->isFuture());
    }

    // FR-8 (changed after testing): the same request again makes fresh content, not a copy
    public function test_repeat_request_makes_fresh_content(): void
    {
        $first = $this->generate();
        $second = $this->generate();

        // Assert: generated again (201), not taken from the cache
        $second->assertStatus(201);
        $second->assertJson(['from_cache' => false]);

        // Assert: two real results in history, and one backup entry pointing at the newest
        $this->assertDatabaseCount('generated_contents', 2);
        $this->assertDatabaseCount('content_cache', 1);
        $this->assertSame($second->json('content.id'), ContentCache::first()->generated_content_id);
    }

    // FR-8: when every AI provider is down, the last saved answer is used as a backup
    public function test_cache_is_used_as_a_backup_when_the_ai_is_down(): void
    {
        // First request: Groq answers. Second request: Groq and OpenRouter both fail.
        $this->fakeLiveAi([
            'api.groq.com/*' => Http::sequence()
                ->push(['choices' => [['message' => ['content' => self::AD]]]])
                ->push([], 503),
            'openrouter.ai/*' => Http::response([], 503),
        ]);

        $first = $this->generate();
        $first->assertStatus(201);

        $backup = $this->generate();

        // Assert: the saved answer comes back, marked as a backup, and no duplicate is saved
        $backup->assertStatus(200);
        $backup->assertJson(['from_cache' => true]);
        $this->assertSame($first->json('content.output_text'), $backup->json('content.output_text'));
        $this->assertDatabaseCount('generated_contents', 1);
        $this->assertSame(1, ContentCache::first()->hit_count);
    }

    // FR-8: a backup older than AI_CACHE_DAYS is never handed out, even when the AI is down
    public function test_expired_backup_is_never_used(): void
    {
        // First request: Groq answers. Second request: Groq and OpenRouter both fail.
        $this->fakeLiveAi([
            'api.groq.com/*' => Http::sequence()
                ->push(['choices' => [['message' => ['content' => self::AD]]]])
                ->push([], 503),
            'openrouter.ai/*' => Http::response([], 503),
        ]);

        $this->generate()->assertStatus(201);

        // Move the clock past the backup's expiry date (AI_CACHE_DAYS, 7 by default)
        $this->travel(config('ai.cache_days') + 1)->days();

        $response = $this->generate();

        // Assert: the friendly "busy" message, not the old answer, and the backup was not counted as used
        $response->assertStatus(503)
            ->assertJsonPath('message', 'The AI service is busy right now. Please try again in a minute.')
            ->assertJsonMissingPath('content');
        $this->assertSame(0, ContentCache::first()->hit_count);
        $this->assertDatabaseCount('generated_contents', 1);
    }

    // Live mode must work with the settings in config/ai.php itself: only the keys are
    // made up here, so a missing model or address in that file makes this test fail
    public function test_live_mode_works_with_the_settings_in_config_ai(): void
    {
        config([
            'ai.mode' => 'live',
            'ai.groq_key' => 'test-groq-key',
            'ai.openrouter_key' => 'test-openrouter-key',
        ]);

        Http::preventStrayRequests();
        Http::fake(['*' => Http::response(['choices' => [['message' => ['content' => self::AD]]]])]);

        $response = $this->generate();

        $response->assertStatus(201)->assertJson(['from_cache' => false, 'provider' => 'groq']);
    }

    // FR-3, FR-4: the owner's own request is added to the prompt
    public function test_owner_request_is_added_to_the_prompt(): void
    {
        $response = $this->postJson('/api/generate', [
            'business_profile_id' => $this->profileId,
            'content_type' => 'facebook_ad',
            'brief' => 'Eid sale, 20% off all cakes this week',
        ]);

        $response->assertStatus(201);
        $prompt = $response->json('content.prompt_input');
        $this->assertStringContainsString("THE OWNER'S REQUEST", $prompt);
        $this->assertStringContainsString('Eid sale, 20% off all cakes this week', $prompt);
    }

    // With no request, the prompt is the same as before
    public function test_empty_request_leaves_the_prompt_unchanged(): void
    {
        $response = $this->postJson('/api/generate', [
            'business_profile_id' => $this->profileId,
            'content_type' => 'facebook_ad',
            'brief' => '   ',
        ]);

        $response->assertStatus(201);
        $this->assertStringNotContainsString("THE OWNER'S REQUEST", $response->json('content.prompt_input'));
    }

    // A different brief is a different request, so it gets its own backup entry
    public function test_different_briefs_are_kept_separately(): void
    {
        $this->postJson('/api/generate', [
            'business_profile_id' => $this->profileId,
            'content_type' => 'facebook_ad',
            'brief' => 'New chocolate cake',
        ])->assertStatus(201);

        $this->postJson('/api/generate', [
            'business_profile_id' => $this->profileId,
            'content_type' => 'facebook_ad',
            'brief' => 'Free delivery this weekend',
        ])->assertStatus(201);

        $this->assertDatabaseCount('content_cache', 2);
    }

    // Validation: a very long request is refused kindly, and nothing is generated
    public function test_long_request_is_refused(): void
    {
        $response = $this->postJson('/api/generate', [
            'business_profile_id' => $this->profileId,
            'content_type' => 'facebook_ad',
            'brief' => str_repeat('a', 501),
        ]);

        $response->assertStatus(422);
        $response->assertJsonPath('errors.brief.0', 'Please keep your request under 500 characters.');
        $this->assertDatabaseCount('generated_contents', 0);
    }

    // FR-5 and FR-8: edited text is never handed out as a cached AI answer
    public function test_edited_content_is_not_reused_from_cache(): void
    {
        $first = $this->generate();

        $this->putJson('/api/content/' . $first->json('content.id'), [
            'output_text' => 'My edited ad',
        ])->assertStatus(200);

        // Assert: editing removed the cache entry
        $this->assertDatabaseCount('content_cache', 0);

        // Assert: the next request makes a fresh answer, not the edited text
        $again = $this->generate();
        $again->assertStatus(201);
        $again->assertJson(['from_cache' => false]);
        $this->assertNotSame('My edited ad', $again->json('content.output_text'));
    }

    // Security: a user cannot generate content for someone else's profile
    public function test_cannot_generate_for_someone_elses_profile(): void
    {
        $other = User::factory()->create();
        $otherProfile = $other->businessProfiles()->create([
            'business_name' => 'Other Shop',
            'industry' => 'Retail',
            'target_audience' => 'Students',
            'brand_tone' => 'Bold',
        ]);

        $response = $this->postJson('/api/generate', [
            'business_profile_id' => $otherProfile->id,
            'content_type' => 'facebook_ad',
        ]);

        // Assert: 404, and nothing was generated or saved
        $response->assertStatus(404);
        $this->assertDatabaseCount('generated_contents', 0);
    }
}