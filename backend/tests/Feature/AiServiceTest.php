<?php

namespace Tests\Feature;

use App\Models\User;
use App\Services\OpenAIService;
use Database\Seeders\ContentTypeSeeder;
use Database\Seeders\PromptSchemaTemplateSeeder;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Http\Client\Request;
use Illuminate\Support\Facades\Http;
use Illuminate\Support\Facades\Log;
use Laravel\Sanctum\Sanctum;
use Tests\TestCase;

class AiServiceTest extends TestCase
{
    // Rebuild the test database before each test, so every test starts empty
    use RefreshDatabase;

    // A valid Facebook ad, and the keys it must contain
    private const AD = '{"headline":"Fresh bread daily","primary_text":"Baked every morning.","call_to_action":"Order Now"}';
    private const KEYS = ['headline', 'primary_text', 'call_to_action'];

    private OpenAIService $ai;

    protected function setUp(): void
    {
        parent::setUp();

        // Any request not faked in a test fails it, so no real AI call can ever happen
        Http::preventStrayRequests();

        // Catch log messages in memory, so tests can check what was logged
        Log::spy();

        // Live mode with made-up keys; the real keys in .env are never used
        config([
            'ai.mode' => 'live',
            'ai.groq_key' => 'test-groq-key',
            'ai.groq_model' => 'groq-test-model',
            'ai.groq_base_url' => 'https://api.groq.com/openai/v1',
            'ai.openrouter_key' => 'test-openrouter-key',
            'ai.openrouter_model' => 'openrouter-test-model',
            'ai.openrouter_base_url' => 'https://openrouter.ai/api/v1',
        ]);

        $this->ai = new OpenAIService;
    }

    // A fake reply in the same shape Groq and OpenRouter really send
    private function reply(string $content, int $status = 200)
    {
        return Http::response(['choices' => [['message' => ['content' => $content]]]], $status);
    }

    // FR-3: the main provider answers, and receives the right key, model, prompt and limit
    public function test_groq_answers_first_with_correct_request(): void
    {
        Http::fake(['api.groq.com/*' => $this->reply(self::AD)]);

        $text = $this->ai->generate('test prompt', 500, self::KEYS);

        $this->assertSame('groq', $this->ai->lastProvider());
        $this->assertEquals(json_decode(self::AD, true), json_decode($text, true));

        Http::assertSentCount(1);
        Http::assertSent(fn (Request $request) =>
            $request->url() === 'https://api.groq.com/openai/v1/chat/completions'
            && $request->hasHeader('Authorization', 'Bearer test-groq-key')
            && $request['model'] === 'groq-test-model'
            && $request['max_tokens'] === 500
            && $request['messages'][0]['content'] === 'test prompt'
        );
    }

    // Fallback: a Groq server error hands over to OpenRouter, and the failure is logged
    public function test_groq_server_error_falls_back_to_openrouter(): void
    {
        Http::fake([
            'api.groq.com/*' => $this->reply('', 500),
            'openrouter.ai/*' => $this->reply(self::AD),
        ]);

        $this->ai->generate('test prompt', 500, self::KEYS);

        $this->assertSame('openrouter', $this->ai->lastProvider());
        Http::assertSentCount(2);
        Log::shouldHaveReceived('warning')->once();
    }

    // Fallback: chatty text instead of JSON is rejected
    public function test_reply_that_is_not_json_falls_back(): void
    {
        Http::fake([
            'api.groq.com/*' => $this->reply('Sure! Here is a lovely ad for your bakery.'),
            'openrouter.ai/*' => $this->reply(self::AD),
        ]);

        $this->ai->generate('test prompt', 500, self::KEYS);

        $this->assertSame('openrouter', $this->ai->lastProvider());
    }

    // Fallback: JSON missing a required key is rejected
    public function test_reply_missing_a_required_key_falls_back(): void
    {
        Http::fake([
            'api.groq.com/*' => $this->reply('{"headline":"Only a headline"}'),
            'openrouter.ai/*' => $this->reply(self::AD),
        ]);

        $this->ai->generate('test prompt', 500, self::KEYS);

        $this->assertSame('openrouter', $this->ai->lastProvider());
    }

    // Fallback: a blank reply (the Day 15 email_subject problem) is rejected
    public function test_empty_reply_falls_back(): void
    {
        Http::fake([
            'api.groq.com/*' => $this->reply(''),
            'openrouter.ai/*' => $this->reply(self::AD),
        ]);

        $this->ai->generate('test prompt', 500, self::KEYS);

        $this->assertSame('openrouter', $this->ai->lastProvider());
    }

    // Tidy-up: JSON wrapped in ```json marks is accepted, with the marks removed
    public function test_json_inside_code_fences_is_accepted(): void
    {
        Http::fake(['api.groq.com/*' => $this->reply("```json\n" . self::AD . "\n```")]);

        $text = $this->ai->generate('test prompt', 500, self::KEYS);

        $this->assertSame('groq', $this->ai->lastProvider());
        $this->assertStringNotContainsString('```', $text);
        $this->assertEquals(json_decode(self::AD, true), json_decode($text, true));
    }

    // Config: a provider with no key is skipped without sending a request
    public function test_provider_without_key_is_skipped(): void
    {
        config(['ai.groq_key' => null]);
        Http::fake(['openrouter.ai/*' => $this->reply(self::AD)]);

        $this->ai->generate('test prompt', 500, self::KEYS);

        $this->assertSame('openrouter', $this->ai->lastProvider());
        Http::assertSentCount(1);
    }

    // Total failure: one clear exception that lists both reasons
    public function test_all_providers_failing_throws_one_clear_error(): void
    {
        Http::fake([
            'api.groq.com/*' => $this->reply('', 500),
            'openrouter.ai/*' => $this->reply('', 500),
        ]);

        $this->expectException(\Exception::class);
        $this->expectExceptionMessage('All AI providers failed');

        $this->ai->generate('test prompt', 500, self::KEYS);
    }

    // Cost: mock mode never sends a single web request
    public function test_mock_mode_sends_no_requests(): void
    {
        config(['ai.mode' => 'mock']);
        Http::fake();

        $text = $this->ai->generate('test prompt', 500, self::KEYS);

        $this->assertStringContainsString('[MOCK OUTPUT]', $text);
        $this->assertSame('mock', $this->ai->lastProvider());
        Http::assertNothingSent();
    }

    // End to end: when every provider fails, the user gets a friendly 503 and nothing is saved
    public function test_generate_endpoint_returns_friendly_503_when_ai_is_down(): void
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

        Http::fake([
            'api.groq.com/*' => $this->reply('', 503),
            'openrouter.ai/*' => $this->reply('', 503),
        ]);

        $response = $this->postJson('/api/generate', [
            'business_profile_id' => $profileId,
            'content_type' => 'facebook_ad',
        ]);

        // Assert: plain message, no technical details, nothing saved or cached
        $response->assertStatus(503);
        $response->assertExactJson(['message' => 'The AI service is busy right now. Please try again in a minute.']);
        $this->assertDatabaseCount('generated_contents', 0);
        $this->assertDatabaseCount('content_cache', 0);
    }
}