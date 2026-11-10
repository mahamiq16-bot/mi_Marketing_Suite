<?php

namespace Tests\Feature;

use App\Models\ContentType;
use App\Models\User;
use App\Services\OpenAIService;
use Database\Seeders\ContentTypeSeeder;
use Database\Seeders\PromptSchemaTemplateSeeder;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class IndustryToneTest extends TestCase
{
    // Rebuild the test database before each test, so every test starts empty
    use RefreshDatabase;

    protected function setUp(): void
    {
        parent::setUp();

        // buildPrompt needs the content types and their prompt templates
        $this->seed([ContentTypeSeeder::class, PromptSchemaTemplateSeeder::class]);
    }

    // The finished prompt for a profile in this industry
    private function promptFor(string $industry): string
    {
        $profile = User::factory()->create()->businessProfiles()->create([
            'business_name' => 'Test Shop',
            'industry' => $industry,
            'target_audience' => 'Local families',
            'brand_tone' => 'Friendly',
        ]);

        $type = ContentType::where('slug', 'social_caption')->firstOrFail();

        return (new OpenAIService)->buildPrompt($profile, $type)['prompt'];
    }

    // The café option in the setup wizard has an "é", and must still get its own tone
    public function test_cafe_profile_gets_the_cafe_tone(): void
    {
        $tones = config('industry_tones');

        $this->assertStringContainsString($tones['café and restaurant'], $this->promptFor('Café and restaurant'));
    }

    // An industry with no tone of its own falls back to the default
    public function test_unknown_industry_gets_the_default_tone(): void
    {
        $tones = config('industry_tones');

        $this->assertStringContainsString($tones['default'], $this->promptFor('Dog grooming'));
    }
}