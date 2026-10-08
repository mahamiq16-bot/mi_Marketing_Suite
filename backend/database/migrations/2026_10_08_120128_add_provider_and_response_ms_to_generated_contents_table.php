<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::table('generated_contents', function (Blueprint $table) {
            // Which AI wrote the text: groq, openrouter or mock (empty for rows made before Day 16)
            $table->string('provider', 20)->nullable()->after('output_text');

            // How long the request took in milliseconds, for the FR-8 cache evaluation
            $table->unsignedInteger('response_ms')->nullable()->after('provider');
        });
    }

    public function down(): void
    {
        Schema::table('generated_contents', function (Blueprint $table) {
            $table->dropColumn(['provider', 'response_ms']);
        });
    }
};