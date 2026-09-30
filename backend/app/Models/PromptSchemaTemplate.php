<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class PromptSchemaTemplate extends Model
{
    // Columns that may be saved from a form or a seeder
    protected $fillable = [
        'content_type_id',
        'industry',
        'template_text',
        'token_limit',
    ];

    // Each template belongs to one content type
    public function contentType()
    {
        return $this->belongsTo(ContentType::class);
    }
}