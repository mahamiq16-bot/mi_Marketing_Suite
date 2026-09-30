<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class BusinessProfile extends Model
{
    // Columns that may be saved from a request
    protected $fillable = [
        'user_id',
        'business_name',
        'industry',
        'target_audience',
        'monthly_budget',
        'brand_tone',
        'description',
    ];

    // Each profile belongs to one user
    public function user()
    {
        return $this->belongsTo(User::class);
    }

    // One profile has many generated results
    public function generatedContents()
    {
        return $this->hasMany(GeneratedContent::class);
    }

    // One profile has many cache entries
    public function contentCache()
    {
        return $this->hasMany(ContentCache::class);
    }
}