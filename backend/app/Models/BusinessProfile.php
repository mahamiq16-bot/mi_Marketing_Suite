<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class BusinessProfile extends Model
{
    protected $fillable = [
        'user_id',
        'business_name',
        'industry',
        'target_audience',
        'target_area',
        'monthly_budget',
        'currency',
        'brand_tone',
        'description',
    ];

    // Always show the budget with 2 decimals, like "500.00"
    protected function casts(): array
    {
        return [
            'monthly_budget' => 'decimal:2',
        ];
    }

    public function user()
    {
        return $this->belongsTo(User::class);
    }

    public function generatedContents()
    {
        return $this->hasMany(GeneratedContent::class);
    }

    public function contentCache()
    {
        return $this->hasMany(ContentCache::class);
    }
}