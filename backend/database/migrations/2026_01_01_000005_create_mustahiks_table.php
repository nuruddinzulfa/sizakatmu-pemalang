<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('mustahiks', function (Blueprint $table) {
            $table->id();
            $table->string('code', 20)->unique();
            $table->foreignId('district_id')->constrained('districts')->cascadeOnDelete();
            $table->string('full_name');
            $table->string('nik_masked')->nullable();
            $table->enum('ashnaf_category', [
                'Fakir',
                'Miskin',
                'Amil',
                'Muallaf',
                'Riqab',
                'Gharimin',
                'Fisabilillah',
                'Ibnu Sabil',
            ]);
            $table->unsignedBigInteger('recommended_grant')->default(1000000);
            $table->enum('status', ['Siap Salur', 'Tersalurkan', 'Ditolak'])->default('Siap Salur');
            $table->text('disbursed_note')->nullable();
            $table->timestamps();
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('mustahiks');
    }
};
