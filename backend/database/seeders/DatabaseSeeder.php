<?php

namespace Database\Seeders;

use App\Models\User;
use Illuminate\Database\Seeder;

class DatabaseSeeder extends Seeder
{
    /**
     * Seed the application's database.
     */
    public function run(): void
    {
        // A test user for trying the app
        User::factory()->create([
            'name' => 'Test User',
            'email' => 'test@example.com',
        ]);

        // Lookup data. Content types first, because each template
        // needs a content type to belong to.
        $this->call([
            ContentTypeSeeder::class,
            PromptSchemaTemplateSeeder::class,
        ]);
    }
}