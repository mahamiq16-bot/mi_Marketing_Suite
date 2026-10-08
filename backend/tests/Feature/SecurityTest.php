<?php

namespace Tests\Feature;

use App\Models\User;
use Database\Seeders\ContentTypeSeeder;
use Database\Seeders\PromptSchemaTemplateSeeder;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Laravel\Sanctum\Sanctum;
use Tests\TestCase;

class SecurityTest extends TestCase
{
    // Rebuild the test database before each test, so every test starts empty
    use RefreshDatabase;

    // Brute force: the 6th login attempt in a minute is refused
    public function test_login_is_rate_limited_after_five_attempts(): void
    {
        User::factory()->create(['email' => 'owner@example.com', 'password' => 'password123']);

        for ($i = 1; $i <= 5; $i++) {
            $this->postJson('/api/login', ['email' => 'owner@example.com', 'password' => 'wrong'])
                ->assertStatus(401);
        }

        $this->postJson('/api/login', ['email' => 'owner@example.com', 'password' => 'wrong'])
            ->assertStatus(429)
            ->assertJson(['message' => 'Too many login attempts. Please wait a minute and try again.']);
    }

    // Cost protection: the 11th generation in a minute is refused
    public function test_generate_is_rate_limited(): void
    {
        $this->seed([ContentTypeSeeder::class, PromptSchemaTemplateSeeder::class]);

        $user = User::factory()->create();
        Sanctum::actingAs($user);

        $profileId = $user->businessProfiles()->create([
            'business_name' => 'Sweet Crumbs',
            'industry' => 'Bakery',
            'target_audience' => 'Local families',
            'brand_tone' => 'Friendly',
        ])->id;

        $body = ['business_profile_id' => $profileId, 'content_type' => 'facebook_ad'];

        // Arrange: use up the 10 allowed this minute (mock mode, so no quota is used)
        for ($i = 1; $i <= 10; $i++) {
            $this->postJson('/api/generate', $body)->assertSuccessful();
        }

        $this->postJson('/api/generate', $body)
            ->assertStatus(429)
            ->assertJson(['message' => 'You have reached the generation limit for now. Please try again later.']);
    }

    // Stolen tokens: a token stops working after 7 days
    public function test_token_expires_after_seven_days(): void
    {
        $user = User::factory()->create();
        $token = $user->createToken('auth_token')->plainTextToken;

        $this->withToken($token)->getJson('/api/profiles')->assertStatus(200);

        // Move the clock forward 8 days, and make Laravel check the token again
        $this->travel(8)->days();
        $this->app['auth']->forgetGuards();

        $this->withToken($token)->getJson('/api/profiles')->assertStatus(401);
    }

    // Cost and abuse: a huge description is refused before it reaches the AI
    public function test_very_long_description_is_refused(): void
    {
        Sanctum::actingAs(User::factory()->create());

        $this->postJson('/api/profiles', [
            'business_name' => 'Sweet Crumbs',
            'industry' => 'Bakery',
            'target_audience' => 'Local families',
            'brand_tone' => 'Friendly',
            'description' => str_repeat('a', 1001),
        ])
            ->assertStatus(422)
            ->assertJsonValidationErrors(['description' => 'Please keep your description under 1,000 characters.']);
    }

    // Privacy: the password, even hashed, never appears in a response
    public function test_password_is_never_returned(): void
    {
        $response = $this->postJson('/api/register', [
            'name' => 'Test Owner',
            'email' => 'owner@example.com',
            'password' => 'password123',
            'password_confirmation' => 'password123',
        ]);

        $response->assertStatus(201);
        $response->assertJsonMissingPath('user.password');
    }
}