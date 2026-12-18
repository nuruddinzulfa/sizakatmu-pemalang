<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Distribution;
use App\Models\District;
use App\Models\Mustahik;
use App\Models\ZakatTransaction;
use Illuminate\Http\JsonResponse;

class TransparencyController extends Controller
{
    /**
     * 100% live database aggregation for all 14 districts of Kabupaten Pemalang and ACR.
     * Zero hardcoded base numbers — every CRUD add/edit/delete reflects immediately.
     */
    public function summary(): JsonResponse
    {
        $districts = District::with(['mustahiks.distributions', 'zakatTransactions'])
            ->orderBy('id')
            ->get();

        $totalCollected = (int) ZakatTransaction::where('payment_status', 'paid')->sum('amount');
        $totalMuzakki = (int) ZakatTransaction::where('payment_status', 'paid')->count();
        $totalDisbursed = (int) Distribution::where('status', 'distributed')->sum('amount');
        $totalDistributedCount = (int) Distribution::where('status', 'distributed')->count();
        $totalMustahikRegistered = (int) Mustahik::count();

        $ratio = $totalCollected > 0
            ? min(100.0, round(($totalDisbursed / $totalCollected) * 100, 1))
            : 0.0;

        $category = 'Highly Effective (ZCP Standard)';
        if ($ratio < 70) {
            $category = 'Below Optimal';
        } elseif ($ratio < 85) {
            $category = 'Effective';
        }

        // Reuse the same qualifying transactions and distributions as the regional totals.
        $monthly = [];
        $districtPayloads = $districts->map(function (District $d) use (&$monthly) {
            $paidTx = $d->zakatTransactions->where('payment_status', 'paid');
            $collectedAmount = (int) $paidTx->sum('amount');
            $muzakkiCount = (int) $paidTx->count();

            $mustahiks = $d->mustahiks;
            $distributedRows = $mustahiks->flatMap->distributions->where('status', 'distributed');
            $disbursedAmount = (int) $distributedRows->sum('amount');
            foreach ($paidTx as $payment) {
                $this->addMonthlyAmount($monthly, $payment->paid_at, 'collected', (int) $payment->amount);
            }
            foreach ($distributedRows as $distribution) {
                $this->addMonthlyAmount($monthly, $distribution->distributed_at, 'disbursed', (int) $distribution->amount);
            }

            $distributedCount = (int) $mustahiks->where('status', 'Tersalurkan')->count();
            $readyCount = (int) $mustahiks->where('status', 'Siap Salur')->count();
            $mustahikCount = (int) $mustahiks->count();

            $ashnafGroups = $mustahiks
                ->groupBy('ashnaf_category')
                ->map(fn ($group, $ashnaf) => "{$ashnaf} {$group->count()}")
                ->values()
                ->implode(' · ');

            // Exact real-time disbursement completion ratio per district (distributed / registered mustahik)
            $allocationShare = $mustahikCount > 0
                ? (int) round(($distributedCount / $mustahikCount) * 100)
                : 0;

            return [
                'id' => $d->slug,
                'name' => $d->name,
                'subRegion' => $d->sub_region,
                'mustahikCount' => $mustahikCount,
                'distributedCount' => $distributedCount,
                'readyCount' => $readyCount,
                'disbursedAmount' => $disbursedAmount,
                'collectedAmount' => $collectedAmount,
                'muzakkiCount' => $muzakkiCount,
                'allocationShare' => $allocationShare,
                'priorityStar' => $readyCount > 0 || $d->priority_star,
                'leadProgram' => $d->lead_program,
                'ashnafBreakdown' => $ashnafGroups ?: 'Belum ada mustahik terdaftar di kecamatan ini',
            ];
        })->values();

        $subRegions = collect(['Timur', 'Tengah', 'Selatan'])->map(function (string $region) use ($districtPayloads) {
            $items = $districtPayloads->where('subRegion', $region);
            return [
                'name' => $region,
                'districtCount' => $items->count(),
                'disbursedAmount' => (int) $items->sum('disbursedAmount'),
                'collectedAmount' => (int) $items->sum('collectedAmount'),
                'mustahikCount' => (int) $items->sum('mustahikCount'),
                'distributedCount' => (int) $items->sum('distributedCount'),
            ];
        })->values();

        // Anonymized recent distributions for public /pemalang audit ledger (NEVER exposes Mustahik personal names)
        $recentPublicDistributions = Distribution::with(['mustahik.district'])
            ->where('status', 'distributed')
            ->latest('distributed_at')
            ->limit(20)
            ->get()
            ->map(fn (Distribution $dist) => [
                'id' => $dist->id,
                'districtId' => $dist->mustahik?->district?->slug ?? '',
                'districtName' => $dist->mustahik?->district?->name ?? '',
                'subRegion' => $dist->mustahik?->district?->sub_region ?? '',
                'ashnaf' => $dist->mustahik?->ashnaf_category ?? '',
                'amount' => (int) $dist->amount,
                'fieldNote' => $dist->field_note ?? 'Penyaluran zakat terverifikasi amil lapangan.',
                'distributedAt' => $dist->distributed_at?->timezone('Asia/Jakarta')->format('d M Y') ?? '',
            ])
            ->values();

        ksort($monthly);

        return response()->json([
            'status' => 'ok',
            'data' => [
                'monthly' => array_values($monthly),
                'acr' => [
                    'totalCollected' => $totalCollected,
                    'totalDisbursed' => $totalDisbursed,
                    'totalMustahik' => $totalMustahikRegistered,
                    'totalDistributedMustahik' => $totalDistributedCount,
                    'totalMuzakki' => $totalMuzakki,
                    'ratio' => $ratio,
                    'category' => $category,
                ],
                'subRegions' => $subRegions,
                'districts' => $districtPayloads,
                'recentDistributions' => $recentPublicDistributions,
            ],
        ]);
    }

    private function addMonthlyAmount(
        array &$monthly,
        ?\DateTimeInterface $date,
        string $metric,
        int $amount
    ): void {
        if ($date === null) {
            return;
        }

        $period = \DateTimeImmutable::createFromInterface($date)
            ->setTimezone(new \DateTimeZone('Asia/Jakarta'))
            ->format('Y-m');
        $monthly[$period] ??= ['period' => $period, 'collected' => 0, 'disbursed' => 0];
        $monthly[$period][$metric] += $amount;
    }
}
