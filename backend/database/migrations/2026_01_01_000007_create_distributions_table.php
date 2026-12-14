<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('distribution_batches', function (Blueprint $table) {
            $table->id();
            $table->string('batch_code')->unique();
            $table->string('title');
            $table->unsignedBigInteger('total_amount')->default(0);
            $table->enum('status', ['open', 'completed'])->default('completed');
            $table->timestamps();
        });

        Schema::create('distributions', function (Blueprint $table) {
            $table->id();
            $table->foreignId('batch_id')->nullable()->constrained('distribution_batches')->nullOnDelete();
            $table->foreignId('mustahik_id')->constrained('mustahiks')->cascadeOnDelete();
            $table->foreignId('amil_id')->nullable()->constrained('users')->nullOnDelete();
            $table->unsignedBigInteger('amount');
            $table->string('proof_photo_url')->nullable();
            $table->text('field_note')->nullable();
            $table->enum('status', ['scheduled', 'distributed'])->default('distributed');
            $table->timestamp('distributed_at')->nullable();
            $table->timestamps();
        });

        Schema::create('batch_zakat_transaction', function (Blueprint $table) {
            $table->id();
            $table->foreignId('distribution_batch_id')->constrained('distribution_batches')->cascadeOnDelete();
            $table->foreignId('zakat_transaction_id')->constrained('zakat_transactions')->cascadeOnDelete();
            $table->timestamps();
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('batch_zakat_transaction');
        Schema::dropIfExists('distributions');
        Schema::dropIfExists('distribution_batches');
    }
};
