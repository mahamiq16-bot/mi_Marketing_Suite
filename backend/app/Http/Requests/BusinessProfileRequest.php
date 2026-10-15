<?php

namespace App\Http\Requests;

use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

class BusinessProfileRequest extends FormRequest
{
    // The route already requires a login, and the controller checks that
    // the profile belongs to this user, so anyone logged in may continue.
    public function authorize(): bool
    {
        return true;
    }

    // Tidy the currency before checking it: "pkr" becomes "PKR", and empty becomes the default (PKR),
    // so a saved profile always has a currency
    protected function prepareForValidation(): void
    {
        if ($this->has('currency')) {
            $code = strtoupper(trim((string) $this->input('currency')));
            $this->merge(['currency' => $code === '' ? config('marketing.default_currency') : $code]);
        }
    }

    // One set of rules, used when creating and when editing a profile
    public function rules(): array
    {
        return [
            'business_name' => 'required|string|max:255',
            'industry' => 'required|string|max:100',
            'target_audience' => 'required|string|max:255',
            'target_area' => 'nullable|string|max:255',
            'monthly_budget' => 'nullable|numeric|min:0',
            // Only the currencies listed in config/marketing.php
            'currency' => ['nullable', 'string', Rule::in(array_keys(config('marketing.currencies')))],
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
            'target_area.max' => 'Your target area is too long. Please keep it under 255 characters.',
            'monthly_budget.numeric' => 'Your monthly budget must be a number, for example 500.',
            'monthly_budget.min' => 'Your monthly budget cannot be less than 0.',
            'currency.in' => 'Please choose one of the listed currencies, for example PKR.',
            'brand_tone.required' => 'Please choose how your brand should sound, for example friendly or professional.',
            'brand_tone.max' => 'Your brand tone is too long. Please keep it under 100 characters.',
            'description.max' => 'Please keep your description under 1,000 characters.',
        ];
    }
}