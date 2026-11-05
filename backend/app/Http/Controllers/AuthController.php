<?php

namespace App\Http\Controllers;

use App\Models\User;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Hash;

class AuthController extends Controller
{
    public function register(Request $request): JsonResponse
    {
        $data = $request->validate([
            'name' => 'required|string|max:255',
            'email' => 'required|email|unique:users,email',
            'password' => 'required|string|min:8|confirmed',
        ], [
            'name.required' => 'Please enter your name.',
            'email.required' => 'Please enter your email address.',
            'email.email' => 'Please enter a valid email, for example name@business.com.',
            'email.unique' => 'An account with this email already exists. Try logging in.',
            'password.min' => 'Please use at least 8 characters.',
            'password.confirmed' => "The two passwords don't match.",
        ]);

        // The password is hashed automatically by the User model
        $user = User::create($data);

        // The token proves who the user is on later requests
        $token = $user->createToken('auth_token')->plainTextToken;

        return response()->json([
            'user' => $user,
            'token' => $token,
        ], 201);
    }

    public function login(Request $request): JsonResponse
    {
        $data = $request->validate([
            'email' => 'required|email',
            'password' => 'required|string',
        ]);

        // Find the user by email
        $user = User::where('email', $data['email'])->first();

        // Same message for both cases, so attackers can't tell which was wrong
        if (! $user || ! Hash::check($data['password'], $user->password)) {
            return response()->json(['message' => 'Invalid email or password'], 401);
        }

        $token = $user->createToken('auth_token')->plainTextToken;

        return response()->json([
            'user' => $user,
            'token' => $token,
        ]);
    }

    public function logout(Request $request): JsonResponse
    {
        // Delete only the token used for this request
        $request->user()->currentAccessToken()->delete();

        return response()->json(['message' => 'Logged out']);
    }

    public function updateName(Request $request): JsonResponse
    {
        // Trim spaces first, so "   " counts as empty
        $request->merge(['name' => trim((string) $request->input('name'))]);

        $data = $request->validate([
            'name' => 'required|string|max:255',
        ], [
            'name.required' => 'Please enter your name.',
            'name.max' => 'Please keep your name under 255 characters.',
        ]);

        // Only the logged-in user's own name can change
        $user = $request->user();
        $user->update(['name' => $data['name']]);

        return response()->json(['user' => $user]);
    }
}