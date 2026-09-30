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

// Each cache entry belongs to one profile
public function businessProfile()
{
    return $this->belongsTo(BusinessProfile::class);
}

// Each cache entry belongs to one content type
public function contentType()
{
    return $this->belongsTo(ContentType::class);
}

// Each cache entry points to one saved result
public function generatedContent()
{
    return $this->belongsTo(GeneratedContent::class);
}
}
