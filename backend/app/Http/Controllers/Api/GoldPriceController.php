<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Services\GoldPriceService;
use Illuminate\Http\JsonResponse;

class GoldPriceController extends Controller
{
    public function __invoke(
        GoldPriceService $goldPrice
    ): JsonResponse {
        $data = $goldPrice->getCurrentPrice();

        return response()->json([
            'status' => 'ok',
            'data' => $data,
        ]);
    }
}