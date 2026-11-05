<?php

namespace Tests\Feature;

use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Laravel\Sanctum\Sanctum;
use Tests\TestCase;

class AccountNameTest extends TestCase
{
    // Rebuild the test database before each test, so every test starts empty
    use RefreshDatabase;

    public function test_logged_in_user_can_change_their_name(): void
    {
        $user = User::factory()->create(['name' => 'Old Name']);
        Sanctum::actingAs($user);

        $response = $this->putJson('/api/user', ['name' => '  Maham Iqbal  ']);

        // Spaces around the name are trimmed before saving
        $response->assertOk()
            ->assertJsonPath('user.name', 'Maham Iqbal');

        $this->assertDatabaseHas('users', [
            'id' => $user->id,
            'name' => 'Maham Iqbal',
        ]);
    }

    public function test_empty_name_is_rejected(): void
    {
        $user = User::factory()->create(['name' => 'Old Name']);
        Sanctum::actingAs($user);

        // Only spaces should count as empty
        $response = $this->putJson('/api/user', ['name' => '   ']);

        $response->assertStatus(422)
            ->assertJsonPath('errors.name.0', 'Please enter your name.');

        // The old name is still there
        $this->assertDatabaseHas('users', [
            'id' => $user->id,
            'name' => 'Old Name',
        ]);
    }

    public function test_guest_cannot_change_a_name(): void
    {
        $user = User::factory()->create(['name' => 'Old Name']);

        // No Sanctum::actingAs, so this request is not logged in
        $response = $this->putJson('/api/user', ['name' => 'Hacker']);

        $response->assertStatus(401);

        $this->assertDatabaseHas('users', [
            'id' => $user->id,
            'name' => 'Old Name',
        ]);
    }
}
