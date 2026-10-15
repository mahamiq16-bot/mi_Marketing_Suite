<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    /**
     * Run the migrations.
     */
    public function up(): void
    {
        Schema::create('content_types', function (Blueprint $table) {
// Tiny id because there are only 5 content types
$table->tinyIncrements('id');

// slug is a short code like "facebook_ad"; unique so we never store it twice
$table->string('slug', 50)->unique();

$table->string('label', 100);

// nullable means the column mmaybe left empty by my SME user
$table->string('description', 255)->nullable();
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('content_types');
    }
};
