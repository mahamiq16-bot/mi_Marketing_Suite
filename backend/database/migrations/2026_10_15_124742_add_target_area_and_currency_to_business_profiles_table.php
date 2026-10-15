<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    // Add where the customers are, and which money the budget is in
    public function up(): void
    {
        Schema::table('business_profiles', function (Blueprint $table) {
            // Optional: for example "Islamabad, F-7 and G-9"
            $table->string('target_area', 255)->nullable()->after('target_audience');

            // 3-letter currency code; existing profiles become PKR
            $table->string('currency', 3)->default('PKR')->after('monthly_budget');
        });
    }

    // Undo: remove the two columns again
    public function down(): void
    {
        Schema::table('business_profiles', function (Blueprint $table) {
            $table->dropColumn(['target_area', 'currency']);
        });
    }
};