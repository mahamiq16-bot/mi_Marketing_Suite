<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class ContentType extends Model
{
    // This table has no created_at / updated_at columns, so tell Laravel not to fill them
public $timestamps = false;

// Columns that may be saved from a form or a seeder
protected $fillable = ['slug', 'label', 'description'];

// One content type has many templates as per my FR requirements 
public function promptSchemaTemplates()
{
    return $this->hasMany(PromptSchemaTemplate::class);
}

// One content type has many generated results according to my FR requirements
public function generatedContents()
{
    return $this->hasMany(GeneratedContent::class);
}
}
