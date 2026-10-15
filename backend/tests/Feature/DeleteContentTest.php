<?php

namespace Tests\Feature;

use App\Models\ContentCache;
use App\Models\User;
use Database\Seeders\ContentTypeSeeder;
use Database\Seeders\PromptSchemaTemplateSeeder;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Laravel\Sanctum\Sanctum;
use Tests\TestCase;

class DeleteContentTest extends TestCase
{
    // Rebuild the test database before each test, so every test starts empty
    use RefreshDatabase;

    private User $user;

    private int $profileId;

    protected function setUp(): void
    {
        parent::setUp();

        // Content types and templates are needed to generate something to delete
        $this->seed([ContentTypeSeeder::class, PromptSchemaTemplateSeeder::class]);
        config(['ai.mode' => 'mock']);

        $this->user = User::factory()->create();
        Sanctum::actingAs($this->user);

        $this->profileId = $this->user->businessProfiles()->create([
            'business_name' => 'Sweet Crumbs',
            'industry' => 'Bakery',
            'target_audience' => 'Local families',
            'brand_tone' => 'Friendly',
        ])->id;
    }

    // Makes one saved item through the real generate endpoint and returns its id
    private function makeContent(): int
    {
        return $this->postJson('/api/generate', [
            'business_profile_id' => $this->profileId,
            'content_type' => 'facebook_ad',
        ])->json('content.id');
    }

    // FR-5: the owner can delete an item, and it disappears from history
    public function test_owner_can_delete_an_item(): void
    {
        $id = $this->makeContent();

        $this->deleteJson('/api/content/' . $id)->assertStatus(204);

        $this->assertDatabaseMissing('generated_contents', ['id' => $id]);
        $this->getJson('/api/history')->assertJsonCount(0, 'data');
    }

    // Reliability: deleting an item also removes its cache entry, so it is never served again
    public function test_deleting_an_item_removes_its_cache_entry(): void
    {
        $id = $this->makeContent();
        $this->assertSame(1, ContentCache::where('generated_content_id', $id)->count());

        $this->deleteJson('/api/content/' . $id)->assertStatus(204);

        $this->assertSame(0, ContentCache::where('generated_content_id', $id)->count());
    }

    // Security: one user cannot delete another user's item
    public function test_cannot_delete_someone_elses_item(): void
    {
        $id = $this->makeContent();

        // A different user logs in and tries to delete it
        Sanctum::actingAs(User::factory()->create());

        $this->deleteJson('/api/content/' . $id)->assertStatus(404);
        $this->assertDatabaseHas('generated_contents', ['id' => $id]);
    }

    // Reliability: an item that doesn't exist, or a non-numeric id, gives 404
    public function test_unknown_or_bad_id_returns_404(): void
    {
        $this->deleteJson('/api/content/99999')->assertStatus(404);
        $this->deleteJson('/api/content/abc')->assertStatus(404);
    }
}