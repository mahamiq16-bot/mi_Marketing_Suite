<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class ContentCache extends Model
{
    // Our table name is singular, so tell Laravel the exact name
    protected $table = 'content_cache';

    // This table uses cached_at / expires_at instead of created_at / updated_at
    public $timestamps = false;

    protected $fillable = [
        'business_profile_id',
        'content_type_id',
        'prompt_hash',
        'generated_content_id',
        'hit_count',
        'cached_at',
        'expires_at',
    ];

    // Dates become date objects, the counter becomes a number
    protected function casts(): array
    {
        return [
            'hit_count' => 'integer',
            'cached_at' => 'datetime',
            'expires_at' => 'datetime',
        ];
    }

    public function businessProfile()
    {
        return $this->belongsTo(BusinessProfile::class);
    }

    public function contentType()
    {
        return $this->belongsTo(ContentType::class);
    }

    public function generatedContent()
    {
        return $this->belongsTo(GeneratedContent::class);
    }
}