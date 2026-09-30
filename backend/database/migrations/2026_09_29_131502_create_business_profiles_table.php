<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{

public function up(): void
{
    Schema::create('business_profiles', function (Blueprint $table) {
        $table->id();

        // Each profile belongs to one user. If the user is deleted,
        // their profiles are deleted too, so no orphan rows remain.
        $table->foreignId('user_id')->constrained()->cascadeOnDelete();

        $table->string('business_name');
        $table->string('industry', 100);
        $table->string('target_audience', 255);

        // 10 digits in total, 2 after the decimal point; owner may skip it
        $table->decimal('monthly_budget', 10, 2)->nullable();

        $table->string('brand_tone', 100);
        $table->text('description')->nullable();
        $table->timestamps();
    });
}
    public function down(): void
    {
        Schema::dropIfExists('business_profiles');
    }

};