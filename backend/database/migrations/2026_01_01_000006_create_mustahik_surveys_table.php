<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('mustahik_surveys', function (Blueprint $table) {
            $table->id();
            $table->foreignId('mustahik_id')->constrained('mustahiks')->cascadeOnDelete();
            $table->foreignId('surveyor_id')->nullable()->constrained('users')->nullOnDelete();
            $table->unsignedBigInteger('c1_income');
            $table->unsignedTinyInteger('c2_dependents');
            $table->unsignedTinyInteger('c3_house');
            $table->unsignedTinyInteger('c4_vulnerable');
            $table->unsignedTinyInteger('c5_urgency');
            $table->decimal('saw_score', 8, 4)->nullable();
            $table->unsignedInteger('rank_position')->nullable();
            $table->timestamp('surveyed_at')->nullable();
            $table->timestamps();
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('mustahik_surveys');
    }
};
