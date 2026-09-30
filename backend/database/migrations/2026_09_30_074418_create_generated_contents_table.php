<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('generated_contents', function (Blueprint $table) {
            $table->id();

            // users.id and business_profiles.id are BIGINT, so foreignId() matches
            $table->foreignId('user_id')->constrained()->cascadeOnDelete();
            $table->foreignId('business_profile_id')->constrained()->cascadeOnDelete();

            // content_types.id is TINYINT, so we use the same type here
            $table->unsignedTinyInteger('content_type_id');
            $table->foreign('content_type_id')
                ->references('id')
                ->on('content_types')
                ->restrictOnDelete();

            // The prompt we built from the user's form inputs
            $table->text('prompt_input');

            // longText because AI replies can be long
            $table->longText('output_text');

            // true if this row was served from the cache
            $table->boolean('is_cached')->default(0);

            $table->timestamps();
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('generated_contents');
    }
};