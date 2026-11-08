<?php

namespace App\Http\Controllers;

use App\Models\User;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Password;

class PasswordResetController extends Controller
{
    // Step 1: the user types their email, and we send them a reset link
    public function forgot(Request $request): JsonResponse
    {
        $request->validate([
            'email' => 'required|email',
        ], [
            'email.required' => 'Please enter your email address.',
            'email.email' => 'Please enter a valid email, for example name@business.com.',
        ]);

        // Laravel makes a one-time token, saves it, and emails the link
        Password::sendResetLink($request->only('email'));

        // The same answer every time, so nobody can find out which emails are registered
        return response()->json([
            'message' => "If an account uses that email, we've sent a link to reset your password.",
        ]);
    }

    // Step 2: the user opens the link, chooses a new password, and we save it
    public function reset(Request $request): JsonResponse
    {
        $request->validate([
            'token' => 'required|string',
            'email' => 'required|email',
            'password' => 'required|string|min:8|confirmed',
        ], [
            'token.required' => 'This reset link is not complete. Please ask for a new one.',
            'email.required' => 'Please enter your email address.',
            'email.email' => 'Please enter a valid email, for example name@business.com.',
            'password.required' => 'Please choose a new password.',
            'password.min' => 'Please use at least 8 characters.',
            'password.confirmed' => "The two passwords don't match.",
        ]);

        $status = Password::reset(
            $request->only('email', 'password', 'password_confirmation', 'token'),
            function (User $user, string $password) {
                // The User model hashes the new password automatically
                $user->forceFill(['password' => $password])->save();

                // Log out every device that was using the old password
                $user->tokens()->delete();
            }
        );

        // Wrong token, used token, older than 60 minutes, or wrong email
        if ($status !== Password::PASSWORD_RESET) {
            return response()->json([
                'message' => 'This reset link is not valid or has expired.',
                'errors' => ['token' => ['This reset link is not valid or has expired. Please ask for a new one.']],
            ], 422);
        }

        return response()->json(['message' => 'Your password has been changed. You can log in now.']);
    }
}