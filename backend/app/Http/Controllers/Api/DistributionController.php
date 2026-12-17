<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Distribution;
use App\Models\Mustahik;
use App\Services\DistributionService;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use InvalidArgumentException;

class DistributionController extends Controller
{
    public function __construct(private readonly DistributionService $distributionService) {}

    public function index(): JsonResponse
    {
        $items = Distribution::with(['mustahik.district', 'batch'])
            ->latest('distributed_at')
            ->get()
            ->map(fn (Distribution $d) => [
                'id' => $d->id,
                'batchCode' => $d->batch?->batch_code,
                'mustahikCode' => $d->mustahik?->code,
                'mustahikName' => $d->mustahik?->full_name,
                'ashnaf' => $d->mustahik?->ashnaf_category,
                'districtId' => $d->mustahik?->district?->slug,
                'districtName' => $d->mustahik?->district?->name,
                'amount' => (int) $d->amount,
                'fieldNote' => $d->field_note,
                'status' => $d->status,
                'distributedAt' => $d->distributed_at?->timezone('Asia/Jakarta')->format('d M Y · H:i') . ' WIB',
            ])
            ->values();

        return response()->json([
            'status' => 'ok',
            'data' => $items,
        ]);
    }

    public function confirm(Request $request): JsonResponse
    {
        $validated = $request->validate([
            'mustahik_code' => 'required|string|exists:mustahiks,code',
            'field_note' => 'required|string|max:500',
            'proof_photo_url' => 'nullable|string|max:255',
        ]);

        $mustahik = Mustahik::where('code', $validated['mustahik_code'])->firstOrFail();

        try {
            $result = $this->distributionService->confirmDisbursement(
                $mustahik,
                $validated['field_note'],
                $validated['proof_photo_url'] ?? null,
                $request->user()?->id
            );
        } catch (InvalidArgumentException $e) {
            return response()->json([
                'status' => 'error',
                'message' => $e->getMessage(),
            ], 422);
        }

        return response()->json([
            'status' => 'ok',
            'message' => sprintf(
                'Serah terima untuk %s (Kec. %s) berhasil dicatat.',
                $result['mustahik']->full_name,
                $result['mustahik']->district->name
            ),
            'data' => $result,
        ], 201);
    }

    public function destroy(Distribution $distribution): JsonResponse
    {
        $result = $this->distributionService->revertDisbursement($distribution);

        return response()->json([
            'status' => 'ok',
            'message' => 'Data penyaluran berhasil dibatalkan dan statistik 14 Kecamatan & ACR langsung disesuaikan.',
            'data' => $result,
        ]);
    }
}
