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
                'task' => 'Write one Facebook ad for this business.',
                'rules' => [
                    'Headline: at most 40 characters.',
                    'Primary text: 2 to 3 short sentences; put the main message in the first 125 characters, because Facebook hides the rest behind "See more".',
                    'call_to_action must be exactly one of: Shop Now, Learn More, Book Now, Contact Us, Order Now, Sign Up.',
                ],
                'format' => '{"headline": "...", "primary_text": "...", "call_to_action": "..."}',
                'limit' => 1500,
            ],
            'social_caption' => [
                'task' => 'Write 3 different social media captions for this business.',
                'rules' => [
                    'Each caption: at most 40 words.',
                    'Each caption takes a different angle, for example a product, a behind-the-scenes moment and a customer benefit.',
                    'Do not put hashtags in the captions; the app has a separate hashtag tool.',
                    'At most 2 emojis per caption, and only if they suit the brand tone.',
                ],
                'format' => '{"captions": ["...", "...", "..."]}',
                'limit' => 1500,
            ],
            'hashtag_set' => [
                'task' => 'Suggest 15 hashtags for this business.',
                'rules' => [
                    'Mix: about 5 popular hashtags, 7 niche hashtags for the industry, and 3 local or brand-related hashtags.',
                    'Each hashtag starts with # and has no spaces or punctuation.',
                    'No duplicates.',
                ],
                'format' => '{"hashtags": ["#...", "#..."]}',
                'limit' => 1500,
            ],
            'email_subject' => [
                'task' => 'Write 5 subject lines for a marketing email from this business.',
                'rules' => [
                    'Each subject line: at most 60 characters, ideally under 50, so it is not cut off on phones.',
                    'Use a different style for each, for example curiosity, benefit, urgency, question and personal.',
                    'No ALL CAPS words, at most one exclamation mark, and avoid spam-trigger words such as "FREE!!!" or "Act now".',
                ],
                'format' => '{"subject_lines": ["...", "...", "...", "...", "..."]}',
                'limit' => 1500,
            ],
            'campaign_strategy' => [
                'task' => 'Create a simple 4-week marketing campaign plan for this business. Its monthly budget is {monthly_budget}; use this only to judge the scale of the plan.',
                'rules' => [
                    'Exactly 4 weeks, each with one clear focus and 2 to 4 practical actions a busy owner can do.',
                    'Only suggest low-cost channels suitable for a small business, such as Facebook, Instagram, WhatsApp, email and in-store.',
                    'Do not include any money amounts or budget splits; the app adds budget guidance separately.',
                    'success_measures: 3 simple things the owner can count, such as messages received or repeat customers.',
                ],
                'format' => '{"goal": "...", "weeks": [{"week": 1, "focus": "...", "actions": ["...", "..."], "channels": ["..."]}], "success_measures": ["...", "...", "..."]}',
                'limit' => 2000,
            ],
        ];

        foreach ($templates as $slug => $item) {
            // Find the content type row made by ContentTypeSeeder
            $type = ContentType::where('slug', $slug)->first();

            // updateOrCreate avoids duplicates if the seeder is run twice
            PromptSchemaTemplate::updateOrCreate(
                ['content_type_id' => $type->id, 'industry' => 'General'],
                ['template_text' => $this->build($item), 'token_limit' => $item['limit']]
            );
        }
    }

    // Every template has the same 5 parts: role, business details, task, rules and output format
    private function build(array $item): string
    {
        $rules = array_merge($item['rules'], [
            'Match the brand tone and speak to the target audience.',
            'Do not invent prices, discounts, phone numbers, addresses or awards. Only use facts from the business details.',
            'Write in clear, simple English.',
        ]);

        return "You are an experienced digital marketer who writes for small local businesses.\n\n"
            . "Business details:\n"
            . "- Name: {business_name}\n"
            . "- Industry: {industry}\n"
            . "- Target audience: {target_audience}\n"
            . "- Brand tone: {brand_tone}\n"
            . "- About: {description}\n\n"
            . 'Task: ' . $item['task'] . "\n\n"
            . "Rules:\n- " . implode("\n- ", $rules) . "\n\n"
            . "Reply with ONLY valid JSON in exactly this shape, with no markdown, code fences or extra text:\n"
            . $item['format'];
    }
}