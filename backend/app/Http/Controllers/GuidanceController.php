<?php

namespace App\Http\Controllers;

use App\Services\BudgetGuidance;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Validation\Rule;

class GuidanceController extends Controller
{
    // Budget split, ideas and free actions for a profile, or for "what if" values (FR-7)
    public function show(Request $request, BudgetGuidance $guidance): JsonResponse
    {
        $data = $request->validate([
            'profile_id' => 'nullable|integer',
            'industry' => 'required_without:profile_id|nullable|string|max:100',
            'budget' => 'nullable|numeric|min:0|max:99999999',
            // Only the currencies listed in config/marketing.php are accepted
            'currency' => ['nullable', 'string', Rule::in(array_keys(config('marketing.currencies')))],
        ], [
            'industry.required_without' => 'Please choose a business profile or an industry.',
            'budget.numeric' => 'The monthly budget must be a number, for example 300.',
            'budget.min' => 'The monthly budget cannot be less than 0.',
            'budget.max' => 'Please enter a monthly budget under 99,999,999.',
            'currency.in' => 'Please choose one of the listed currencies, for example PKR.',
        ]);

        // Searching inside the user's own profiles gives 404 for someone else's
        $profile = isset($data['profile_id'])
            ? $request->user()->businessProfiles()->findOrFail($data['profile_id'])
            : null;

        // Values sent in the request win, so the screen can try "what if" budgets
        $budget = $data['budget'] ?? $profile?->monthly_budget;
        $industry = $data['industry'] ?? $profile?->industry;
        $currency = $data['currency'] ?? $profile?->currency;

        return response()->json($guidance->forProfile($budget, $industry, $currency));
    }
}