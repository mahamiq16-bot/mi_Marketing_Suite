<?php

namespace App\Services;

class BudgetGuidance
{
    // Builds the full guidance for one budget and industry; same input always gives the same answer
    public function forProfile($budget, ?string $industry): array
    {
        $budget = max(0, (float) $budget);

        $groupKey = $this->industryGroup($industry ?? '');
        $group = config("marketing.industries.{$groupKey}");

        [$bandKey, $band] = $this->band($budget);

        // Apply the industry adjustment, only when the band has both channels
        $split = $band['split'];
        $shift = $group['shift'];

        if ($shift && isset($split[$shift['from']], $split[$shift['to']])) {
            $split[$shift['from']] -= $shift['points'];
            $split[$shift['to']] += $shift['points'];
        }

        $channels = [];
        foreach ($split as $channel => $percent) {
            $channels[] = [
                'channel' => $channel,
                'label' => config("marketing.channels.{$channel}"),
                'percent' => $percent,
                'amount' => round($budget * $percent / 100, 2),
            ];
        }

        return [
            'monthly_budget' => $budget,
            'band' => $bandKey,
            'band_label' => $band['label'],
            'industry_group' => $groupKey,
            'industry_label' => $group['label'],
            'split' => $channels,
            'ideas' => $group['ideas'],
            'free_actions' => config('marketing.free_actions'),
            'note' => config('marketing.note'),
        ];
    }

    // "Bakery" → food, "Hair Salon" → beauty; anything unknown → general
    public function industryGroup(string $industry): string
    {
        $text = mb_strtolower($industry);

        foreach (config('marketing.industries') as $key => $group) {
            foreach ($group['keywords'] as $word) {
                // \b means the keyword must start a word, so "chair" does not match "hair"
                if (preg_match('/\b' . preg_quote($word, '/') . '/u', $text)) {
                    return $key;
                }
            }
        }

        return 'general';
    }

    // The first band whose maximum is not below the budget
    private function band(float $budget): array
    {
        foreach (config('marketing.bands') as $key => $band) {
            if ($band['max'] === null || $budget <= $band['max']) {
                return [$key, $band];
            }
        }

        return ['established', config('marketing.bands.established')];
    }
}