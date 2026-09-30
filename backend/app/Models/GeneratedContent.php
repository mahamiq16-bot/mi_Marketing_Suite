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
        'is_cached',
    ];

    // The owner of this result
    public function user()
    {
        return $this->belongsTo(User::class);
    }

    // The profile it was generated for
    public function businessProfile()
    {
        return $this->belongsTo(BusinessProfile::class);
    }

    // Which of the 5 content types it is
    public function contentType()
    {
        return $this->belongsTo(ContentType::class);
    }

    // A saved result can have a cache entry
    public function contentCache()
    {
        return $this->hasMany(ContentCache::class);
    }
}