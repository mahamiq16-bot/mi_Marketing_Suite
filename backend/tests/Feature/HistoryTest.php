<?php

namespace Tests\Feature;

use App\Models\ContentType;
use App\Models\User;
use Database\Seeders\ContentTypeSeeder;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Laravel\Sanctum\Sanctum;
use Tests\TestCase;

class HistoryTest extends TestCase
{
    // Rebuild the test database before each test, so every test starts empty
    use RefreshDatabase;

    private User $user;
    private int $bakeryId;
    private int $cafeId;

    // Runs before every test: content types, a logged-in user and two businesses
    protected function setUp(): void
    {
        parent::setUp();

        $this->seed(ContentTypeSeeder::class);

        $this->user = User::factory()->create();
        Sanctum::actingAs($this->user);

        $this->bakeryId = $this->makeProfile($this->user, 'Sweet Crumbs');
        $this->cafeId = $this->makeProfile($this->user, 'Corner Cafe');
    }

    private function makeProfile(User $owner, string $name): int
    {
        return $owner->businessProfiles()->create([
            'business_name' => $name,
            'industry' => 'Food',
            'target_audience' => 'Local families',
            'brand_tone' => 'Friendly',
        ])->id;
    }

    // Saves one history item directly, so these tests need no AI at all
    private function makeContent(User $owner, int $profileId, string $slug, string $text): void
    {
        $owner->generatedContents()->create([
            'business_profile_id' => $profileId,
            'content_type_id' => ContentType::where('slug', $slug)->value('id'),
            'prompt_input' => 'test prompt',
            'output_text' => $text,
        ]);
    }

    // FR-6 and security: only the user's own items, newest first
    public function test_history_shows_only_own_items_newest_first(): void
    {
        $this->makeContent($this->user, $this->bakeryId, 'facebook_ad', 'Older ad');
        $this->makeContent($this->user, $this->bakeryId, 'facebook_ad', 'Newer ad');

        // Arrange: another user's item, which must never appear
        $other = User::factory()->create();
        $this->makeContent($other, $this->makeProfile($other, 'Other Shop'), 'facebook_ad', 'Not yours');

        $response = $this->getJson('/api/history');

        $response->assertStatus(200);
        $response->assertJsonPath('total', 2);
        $response->assertJsonPath('data.0.output_text', 'Newer ad');
        $response->assertJsonMissing(['output_text' => 'Not yours']);
    }

    // FR-6: filter by content type
    public function test_filter_by_content_type(): void
    {
        $this->makeContent($this->user, $this->bakeryId, 'facebook_ad', 'An ad');
        $this->makeContent($this->user, $this->bakeryId, 'hashtag_set', '#bakery #fresh');

        $response = $this->getJson('/api/history?content_type=hashtag_set');

        $response->assertStatus(200);
        $response->assertJsonPath('total', 1);
        $response->assertJsonPath('data.0.content_type.slug', 'hashtag_set');
    }

    // FR-6: filter by business profile
    public function test_filter_by_profile(): void
    {
        $this->makeContent($this->user, $this->bakeryId, 'facebook_ad', 'Bakery ad');
        $this->makeContent($this->user, $this->cafeId, 'facebook_ad', 'Cafe ad');

        $response = $this->getJson('/api/history?profile_id=' . $this->cafeId);

        $response->assertStatus(200);
        $response->assertJsonPath('total', 1);
        $response->assertJsonPath('data.0.business_profile.business_name', 'Corner Cafe');
    }

    // FR-6: search inside the saved text
    public function test_search_finds_matching_text(): void
    {
        $this->makeContent($this->user, $this->bakeryId, 'social_caption', 'Fresh cinnamon rolls today');
        $this->makeContent($this->user, $this->bakeryId, 'social_caption', 'Weekend coffee time');

        $response = $this->getJson('/api/history?search=cinnamon');

        $response->assertStatus(200);
        $response->assertJsonPath('total', 1);
        $response->assertJsonPath('data.0.output_text', 'Fresh cinnamon rolls today');
    }

    // Security: SQL typed into the search box is treated as plain text
    public function test_search_text_cannot_change_the_query(): void
    {
        $this->makeContent($this->user, $this->bakeryId, 'facebook_ad', 'An ad');

        $response = $this->getJson('/api/history?search=' . urlencode("' OR 1=1 --"));

        // Assert: nothing matches, rather than every row in the table
        $response->assertStatus(200);
        $response->assertJsonPath('total', 0);
    }

    // FR-6: results come one page at a time, 10 by default
    public function test_results_are_paginated(): void
    {
        for ($i = 1; $i <= 12; $i++) {
            $this->makeContent($this->user, $this->bakeryId, 'facebook_ad', "Ad number {$i}");
        }

        $first = $this->getJson('/api/history');
        $first->assertJsonCount(10, 'data');
        $first->assertJsonPath('total', 12);
        $first->assertJsonPath('last_page', 2);

        $second = $this->getJson('/api/history?page=2');
        $second->assertJsonCount(2, 'data');
    }

    // Usability: a wrong filter value gets a plain-English 422
    public function test_unknown_content_type_filter_returns_422(): void
    {
        $response = $this->getJson('/api/history?content_type=tiktok_ad');

        $response->assertStatus(422);
        $response->assertJsonValidationErrors([
            'content_type' => 'Please choose one of the five content types.',
        ]);
    }
}