<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\District;
use App\Models\ZakatTransaction;
use Illuminate\Http\JsonResponse;

class TransparencyController extends Controller
{
    private const BASE_COLLECTED_FUND = 588200000;

    public function summary(): JsonResponse
    {
        $districts = District::orderBy('id')->get();

        $paidZakatSum = (int) ZakatTransaction::where('payment_status', 'paid')->sum('amount');
        $totalCollected = self::BASE_COLLECTED_FUND + $paidZakatSum;
        $totalDisbursed = (int) $districts->sum('base_disbursed_amount');
        $totalMustahik = (int) $districts->sum('base_mustahik_count');
        $totalMuzakki = (int) $districts->sum('base_muzakki_count');

        $ratio = $totalCollected > 0
            ? min(100.0, round(($totalDisbursed / $totalCollected) * 100, 1))
            : 0.0;

        $category = 'Highly Effective (ZCP Standard)';
        if ($ratio < 70) {
            $category = 'Below Optimal';
        } elseif ($ratio < 85) {
            $category = 'Effective';
        }

        return response()->json([
            'status' => 'ok',
            'data' => [
                'acr' => [
                    'totalCollected' => $totalCollected,
                    'totalDisbursed' => $totalDisbursed,
                    'totalMustahik' => $totalMustahik,
                    'totalMuzakki' => $totalMuzakki,
                    'ratio' => $ratio,
                    'category' => $category,
                ],
                'districts' => $districts->map(fn (District $d) => [
                    'id' => $d->slug,
                    'name' => $d->name,
                    'subRegion' => $d->sub_region,
                    'mustahikCount' => (int) $d->base_mustahik_count,
                    'disbursedAmount' => (int) $d->base_disbursed_amount,
                    'muzakkiCount' => (int) $d->base_muzakki_count,
                    'allocationShare' => (int) $d->allocation_share,
                    'priorityStar' => (bool) $d->priority_star,
                    'leadProgram' => $d->lead_program,
                    'ashnafBreakdown' => $d->ashnaf_breakdown,
                ])->values(),
            ],
        ]);
    }
}
