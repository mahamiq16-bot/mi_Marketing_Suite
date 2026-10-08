<?php

namespace App\Providers;

use Illuminate\Cache\RateLimiting\Limit;
use Illuminate\Http\Request;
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
    }
}