<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class ContentType extends Model
{
    // This table has no created_at / updated_at columns
    public $timestamps = false;

    protected $fillable = ['slug', 'label', 'description'];

    public function promptSchemaTemplates()
    {
        return $this->hasMany(PromptSchemaTemplate::class);
    }

    public function generatedContents()
    {
        return $this->hasMany(GeneratedContent::class);
    }

    // Was missing: matches the class diagram
    public function contentCache()
    {
        return $this->hasMany(ContentCache::class);
    }
}