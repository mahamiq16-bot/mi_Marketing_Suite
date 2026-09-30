<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('content_cache', function (Blueprint $table) {
            $table->id();

            // business_profiles.id is BIGINT, so foreignId() matches
            $table->foreignId('business_profile_id')->constrained()->cascadeOnDelete();

            // content_types.id is TINYINT, so we use the same type here
            $table->unsignedTinyInteger('content_type_id');
            $table->foreign('content_type_id')
                ->references('id')
                ->on('content_types')
                ->restrictOnDelete();

            // char(64) because a SHA-256 hash is always 64 characters; unique so we never store one twice
            $table->char('prompt_hash', 64)->unique();

            // generated_contents.id is BIGINT; the cache row is deleted with its content
            $table->foreignId('generated_content_id')->constrained()->cascadeOnDelete();

            // how many times this saved result was reused
            $table->integer('hit_count')->default(0);

            $table->timestamp('cached_at')->nullable();

            // nullable means the entry never expires
            $table->timestamp('expires_at')->nullable();
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('content_cache');
    }
};