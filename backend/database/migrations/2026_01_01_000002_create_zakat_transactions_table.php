<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('zakat_transactions', function (Blueprint $table) {
            $table->id();
            $table->foreignId('user_id')->nullable()->constrained()->nullOnDelete();
            $table->foreignId('district_id')->constrained('districts')->cascadeOnDelete();
            $table->string('order_id')->unique();
            $table->string('muzakki_name');
            $table->enum('zakat_type', ['profesi', 'maal', 'perdagangan', 'pertanian', 'fitrah']);
            $table->unsignedBigInteger('amount');
            $table->string('payment_method')->default('QRIS Lazismu Pemalang');
            $table->enum('payment_status', ['pending', 'paid', 'failed'])->default('pending');
            $table->enum('distribution_status', ['collected', 'allocated', 'distributed'])->default('collected');
            $table->string('allocated_to')->nullable();
            $table->timestamp('paid_at')->nullable();
            $table->timestamps();
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('zakat_transactions');
    }
};
