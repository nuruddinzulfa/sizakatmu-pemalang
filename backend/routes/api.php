<?php

use App\Http\Controllers\Api\AmilAccountController;
use App\Http\Controllers\Api\AuthController;
use App\Http\Controllers\Api\DistributionController;
use App\Http\Controllers\Api\SpkSawController;
use App\Http\Controllers\Api\StoryController;
use App\Http\Controllers\Api\TransparencyController;
use App\Http\Controllers\Api\ZakatController;
use Illuminate\Support\Facades\Route;
use App\Http\Controllers\Api\GoldPriceController;

//khusus publik
Route::get('/v1/gold-price', GoldPriceController::class);

Route::prefix('v1')->group(function () {
    // Auth Login (Admin Zakat, Amil Lapangan, & Muzakki)
    Route::post('/auth/login', [AuthController::class, 'login']);

    // Publik: Kalkulator 5 Zakat, Checkout, Verifikasi 1 BSZ by Serial, Unduh PDF
    Route::post('/zakat/calculate', [ZakatController::class, 'calculate']);
    Route::post('/zakat/checkout', [ZakatController::class, 'checkout']);
    Route::get('/bsz/verify/{serial}', [ZakatController::class, 'verifyBsz']);
    Route::get('/bsz/{serial}/pdf', [ZakatController::class, 'downloadBszPdf']);

    // Publik: Dokumentasi Penyaluran & Transparansi Agregat 14 Kecamatan (Tanpa rahasia Mustahik/Muzakki)
    Route::get('/stories', [StoryController::class, 'index']);
    Route::get('/transparency/summary', [TransparencyController::class, 'summary']);

    // Terautentikasi (Muzakki Perseorangan / Admin / Amil)
    Route::middleware('auth.token')->group(function () {
        Route::get('/auth/me', [AuthController::class, 'me']);
        Route::post('/auth/logout', [AuthController::class, 'logout']);
        Route::get('/muzakki/transactions', [ZakatController::class, 'transactions']);
    });

    // Khusus Admin Zakat & Amil Lapangan (Data Rahasia Mustahik, Penyaluran & Dokumentasi)
    Route::middleware('auth.amil')->group(function () {
        Route::get('/spk/evaluate', [SpkSawController::class, 'evaluate']);

        Route::post('/mustahiks', [SpkSawController::class, 'storeMustahik']);
        Route::put('/mustahiks/{code}', [SpkSawController::class, 'updateMustahik']);
        Route::delete('/mustahiks/{code}', [SpkSawController::class, 'destroyMustahik']);

        Route::get('/distributions', [DistributionController::class, 'index']);
        Route::post('/distributions/confirm', [DistributionController::class, 'confirm']);
        Route::delete('/distributions/{distribution}', [DistributionController::class, 'destroy']);

        Route::post('/stories', [StoryController::class, 'store']);
        Route::post('/stories/{story}', [StoryController::class, 'update']);
        Route::put('/stories/{story}', [StoryController::class, 'update']);
        Route::delete('/stories/{story}', [StoryController::class, 'destroy']);
    });

    // Khusus Admin Utama (Bobot Prioritas SPK SAW & Manajemen Akun Amil Individual)
    Route::middleware('auth.admin')->group(function () {
        Route::put('/spk/criteria', [SpkSawController::class, 'updateCriteria']);
        Route::get('/amils', [AmilAccountController::class, 'index']);
        Route::post('/amils', [AmilAccountController::class, 'store']);
        Route::delete('/amils/{user}', [AmilAccountController::class, 'destroy']);
    });
});
