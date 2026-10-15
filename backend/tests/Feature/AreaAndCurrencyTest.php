<?php

namespace Tests\Feature;

use App\Models\ContentType;
use App\Models\User;
use App\Services\OpenAIService;
use Database\Seeders\ContentTypeSeeder;
use Database\Seeders\PromptSchemaTemplateSeeder;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Laravel\Sanctum\Sanctum;
use Tests\TestCase;

class AreaAndCurrencyTest extends TestCase
{
    // Rebuild the test database before each test, so every test starts empty
    use RefreshDatabase;

    private User $user;

    protected function setUp(): void
    {
        parent::setUp();

        $this->user = User::factory()->create();
        Sanctum::actingAs($this->user);
    }

    // The fields every profile needs, so each test only adds what it is checking
    private function profileData(array $extra = []): array
    {
        return array_merge([
            'business_name' => 'Saffron Crafts',
            'industry' => 'Handmade and crafts',
            'target_audience' => 'Craft lovers',
            'monthly_budget' => 15000,
            'brand_tone' => 'Friendly',
        ], $extra);
    }

    // FR-2: the target area and currency are saved, and "usd" is tidied to "USD"
    public function test_profile_saves_target_area_and_currency(): void
    {
        $response = $this->postJson('/api/profiles', $this->profileData([
            'target_area' => 'Lahore and Islamabad',
            'currency' => 'usd',
        ]));

        $response->assertStatus(201);
        $this->assertDatabaseHas('business_profiles', [
            'user_id' => $this->user->id,
            'target_area' => 'Lahore and Islamabad',
            'currency' => 'USD',
        ]);
    }

    // FR-2: a profile with no currency is saved in rupees
    public function test_profile_without_currency_defaults_to_pkr(): void
    {
        $this->postJson('/api/profiles', $this->profileData())->assertStatus(201);

        $this->assertDatabaseHas('business_profiles', [
            'user_id' => $this->user->id,
            'currency' => 'PKR',
            'target_area' => null,
        ]);
    }

    // FR-2: editing with an empty currency keeps the profile in rupees, not empty
    public function test_empty_currency_on_edit_becomes_pkr(): void
    {
        $profile = $this->user->businessProfiles()->create($this->profileData(['currency' => 'USD']));

        $this->putJson('/api/profiles/' . $profile->id, $this->profileData(['currency' => '']))
            ->assertStatus(200);

        $this->assertDatabaseHas('business_profiles', ['id' => $profile->id, 'currency' => 'PKR']);
    }

    // Usability: a currency we don't support gets a plain-English 422
    public function test_unknown_currency_is_refused_with_friendly_message(): void
    {
        $this->postJson('/api/profiles', $this->profileData(['currency' => 'XYZ']))
            ->assertStatus(422)
            ->assertJsonValidationErrors(['currency' => 'Please choose one of the listed currencies, for example PKR.']);

        $this->assertDatabaseCount('business_profiles', 0);
    }

    // FR-4: the prompt tells the AI where the customers are
    public function test_prompt_mentions_the_target_area(): void
    {
        $this->seed([ContentTypeSeeder::class, PromptSchemaTemplateSeeder::class]);

        $profile = $this->user->businessProfiles()->create($this->profileData(['target_area' => 'Lahore']));
        $type = ContentType::where('slug', 'facebook_ad')->firstOrFail();

        $prompt = (new OpenAIService)->buildPrompt($profile, $type)['prompt'];

        $this->assertStringContainsString('Craft lovers, based in Lahore', $prompt);
    }

    // FR-4: with no area, the audience line stays exactly as before
    public function test_prompt_without_area_keeps_the_audience_unchanged(): void
    {
        $this->seed([ContentTypeSeeder::class, PromptSchemaTemplateSeeder::class]);

        $profile = $this->user->businessProfiles()->create($this->profileData());
        $type = ContentType::where('slug', 'facebook_ad')->firstOrFail();

        $prompt = (new OpenAIService)->buildPrompt($profile, $type)['prompt'];

        $this->assertStringContainsString("Target audience: Craft lovers\n", $prompt);
        $this->assertStringNotContainsString('based in', $prompt);
    }
}