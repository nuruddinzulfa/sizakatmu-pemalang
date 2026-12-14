<?php

use App\Http\Controllers\Api\AuthController;
use App\Http\Controllers\Api\DistributionController;
use App\Http\Controllers\Api\SpkSawController;
use App\Http\Controllers\Api\TransparencyController;
use App\Http\Controllers\Api\ZakatController;
use Illuminate\Support\Facades\Route;

Route::prefix('v1')->group(function () {
    // Auth Portal Admin & Amil
    Route::post('/auth/login', [AuthController::class, 'login']);

    // Pilar 01: Hulu (Publik — Kalkulator 5 Zakat, Checkout, BSZ & Verifikasi QR, PDF)
    Route::post('/zakat/calculate', [ZakatController::class, 'calculate']);
    Route::post('/zakat/checkout', [ZakatController::class, 'checkout']);
    Route::get('/muzakki/transactions', [ZakatController::class, 'transactions']);
    Route::get('/bsz/verify/{serial}', [ZakatController::class, 'verifyBsz']);
    Route::get('/bsz/{serial}/pdf', [ZakatController::class, 'downloadBszPdf']);

    // Pilar 02: Tengah (Publik read-only simulasi SAW)
    Route::get('/spk/evaluate', [SpkSawController::class, 'evaluate']);

    // Pilar 03 & 04: Publik Transparansi & Dokumentasi
    Route::get('/distributions', [DistributionController::class, 'index']);
    Route::get('/transparency/summary', [TransparencyController::class, 'summary']);

    // Endpoint Mutasi Khusus Admin Zakat & Amil Lapangan (Terproteksi Bearer Token)
    Route::middleware('auth.amil')->group(function () {
        Route::get('/auth/me', [AuthController::class, 'me']);
        Route::post('/auth/logout', [AuthController::class, 'logout']);
        Route::put('/spk/criteria', [SpkSawController::class, 'updateCriteria']);
        Route::post('/mustahiks', [SpkSawController::class, 'storeMustahik']);
        Route::post('/distributions/confirm', [DistributionController::class, 'confirm']);
    });
});
