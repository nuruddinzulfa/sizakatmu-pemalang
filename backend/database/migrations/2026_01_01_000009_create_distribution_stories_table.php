<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('distribution_stories', function (Blueprint $table) {
            $table->id();
            $table->string('code', 10)->default('01');
            $table->string('ashnaf');
            $table->string('region');
            $table->string('amount_label');
            $table->string('title');
            $table->text('description');
            $table->text('field_note');
            $table->string('beneficiaries_count');
            $table->enum('target_sub_region', ['Timur', 'Tengah', 'Selatan'])->default('Tengah');
            $table->string('image_url');
            $table->unsignedInteger('sort_order')->default(0);
            $table->timestamps();
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('distribution_stories');
    }
};
