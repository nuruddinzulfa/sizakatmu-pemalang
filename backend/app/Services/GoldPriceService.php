<?php

namespace App\Services;

use Illuminate\Support\Facades\Cache;
use Illuminate\Support\Facades\Http;
use RuntimeException;

class GoldPriceService
{
    public function getCurrentPrice(): array
{
    try {
        return Cache::remember(
            'gold_price_xau_idr',
            now()->addMinutes(
                (int) config('services.gold.cache_minutes', 15)
            ),
            fn () => $this->fetchFromApi()
        );
    } catch (\Throwable $e) {
        report($e);

        return [
            'metal' => 'XAU',
            'currency' => 'IDR',
            'karat' => 24,
            'price_per_gram' => (int) config(
                'services.gold.fallback_price',
                1480000
            ),
            'timestamp' => null,
            'source' => 'Fallback',
            'is_fallback' => true,
        ];
    }
}

    private function fetchFromApi(): array
    {
        $apiKey = config('services.gold.api_key');

        if (!$apiKey) {
            throw new RuntimeException('Gold API key belum dikonfigurasi.');
        }

        $currency = config('services.gold.currency', 'IDR');

        $response = Http::timeout(15)
            ->withHeaders([
                'x-access-token' => $apiKey,
                'Accept' => 'application/json',
            ])
            ->get("https://www.goldapi.io/api/XAU/{$currency}");

        if (!$response->successful()) {
            throw new RuntimeException(
                'Gold API gagal memberikan data. HTTP ' . $response->status()
            );
        }

        $data = $response->json();

        $price = $data['price_gram_24k'] ?? null;

        if (!is_numeric($price) || $price <= 0) {
            throw new RuntimeException('Format harga emas dari API tidak valid.');
        }

        return [
            'metal' => 'XAU',
            'currency' => $currency,
            'karat' => 24,
            'price_per_gram' => (int) round($price),
            'timestamp' => $data['timestamp'] ?? null,
            'source' => 'GoldAPI.io',
        ];
    }
}