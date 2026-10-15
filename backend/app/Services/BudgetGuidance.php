<?php

namespace App\Services;

class BudgetGuidance
{
    // Builds the full guidance for one budget, industry and currency; same input always gives the same answer
    public function forProfile($budget, ?string $industry, ?string $currency = null): array
    {
        $budget = max(0, (float) $budget);

        // An unknown or missing currency falls back to the default (PKR)
        $currency = $this->currency($currency);

        $groupKey = $this->industryGroup($industry ?? '');
        $group = config("marketing.industries.{$groupKey}");

        [$bandKey, $band] = $this->band($budget, $currency);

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
            'currency' => $currency,
            'currency_label' => config("marketing.currencies.{$currency}.label"),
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

    // "pkr" → "PKR"; a currency we don't know → the default
    private function currency(?string $currency): string
    {
        $code = strtoupper(trim($currency ?? ''));

        return array_key_exists($code, config('marketing.currencies'))
            ? $code
            : config('marketing.default_currency');
    }

    // Pick the band using this currency's limits: 0 → free, then starter, growing, established
    private function band(float $budget, string $currency): array
    {
        $limits = config("marketing.currencies.{$currency}");

        if ($budget <= 0) {
            $key = 'free';
        } elseif ($budget <= $limits['starter']) {
            $key = 'starter';
        } elseif ($budget <= $limits['growing']) {
            $key = 'growing';
        } else {
            $key = 'established';
        }

        return [$key, config("marketing.bands.{$key}")];
    }
}