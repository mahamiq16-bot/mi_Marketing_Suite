<?php

namespace Database\Seeders;

use App\Models\ContentType;
use Illuminate\Database\Seeder;

class ContentTypeSeeder extends Seeder
{
    public function run(): void
    {
        // The 5 kinds of content the app can generate
        $types = [
            ['slug' => 'facebook_ad',        'label' => 'Facebook Ad Copy',     'description' => 'Short persuasive copy for a Facebook ad'],
            ['slug' => 'social_caption',     'label' => 'Social Media Caption', 'description' => 'A caption for a social media post'],
            ['slug' => 'hashtag_set',        'label' => 'Hashtag Set',          'description' => 'A set of relevant hashtags'],
            ['slug' => 'email_subject',      'label' => 'Email Subject Lines',  'description' => 'Subject lines for marketing emails'],
            ['slug' => 'campaign_strategy',  'label' => 'Campaign Strategy',    'description' => 'A simple marketing campaign plan'],
        ];

        foreach ($types as $type) {
            // updateOrCreate avoids duplicates if the seeder is run twice
            ContentType::updateOrCreate(['slug' => $type['slug']], $type);
        }
    }
}