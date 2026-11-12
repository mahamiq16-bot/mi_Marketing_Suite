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

        // The business name is deliberately NOT in the prompt: the image model cannot spell,
        // so it would draw garbled or invented words. The app adds the real name afterwards.
        $prompt = "A professional, well-lit marketing photograph for a {$profile->industry} business."
            . ($profile->description ? " The business offers: {$profile->description}." : '')
            . (! empty($data['brief']) ? " The picture shows: {$data['brief']}." : '')
            . ($profile->target_audience ? " It should appeal to: {$profile->target_audience}." : '')
            . ' Clean composition, natural colours. Any packaging is plain and unbranded with nothing printed on it. No text, no letters, no words, no logos, no watermark.';

        $image = $this->imageService->generate($prompt);

        return response()->json([
            'image' => 'data:image/jpeg;base64,' . $image,
        ]);
    }
}