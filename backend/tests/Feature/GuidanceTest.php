<?php

namespace Tests\Feature;

use App\Models\User;
use App\Services\BudgetGuidance;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Laravel\Sanctum\Sanctum;
use Tests\TestCase;

class GuidanceTest extends TestCase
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

    // The original tests were written with dollar amounts, so profiles are USD unless a test says otherwise
    private function makeProfile(User $owner, string $industry, ?float $budget, string $currency = 'USD'): int
    {
        return $owner->businessProfiles()->create([
            'business_name' => 'Test Business',
            'industry' => $industry,
            'target_audience' => 'Local families',
            'monthly_budget' => $budget,
            'currency' => $currency,
            'brand_tone' => 'Friendly',
        ])->id;
    }

    // Finds one channel's row in the split, so tests read clearly
    private function channel(array $split, string $name): array
    {
        return collect($split)->firstWhere('channel', $name);
    }

    // FR-7: a bakery with 300 USD gets the growing band, shifted towards social
    public function test_bakery_profile_gets_growing_split_shifted_to_social(): void
    {
        $id = $this->makeProfile($this->user, 'Bakery', 300);

        $response = $this->getJson('/api/guidance?profile_id=' . $id);

        $response->assertStatus(200);
        $response->assertJsonPath('band', 'growing');
        $response->assertJsonPath('industry_group', 'food');
        $response->assertJsonPath('currency', 'USD');

        $split = $response->json('split');
        $this->assertSame(50, $this->channel($split, 'social_ads')['percent']);
        $this->assertEquals(150, $this->channel($split, 'social_ads')['amount']);
        $this->assertSame(20, $this->channel($split, 'search_ads')['percent']);
    }

    // FR-7: a service business is shifted the other way, towards search
    public function test_service_business_is_shifted_to_search(): void
    {
        $response = $this->getJson('/api/guidance?industry=Plumbing&budget=500&currency=USD');

        $response->assertStatus(200);
        $response->assertJsonPath('industry_group', 'services');

        $split = $response->json('split');
        $this->assertSame(40, $this->channel($split, 'search_ads')['percent']);
        $this->assertSame(30, $this->channel($split, 'social_ads')['percent']);
    }

    // FR-7: no budget means free actions only, with no money split
    public function test_no_budget_gives_free_actions_only(): void
    {
        $id = $this->makeProfile($this->user, 'Bakery', null);

        $response = $this->getJson('/api/guidance?profile_id=' . $id);

        $response->assertStatus(200);
        $response->assertJsonPath('band', 'free');
        $response->assertJsonCount(0, 'split');
        $response->assertJsonCount(3, 'free_actions');
    }

    // FR-7: an unknown industry falls back to general, with no shift
    public function test_unknown_industry_uses_general_rules(): void
    {
        $response = $this->getJson('/api/guidance?industry=Car wash&budget=1500&currency=USD');

        $response->assertJsonPath('industry_group', 'general');
        $response->assertJsonPath('band', 'established');
        $this->assertSame(35, $this->channel($response->json('split'), 'social_ads')['percent']);
    }

    // FR-7: rupee budgets use rupee limits, so PKR 15,000 is a small (starter) budget
    public function test_pkr_budgets_use_rupee_limits(): void
    {
        // No currency sent and no profile, so the default (PKR) is used
        $this->getJson('/api/guidance?industry=Bakery&budget=15000')
            ->assertJsonPath('currency', 'PKR')
            ->assertJsonPath('band', 'starter');

        $this->getJson('/api/guidance?industry=Bakery&budget=100000')->assertJsonPath('band', 'growing');
        $this->getJson('/api/guidance?industry=Bakery&budget=300000')->assertJsonPath('band', 'established');
    }

    // FR-7: the profile's currency is used, and a "what if" currency can override it
    public function test_profile_currency_is_used_and_can_be_overridden(): void
    {
        $id = $this->makeProfile($this->user, 'Bakery', 300, 'PKR');

        // 300 rupees is a starter budget
        $this->getJson('/api/guidance?profile_id=' . $id)
            ->assertJsonPath('currency', 'PKR')
            ->assertJsonPath('band', 'starter');

        // The same 300 in dollars is a growing budget
        $this->getJson('/api/guidance?profile_id=' . $id . '&currency=USD')
            ->assertJsonPath('currency', 'USD')
            ->assertJsonPath('band', 'growing');
    }

    // FR-7: handmade and craft businesses are treated as retail, not general
    public function test_handmade_business_is_retail(): void
    {
        $this->assertSame('retail', (new BudgetGuidance)->industryGroup('Handmade and crafts'));
    }

    // Reliability: every band, industry and currency combination adds up to exactly 100%
    public function test_every_split_adds_up_to_100_percent(): void
    {
        $guidance = new BudgetGuidance;
        $budgets = ['USD' => [50, 300, 2000], 'PKR' => [5000, 100000, 500000]];

        foreach (['Bakery', 'Hair salon', 'Gym', 'Gift shop', 'Accountant', 'Car wash'] as $industry) {
            foreach ($budgets as $currency => $amounts) {
                foreach ($amounts as $budget) {
                    $total = collect($guidance->forProfile($budget, $industry, $currency)['split'])->sum('percent');
                    $this->assertSame(100, $total, "{$industry} with {$budget} {$currency} adds up to {$total}");
                }
            }
        }
    }

    // Security: another user's profile returns 404
    public function test_cannot_get_guidance_for_someone_elses_profile(): void
    {
        $other = User::factory()->create();
        $id = $this->makeProfile($other, 'Bakery', 300);

        $this->getJson('/api/guidance?profile_id=' . $id)->assertStatus(404);
    }

    // Usability: missing or wrong input gets a plain-English 422
    public function test_bad_input_returns_friendly_422(): void
    {
        $this->getJson('/api/guidance')
            ->assertStatus(422)
            ->assertJsonValidationErrors(['industry' => 'Please choose a business profile or an industry.']);

        $this->getJson('/api/guidance?industry=Bakery&budget=-5')
            ->assertStatus(422)
            ->assertJsonValidationErrors(['budget' => 'The monthly budget cannot be less than 0.']);

        $this->getJson('/api/guidance?industry=Bakery&budget=500&currency=XYZ')
            ->assertStatus(422)
            ->assertJsonValidationErrors(['currency' => 'Please choose one of the listed currencies, for example PKR.']);
    }
}