<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('bsz_certificates', function (Blueprint $table) {
            $table->id();
            $table->foreignId('zakat_transaction_id')->unique()->constrained('zakat_transactions')->cascadeOnDelete();
            $table->string('serial_number')->unique();
            $table->string('qr_hash')->unique();
            $table->timestamp('issued_at');
            $table->timestamps();
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('bsz_certificates');
    }
};
