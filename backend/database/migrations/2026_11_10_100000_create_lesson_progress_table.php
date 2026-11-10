<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        // One row for each lesson a user has finished (FR-9)
        Schema::create('lesson_progress', function (Blueprint $table) {
            $table->id();

            // If the account is deleted, its progress goes with it
            $table->foreignId('user_id')->constrained()->cascadeOnDelete();

            // The lesson's slug from config/learn.php, for example "marketing-basics"
            $table->string('lesson_slug', 100);

            // created_at is the moment the lesson was marked as complete
            $table->timestamps();

            // A lesson can only be finished once per user
            $table->unique(['user_id', 'lesson_slug']);
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('lesson_progress');
    }
};