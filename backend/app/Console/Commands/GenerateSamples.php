<?php

namespace App\Console\Commands;

use App\Models\BusinessProfile;
use App\Models\ContentType;
use App\Services\OpenAIService;
use Illuminate\Console\Command;
use Illuminate\Support\Facades\Storage;

class GenerateSamples extends Command
{
    // Run with: php artisan ai:samples   (or ai:samples 2 for profile 2)
    protected $signature = 'ai:samples {profile? : Business profile id, defaults to the first one}';

    protected $description = 'Generate all 5 content types live and save the results for evaluation';

    public function handle(): int
    {
        // Live for this run only; .env is not changed
        config(['ai.mode' => 'live']);

        $profile = $this->argument('profile')
            ? BusinessProfile::findOrFail($this->argument('profile'))
            : BusinessProfile::firstOrFail();

        $this->info("Profile: {$profile->business_name} ({$profile->industry})");

        $ai = new OpenAIService;
        $results = [];
        $rows = [];

        foreach (ContentType::orderBy('id')->get() as $type) {
            $built = $ai->buildPrompt($profile, $type);
            $start = microtime(true);

            try {
                $text = $ai->generate($built['prompt'], $built['token_limit'], $built['required_keys']);
                $status = 'ok';
                $provider = $ai->lastProvider();
                $output = json_decode($text, true);
            } catch (\Throwable $e) {
                // One failed type should not stop the others
                $status = 'failed';
                $provider = '-';
                $output = $e->getMessage();
            }

            $seconds = round(microtime(true) - $start, 2);

            $results[] = [
                'content_type' => $type->slug,
                'status' => $status,
                'provider' => $provider,
                'seconds' => $seconds,
                'prompt' => $built['prompt'],
                'output' => $output,
            ];

            $rows[] = [$type->slug, $status, $provider, $seconds];
        }

        $this->table(['Content type', 'Status', 'Provider', 'Seconds'], $rows);

        // Saved for the "plain AI vs my app" quality comparison
        $file = 'samples/app_profile' . $profile->id . '_' . now()->format('Ymd_His') . '.json';
        Storage::put($file, json_encode($results, JSON_PRETTY_PRINT | JSON_UNESCAPED_UNICODE | JSON_UNESCAPED_SLASHES));

        $this->info('Saved to storage/app/private/' . $file);

        return self::SUCCESS;
    }
}