<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('districts', function (Blueprint $table) {
            $table->id();
            $table->string('slug')->unique();
            $table->string('name');
            $table->enum('sub_region', ['Timur', 'Tengah', 'Selatan']);
            $table->unsignedInteger('base_mustahik_count')->default(0);
            $table->unsignedBigInteger('base_disbursed_amount')->default(0);
            $table->unsignedInteger('base_muzakki_count')->default(0);
            $table->unsignedTinyInteger('allocation_share')->default(0);
            $table->boolean('priority_star')->default(false);
            $table->string('lead_program');
            $table->string('ashnaf_breakdown');
            $table->timestamps();
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('districts');
    }
};
