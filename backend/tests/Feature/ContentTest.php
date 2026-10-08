<?php

namespace Tests\Feature;

use App\Models\ContentCache;
use App\Models\User;
use Database\Seeders\ContentTypeSeeder;
use Database\Seeders\PromptSchemaTemplateSeeder;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Laravel\Sanctum\Sanctum;
use Tests\TestCase;

class ContentTest extends TestCase
{
    // Rebuild the test database before each test, so every test starts empty
    use RefreshDatabase;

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

    // FR-8: the same request again is served from the cache
    public function test_repeat_request_is_served_from_cache(): void
    {
        $first = $this->generate();
        $second = $this->generate();

        // Assert: 200 not 201, marked as cached, same text
        $second->assertStatus(200);
        $second->assertJson(['from_cache' => true]);
        $this->assertSame($first->json('content.output_text'), $second->json('content.output_text'));

        // Assert: the cache entry counted the reuse, and history has both rows
        $this->assertSame(1, ContentCache::first()->hit_count);
        $this->assertDatabaseCount('generated_contents', 2);
        $this->assertDatabaseHas('generated_contents', ['id' => $second->json('content.id'), 'is_cached' => true]);
    }

    // FR-8: an expired entry is not reused; a fresh answer replaces it
    public function test_expired_cache_entry_is_regenerated(): void
    {
        $this->generate();

        // Arrange: pretend the entry expired yesterday
        ContentCache::first()->update(['expires_at' => now()->subDay()]);

        $response = $this->generate();

        // Assert: generated again (201), and the old entry was replaced, not duplicated
        $response->assertStatus(201);
        $response->assertJson(['from_cache' => false]);
        $this->assertDatabaseCount('content_cache', 1);
        $this->assertTrue(ContentCache::first()->expires_at->isFuture());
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