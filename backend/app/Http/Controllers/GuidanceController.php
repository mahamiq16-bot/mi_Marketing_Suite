<?php

namespace App\Http\Controllers;

use App\Services\BudgetGuidance;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class GuidanceController extends Controller
{
    // Budget split, ideas and free actions for a profile, or for "what if" values (FR-7)
    public function show(Request $request, BudgetGuidance $guidance): JsonResponse
    {
        $data = $request->validate([
            'profile_id' => 'nullable|integer',
            'industry' => 'required_without:profile_id|nullable|string|max:100',
            'budget' => 'nullable|numeric|min:0|max:1000000',
        ], [
            'industry.required_without' => 'Please choose a business profile or an industry.',
            'budget.numeric' => 'The monthly budget must be a number, for example 300.',
            'budget.min' => 'The monthly budget cannot be less than 0.',
            'budget.max' => 'Please enter a monthly budget under 1,000,000.',
        ]);

        // Searching inside the user's own profiles gives 404 for someone else's
        $profile = isset($data['profile_id'])
            ? $request->user()->businessProfiles()->findOrFail($data['profile_id'])
            : null;

        // Values sent in the request win, so the screen can try "what if" budgets
        $budget = $data['budget'] ?? $profile?->monthly_budget;
        $industry = $data['industry'] ?? $profile?->industry;

        return response()->json($guidance->forProfile($budget, $industry));
    }
}