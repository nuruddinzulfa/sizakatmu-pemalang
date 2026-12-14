<?php

use App\Http\Controllers\Api\DistributionController;
use App\Http\Controllers\Api\SpkSawController;
use App\Http\Controllers\Api\TransparencyController;
use App\Http\Controllers\Api\ZakatController;
use Illuminate\Support\Facades\Route;

Route::prefix('v1')->group(function () {
    // Pilar 01: Hulu (Kalkulator 5 Zakat, Checkout Expo Simulator, BSZ & Verifikasi QR, PDF)
    Route::post('/zakat/calculate', [ZakatController::class, 'calculate']);
    Route::post('/zakat/checkout', [ZakatController::class, 'checkout']);
    Route::get('/muzakki/transactions', [ZakatController::class, 'transactions']);
    Route::get('/bsz/verify/{serial}', [ZakatController::class, 'verifyBsz']);
    Route::get('/bsz/{serial}/pdf', [ZakatController::class, 'downloadBszPdf']);

    // Pilar 02: Tengah (SPK Metode SAW - Matriks X -> R -> V & Ranking)
    Route::get('/spk/evaluate', [SpkSawController::class, 'evaluate']);
    Route::put('/spk/criteria', [SpkSawController::class, 'updateCriteria']);
    Route::post('/mustahiks', [SpkSawController::class, 'storeMustahik']);

    // Pilar 03: Hilir (Penyaluran Amil Lapangan & Kepatuhan 8 Ashnaf)
    Route::get('/distributions', [DistributionController::class, 'index']);
    Route::post('/distributions/confirm', [DistributionController::class, 'confirm']);

    // Pilar 04: Transparansi 14 Kecamatan Pemalang & Rasio ACR
    Route::get('/transparency/summary', [TransparencyController::class, 'summary']);
});
