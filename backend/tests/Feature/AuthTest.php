<?php

namespace Tests\Feature;

use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Facades\Hash;
use Tests\TestCase;

class AuthTest extends TestCase
{
    // Rebuild the test database before each test, so every test starts empty
    use RefreshDatabase;

    // FR-1: a new user can register, gets a token, and the password is hashed
    public function test_user_can_register_and_password_is_hashed(): void
    {
        // Act: send the same request as TC-01 in Thunder Client
        $response = $this->postJson('/api/register', [
            'name' => 'Test Owner',
            'email' => 'owner@example.com',
            'password' => 'password123',
            'password_confirmation' => 'password123',
        ]);

        // Assert: the right status, and a token in the reply
        $response->assertStatus(201);
        $response->assertJsonStructure(['user', 'token']);

        // Assert: the user was saved in the database
        $this->assertDatabaseHas('users', ['email' => 'owner@example.com']);

        // Assert: the password is stored as a hash, never as plain text
        $user = User::where('email', 'owner@example.com')->first();
        $this->assertNotEquals('password123', $user->password);
        $this->assertTrue(Hash::check('password123', $user->password));
    }

    // FR-1: logging in with the wrong password is refused
    public function test_login_with_wrong_password_returns_401(): void
    {
        // Arrange: a user who already has an account
        User::factory()->create([
            'email' => 'owner@example.com',
            'password' => 'password123',
        ]);

        // Act: try to log in with the wrong password
        $response = $this->postJson('/api/login', [
            'email' => 'owner@example.com',
            'password' => 'wrongpassword',
        ]);

        // Assert: refused, with the same message the controller sends
        $response->assertStatus(401);
        $response->assertJson(['message' => 'Invalid email or password']);

        // Assert: no token was given out
        $response->assertJsonMissing(['token']);
    }

    // Security: profile routes cannot be used without logging in
    public function test_profiles_route_without_token_returns_401(): void
    {
        // Act: ask for profiles without sending any token
        $response = $this->getJson('/api/profiles');

        // Assert: the auth:sanctum gatekeeper refuses the request
        $response->assertStatus(401);
        $response->assertJson(['message' => 'Unauthenticated.']);
    }

    // FR-1: logging out deletes the token, so it can't be used again
    public function test_logout_deletes_the_token(): void
    {
        // Arrange: a logged-in user with one token
        $user = User::factory()->create();
        $token = $user->createToken('auth_token')->plainTextToken;

        // Check the starting point: exactly one token exists
        $this->assertDatabaseCount('personal_access_tokens', 1);

        // Act: log out, sending the token like Thunder Client's Bearer tab
        $response = $this->withHeader('Authorization', 'Bearer ' . $token)
            ->postJson('/api/logout');

        // Assert: logout succeeded, with the controller's message
        $response->assertStatus(200);
        $response->assertJson(['message' => 'Logged out']);

        // Assert: the token was deleted from the database
        $this->assertDatabaseCount('personal_access_tokens', 0);
    }
}