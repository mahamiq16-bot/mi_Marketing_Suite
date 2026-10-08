<?php

namespace App\Http\Controllers;

use App\Http\Requests\BusinessProfileRequest;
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

    // Create a profile for the logged-in user.
    // BusinessProfileRequest has already checked the data before this runs.
    public function store(BusinessProfileRequest $request): JsonResponse
    {
        // user_id comes from the token, not from the request body
        $profile = $request->user()->businessProfiles()->create($request->validated());

        return response()->json($profile, 201);
    }

    // Edit one profile, only if it belongs to the logged-in user
       public function update(BusinessProfileRequest $request, int $id): JsonResponse
    {
        // Searching inside the user's own profiles gives 404 for someone else's
        $profile = $request->user()->businessProfiles()->findOrFail($id);

        $profile->update($request->validated());

        return response()->json($profile);
    }
}