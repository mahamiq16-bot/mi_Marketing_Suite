<?php

namespace App\Http\Controllers;

use App\Models\BusinessProfile;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class ProfileController extends Controller
{
    // List only the logged-in user's profiles
    public function index(Request $request): JsonResponse
    {
        $profiles = $request->user()->businessProfiles;

        return response()->json($profiles);
    }

    // Create a profile for the logged-in user
    public function store(Request $request): JsonResponse
    {
        $data = $request->validate([
            'business_name' => 'required|string|max:255',
            'industry' => 'required|string|max:100',
            'target_audience' => 'required|string|max:255',
            'monthly_budget' => 'nullable|numeric|min:0',
            'brand_tone' => 'required|string|max:100',
            'description' => 'nullable|string',
        ]);

        // user_id comes from the token, not from the request body
        $profile = $request->user()->businessProfiles()->create($data);

        return response()->json($profile, 201);
    }

    // Edit one profile, only if it belongs to the logged-in user
    public function update(Request $request, $id): JsonResponse
    {
        // Searching inside the user's own profiles gives 404 for someone else's
        $profile = $request->user()->businessProfiles()->findOrFail($id);

        $data = $request->validate([
            'business_name' => 'required|string|max:255',
            'industry' => 'required|string|max:100',
            'target_audience' => 'required|string|max:255',
            'monthly_budget' => 'nullable|numeric|min:0',
            'brand_tone' => 'required|string|max:100',
            'description' => 'nullable|string',
        ]);

        $profile->update($data);

        return response()->json($profile);
    }
}
