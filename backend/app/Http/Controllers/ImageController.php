<?php

namespace App\Http\Controllers;

use App\Services\ImageService;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class ImageController extends Controller
{
    public function __construct(private ImageService $imageService) {}

    public function generate(Request $request): JsonResponse
    {
        $data = $request->validate(
            [
                'business_profile_id' => 'required|integer',
                'brief'               => 'nullable|string|max:500',
            ],
            [
                'business_profile_id.required' => 'Please select a business profile.',
                'brief.max'                    => 'Please keep your request under 500 characters.',
            ]
        );

        $profile = $request->user()
            ->businessProfiles()
            ->findOrFail($data['business_profile_id']);

        $prompt = "A professional marketing image for {$profile->business_name},"
            . " a {$profile->industry} business."
            . ($profile->description ? " They sell: {$profile->description}." : '')
            . ($profile->target_audience ? " Target audience: {$profile->target_audience}." : '')
            . (! empty($data['brief']) ? " Additional detail: {$data['brief']}." : '');

        $image = $this->imageService->generate($prompt);

        return response()->json([
            'image' => 'data:image/jpeg;base64,' . $image,
        ]);
    }
}