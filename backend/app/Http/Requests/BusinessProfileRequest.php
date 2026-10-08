<?php

namespace App\Http\Requests;

use Illuminate\Foundation\Http\FormRequest;

class BusinessProfileRequest extends FormRequest
{
    // The route already requires a login, and the controller checks that
    // the profile belongs to this user, so anyone logged in may continue.
    public function authorize(): bool
    {
        return true;
    }

    // One set of rules, used when creating and when editing a profile
    public function rules(): array
    {
        return [
            'business_name' => 'required|string|max:255',
            'industry' => 'required|string|max:100',
            'target_audience' => 'required|string|max:255',
            'monthly_budget' => 'nullable|numeric|min:0',
            'brand_tone' => 'required|string|max:100',
            'description' => 'nullable|string|max:1000',
        ];
    }

    // Plain-English messages for small business owners, not developers
    public function messages(): array
    {
        return [
            'business_name.required' => 'Please enter your business name.',
            'business_name.max' => 'Your business name is too long. Please keep it under 255 characters.',
            'industry.required' => 'Please tell us what industry your business is in.',
            'industry.max' => 'Your industry is too long. Please keep it under 100 characters.',
            'target_audience.required' => 'Please describe who your customers are.',
            'target_audience.max' => 'Your customer description is too long. Please keep it under 255 characters.',
            'monthly_budget.numeric' => 'Your monthly budget must be a number, for example 500.',
            'monthly_budget.min' => 'Your monthly budget cannot be less than 0.',
            'brand_tone.required' => 'Please choose how your brand should sound, for example friendly or professional.',
            'brand_tone.max' => 'Your brand tone is too long. Please keep it under 100 characters.',
            'description.max' => 'Please keep your description under 1,000 characters.',
        ];
    }
}