<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

// One finished lesson for one user
class LessonProgress extends Model
{
    // Laravel would guess "lesson_progresses", so name the table ourselves
    protected $table = 'lesson_progress';

    protected $fillable = [
        'user_id',
        'lesson_slug',
    ];

    public function user()
    {
        return $this->belongsTo(User::class);
    }
}