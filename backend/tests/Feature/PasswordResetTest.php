<?php

namespace Tests\Feature;

use App\Models\User;
use Illuminate\Auth\Notifications\ResetPassword;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Facades\Hash;
use Illuminate\Support\Facades\Notification;
use Tests\TestCase;

class PasswordResetTest extends TestCase
{
    // Rebuild the test database before each test, so every test starts empty
    use RefreshDatabase;

    private const SENT = "If an account uses that email, we've sent a link to reset your password.";

    protected function setUp(): void
    {
        parent::setUp();

        // Catch emails in memory instead of sending them
        Notification::fake();
    }

    // A registered email gets a reset link that opens the React page
    public function test_registered_email_gets_a_reset_link(): void
    {
        $user = User::factory()->create(['email' => 'owner@test.com']);

        $response = $this->postJson('/api/forgot-password', ['email' => 'owner@test.com']);

        $response->assertStatus(200);
        $response->assertJson(['message' => self::SENT]);

        // Assert: the email was sent, and its link points to the frontend reset page
        Notification::assertSentTo($user, ResetPassword::class, function (ResetPassword $notification) use ($user) {
            $url = $notification->toMail($user)->actionUrl;

            return str_contains($url, '/reset-password?token=') && str_contains($url, 'email=owner%40test.com');
        });
    }

    // Security: an unknown email gets exactly the same answer, and no email is sent
    public function test_unknown_email_gets_the_same_answer(): void
    {
        $response = $this->postJson('/api/forgot-password', ['email' => 'nobody@test.com']);

        $response->assertStatus(200);
        $response->assertJson(['message' => self::SENT]);
        Notification::assertNothingSent();
    }

    // The link works: the password changes and every old login token is removed
    public function test_valid_link_changes_the_password_and_logs_out_everywhere(): void
    {
        $user = User::factory()->create(['email' => 'owner@test.com']);
        $user->createToken('old_device');

        // Ask for a link and catch the token from the email
        $this->postJson('/api/forgot-password', ['email' => 'owner@test.com']);
        $token = null;
        Notification::assertSentTo($user, ResetPassword::class, function (ResetPassword $notification) use (&$token) {
            $token = $notification->token;

            return true;
        });

        $response = $this->postJson('/api/reset-password', [
            'token' => $token,
            'email' => 'owner@test.com',
            'password' => 'NewPassword123',
            'password_confirmation' => 'NewPassword123',
        ]);

        $response->assertStatus(200);
        $this->assertTrue(Hash::check('NewPassword123', $user->fresh()->password));
        $this->assertSame(0, $user->tokens()->count());

        // Assert: the new password works on the login page
        $this->postJson('/api/login', ['email' => 'owner@test.com', 'password' => 'NewPassword123'])
            ->assertStatus(200);
    }

    // A made-up or old token is refused with a friendly message
    public function test_wrong_token_is_refused(): void
    {
        User::factory()->create(['email' => 'owner@test.com']);

        $response = $this->postJson('/api/reset-password', [
            'token' => 'made-up-token',
            'email' => 'owner@test.com',
            'password' => 'NewPassword123',
            'password_confirmation' => 'NewPassword123',
        ]);

        $response->assertStatus(422);
        $response->assertJsonPath('errors.token.0', 'This reset link is not valid or has expired. Please ask for a new one.');
    }

    // Validation: short or mismatched passwords get the same friendly words as registering
    public function test_weak_new_password_is_refused(): void
    {
        $response = $this->postJson('/api/reset-password', [
            'token' => 'any',
            'email' => 'owner@test.com',
            'password' => 'abc',
            'password_confirmation' => 'xyz',
        ]);

        $response->assertStatus(422);
        $response->assertJsonPath('errors.password.0', 'Please use at least 8 characters.');
    }
}