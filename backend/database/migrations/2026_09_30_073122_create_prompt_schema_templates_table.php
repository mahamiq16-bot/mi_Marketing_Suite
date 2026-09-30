<?php


use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('prompt_schema_templates', function (Blueprint $table) {
            $table->id();

            // content_types.id is a TINY integer, so this column must be tiny too.
            // A normal foreignId() would be BIGINT and MySQL would refuse the link.
            $table->unsignedTinyInteger('content_type_id');
            $table->foreign('content_type_id')
                ->references('id')
                ->on('content_types')
                ->restrictOnDelete(); // lookup data, so block deleting a type that is in use

            $table->string('industry', 100);
            $table->text('template_text');

            // Maximum length of the AI reply from this template, in tokens 
            $table->smallInteger('token_limit')->default(500);

            $table->timestamps();
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('prompt_schema_templates');
    }
};