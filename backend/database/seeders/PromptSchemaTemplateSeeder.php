<?php

namespace Database\Seeders;

use App\Models\ContentType;
use App\Models\PromptSchemaTemplate;
use Illuminate\Database\Seeder;

class PromptSchemaTemplateSeeder extends Seeder
{
    public function run(): void
    {
        // One general template per content type; {blanks} are filled from the business profile
        $templates = [
            'facebook_ad' => [
                'text' => 'Write a Facebook ad for {business_name}, a {industry} business. Target audience: {target_audience}. Brand tone: {brand_tone}. About the business: {description}. Include a short headline, main text of 2 to 3 sentences, and a clear call to action.',
                'limit' => 400,
            ],
            'social_caption' => [
                'text' => 'Write 3 social media captions for {business_name}, a {industry} business. Audience: {target_audience}. Tone: {brand_tone}. About the business: {description}. Keep each caption under 40 words.',
                'limit' => 300,
            ],
            'hashtag_set' => [
                'text' => 'Give 15 relevant hashtags for {business_name}, a {industry} business aimed at {target_audience}. Mix popular and niche hashtags. Return only the hashtags, separated by spaces.',
                'limit' => 200,
            ],
            'email_subject' => [
                'text' => 'Write 5 email subject lines for {business_name}, a {industry} business. Audience: {target_audience}. Tone: {brand_tone}. Keep each one under 60 characters.',
                'limit' => 200,
            ],
            'campaign_strategy' => [
                'text' => 'Create a simple 4 week marketing campaign plan for {business_name}, a {industry} business. Audience: {target_audience}. Tone: {brand_tone}. Monthly budget: {monthly_budget}. About the business: {description}. Suggest how to split the budget across channels and list the actions for each week.',
                'limit' => 700,
            ],
        ];

        foreach ($templates as $slug => $item) {
            // Find the content type row that the seeder made on Day 6
            $type = ContentType::where('slug', $slug)->first();

            // updateOrCreate avoids duplicates if the seeder is run twice
            PromptSchemaTemplate::updateOrCreate(
                ['content_type_id' => $type->id, 'industry' => 'General'],
                ['template_text' => $item['text'], 'token_limit' => $item['limit']]
            );
        }
    }
}