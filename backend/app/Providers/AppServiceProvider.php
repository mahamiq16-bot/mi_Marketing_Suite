<?php

namespace App\Providers;

use App\Models\User;
use Illuminate\Auth\Notifications\ResetPassword;
use Illuminate\Cache\RateLimiting\Limit;
use Illuminate\Http\Request;
use Illuminate\Notifications\Messages\MailMessage;
use Illuminate\Support\Facades\RateLimiter;
use Illuminate\Support\ServiceProvider;

class AppServiceProvider extends ServiceProvider
{
    public function register(): void
    {
        //
    }

    public function boot(): void
    {
        // The reset email: our own words, and a link to the React page (not a Laravel page)
        ResetPassword::toMailUsing(function (User $user, string $token) {
            $link = config('app.frontend_url') . '/reset-password?token=' . $token . '&email=' . urlencode($user->email);
            $minutes = config('auth.passwords.' . config('auth.defaults.passwords') . '.expire');

            return (new MailMessage)
                ->subject('Reset your MI Studio password')
                ->greeting('Hello ' . $user->name . ',')
                ->line('We received a request to reset the password for your MI Studio account.')
                ->action('Choose a new password', $link)
                ->line("This link works for {$minutes} minutes and can be used once.")
                ->line('If you did not ask for this, you can ignore this email. Your password will stay the same.')
                ->salutation('The MI Studio team');
        });

        // Password reset: 5 a minute per connection, so nobody can flood someone's inbox
        RateLimiter::for('password', function (Request $request) {
            return Limit::perMinute(5)
                ->by($request->ip())
                ->response(fn (Request $request, array $headers) => response()->json(
                    ['message' => 'Too many attempts. Please wait a minute and try again.'], 429, $headers
                ));
        });

        // Login: 5 tries a minute per email and connection, to slow down password guessing
        RateLimiter::for('login', function (Request $request) {
            return Limit::perMinute(5)
                ->by(strtolower((string) $request->input('email')) . '|' . $request->ip())
                ->response(fn (Request $request, array $headers) => response()->json(
                    ['message' => 'Too many login attempts. Please wait a minute and try again.'], 429, $headers
                ));
        });

        // Register: 10 a minute per connection, to stop automated sign-ups
        RateLimiter::for('register', function (Request $request) {
            return Limit::perMinute(10)
                ->by($request->ip())
                ->response(fn (Request $request, array $headers) => response()->json(
                    ['message' => 'Too many sign-ups from this connection. Please try again later.'], 429, $headers
                ));
        });

        // Generate: protects the free AI quota, so one user cannot use it all up
        RateLimiter::for('generate', function (Request $request) {
            $userId = (string) $request->user()?->id;

            $tooMany = fn (Request $request, array $headers) => response()->json(
                ['message' => 'You have reached the generation limit for now. Please try again later.'], 429, $headers
            );

            return [
                Limit::perMinute(10)->by('minute:' . $userId)->response($tooMany),
                Limit::perDay(100)->by('day:' . $userId)->response($tooMany),
            ];
        });

        // Images: 5 a minute, 20 a day per user, to protect the free Cloudflare quota
        RateLimiter::for('images', function (Request $request) {
            $userId = (string) $request->user()?->id;

            $tooMany = fn (Request $request, array $headers) => response()->json(
                ['message' => 'You have reached the image limit for now. Please try again later.'], 429, $headers
            );

            return [
                Limit::perMinute(5)->by('img-minute:' . $userId)->response($tooMany),
                Limit::perDay(20)->by('img-day:' . $userId)->response($tooMany),
            ];
        });
    }
}