<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class GeneratedContent extends Model
{
       protected $fillable = [
        'user_id',
        'business_profile_id',
        'content_type_id',
        'prompt_input',
        'output_text',
        'provider',
        'is_cached',
        'response_ms',
    ];

    // Read is_cached as true/false, not 0/1
    protected function casts(): array
    {
        return [
            'is_cached' => 'boolean',
        ];
    }

    public function user()
    {
        return $this->belongsTo(User::class);
    }

    public function businessProfile()
    {
        return $this->belongsTo(BusinessProfile::class);
    }

    public function contentType()
    {
        return $this->belongsTo(ContentType::class);
    }

    // One saved result has at most one cache entry (hasOne, as in the diagram)
    public function contentCache()
    {
        return $this->hasOne(ContentCache::class);
    }
}