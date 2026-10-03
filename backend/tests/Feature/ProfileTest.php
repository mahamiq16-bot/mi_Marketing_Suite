<?php

namespace Tests\Feature;

use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Laravel\Sanctum\Sanctum;
use Tests\TestCase;

class ProfileTest extends TestCase
{
    // Rebuild the test database before each test, so every test starts empty
    use RefreshDatabase;

    // FR-2: a logged-in user can create a business profile
    public function test_user_can_create_a_profile(): void
    {
        // Arrange: a logged-in user
        $user = User::factory()->create();
        Sanctum::actingAs($user);

        // Act: send the same request as TC-03 in Thunder Client
        $response = $this->postJson('/api/profiles', [
            'business_name' => 'Sweet Crumbs',
            'industry' => 'Bakery',
            'target_audience' => 'Local families',
            'monthly_budget' => 300,
            'brand_tone' => 'Friendly',
        ]);

        // Assert: created, and linked to this user through the login
        $response->assertStatus(201);
        $response->assertJson([
            'business_name' => 'Sweet Crumbs',
            'user_id' => $user->id,
        ]);

        // Assert: the profile was saved in the database for this user
        $this->assertDatabaseHas('business_profiles', [
            'business_name' => 'Sweet Crumbs',
            'user_id' => $user->id,
        ]);
    }

    // FR-2 and usability: a missing business name is refused with a plain-English message
    public function test_missing_business_name_returns_422_with_friendly_message(): void
    {
        // Arrange: a logged-in user
        $user = User::factory()->create();
        Sanctum::actingAs($user);

        // Act: send the same request as TC-02, with business_name left out on purpose
        $response = $this->postJson('/api/profiles', [
            'industry' => 'Bakery',
            'target_audience' => 'Local families',
            'brand_tone' => 'Friendly',
        ]);

        // Assert: 422, with the message from BusinessProfileRequest
        $response->assertStatus(422);
        $response->assertJsonValidationErrors([
            'business_name' => 'Please enter your business name.',
        ]);

        // Assert: nothing was saved
        $this->assertDatabaseCount('business_profiles', 0);
    }

    // FR-2: editing uses the same rules as creating, so a text budget is refused
    public function test_update_with_non_numeric_budget_returns_422(): void
    {
        // Arrange: a logged-in user who already has a profile
        $user = User::factory()->create();
        Sanctum::actingAs($user);

        $profile = $user->businessProfiles()->create([
            'business_name' => 'Sweet Crumbs',
            'industry' => 'Bakery',
            'target_audience' => 'Local families',
            'monthly_budget' => 300,
            'brand_tone' => 'Friendly',
        ]);

        // Act: send the same request as TC-04, with text instead of a number
        $response = $this->putJson('/api/profiles/' . $profile->id, [
            'business_name' => 'Sweet Crumbs',
            'industry' => 'Bakery',
            'target_audience' => 'Local families',
            'monthly_budget' => 'lots',
            'brand_tone' => 'Friendly',
        ]);

        // Assert: 422, with the message from BusinessProfileRequest
        $response->assertStatus(422);
        $response->assertJsonValidationErrors([
            'monthly_budget' => 'Your monthly budget must be a number, for example 500.',
        ]);

        // Assert: the saved profile did not change
        $this->assertDatabaseHas('business_profiles', [
            'id' => $profile->id,
            'monthly_budget' => 300,
        ]);
    }

    // Security: one user cannot edit another user's profile
    public function test_user_cannot_edit_someone_elses_profile(): void
    {
        // Arrange: the owner has a profile
        $owner = User::factory()->create();
        $profile = $owner->businessProfiles()->create([
            'business_name' => 'Sweet Crumbs',
            'industry' => 'Bakery',
            'target_audience' => 'Local families',
            'monthly_budget' => 300,
            'brand_tone' => 'Friendly',
        ]);

        // Arrange: a different user logs in
        $intruder = User::factory()->create();
        Sanctum::actingAs($intruder);

        // Act: the intruder tries to rename the owner's profile
        $response = $this->putJson('/api/profiles/' . $profile->id, [
            'business_name' => 'Hacked Bakery',
            'industry' => 'Bakery',
            'target_audience' => 'Local families',
            'monthly_budget' => 300,
            'brand_tone' => 'Friendly',
        ]);

        // Assert: 404, as if the profile does not exist for this user
        $response->assertStatus(404);

        // Assert: the owner's profile is unchanged
        $this->assertDatabaseHas('business_profiles', [
            'id' => $profile->id,
            'business_name' => 'Sweet Crumbs',
            'user_id' => $owner->id,
        ]);
        $this->assertDatabaseMissing('business_profiles', [
            'business_name' => 'Hacked Bakery',
        ]);
    }
}