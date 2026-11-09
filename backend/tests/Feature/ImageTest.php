<?php

namespace Tests\Feature;

use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Laravel\Sanctum\Sanctum;
use Tests\TestCase;

class ImageTest extends TestCase
{
    use RefreshDatabase;

    private function profile(User $user, array $extra = [])
    {
        return $user->businessProfiles()->create(array_merge([
            'business_name'   => 'Sweet Crumbs',
            'industry'        => 'Bakery',
            'target_audience' => 'Local families',
            'brand_tone'      => 'Friendly',
        ], $extra));
    }

    // Mock mode returns a base64 string, so the endpoint gives back a data URL
    public function test_authenticated_user_can_generate_image(): void
    {
        $user    = User::factory()->create();
        $profile = $this->profile($user);
        Sanctum::actingAs($user);

        config(['ai.mode' => 'mock']);

        $response = $this->postJson('/api/images', [
            'business_profile_id' => $profile->id,
            'brief'               => 'Show a cheerful product display',
        ]);

        $response->assertOk()->assertJsonStructure(['image']);
        $this->assertStringStartsWith('data:image/', $response->json('image'));
    }

    // A guest gets 401, not an image
    public function test_guest_cannot_generate_image(): void
    {
        $user    = User::factory()->create();
        $profile = $this->profile($user);

        $this->postJson('/api/images', ['business_profile_id' => $profile->id])
             ->assertUnauthorized();
    }

    // Another user's profile must give 404, not leak their data
    public function test_cannot_use_another_users_profile(): void
    {
        $user      = User::factory()->create();
        $otherUser = User::factory()->create();
        $other     = $this->profile($otherUser);
        Sanctum::actingAs($user);

        $this->postJson('/api/images', ['business_profile_id' => $other->id])
             ->assertNotFound();
    }

    // A brief over 500 characters gives a friendly 422
    public function test_brief_over_500_characters_is_rejected(): void
    {
        $user    = User::factory()->create();
        $profile = $this->profile($user);
        Sanctum::actingAs($user);

        $this->postJson('/api/images', [
            'business_profile_id' => $profile->id,
            'brief'               => str_repeat('a', 501),
        ])->assertUnprocessable()
          ->assertJsonFragment(['brief' => ['Please keep your request under 500 characters.']]);
    }
}
