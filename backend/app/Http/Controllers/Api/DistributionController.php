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
        $items = Distribution::with(['mustahik.district', 'batch', 'amil'])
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
                'amilId' => $d->amil_id,
                'amilName' => $d->amil?->name ?? 'Petugas Lazismu Pemalang',
                'amilEmail' => $d->amil?->email,
                'amilRole' => $d->amil?->role,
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
        $actor = $request->user();

        try {
            $result = $this->distributionService->confirmDisbursement(
                $mustahik,
                $validated['field_note'],
                $validated['proof_photo_url'] ?? null,
                $actor?->id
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
                'Serah terima untuk %s (Kec. %s) berhasil dicatat atas nama %s.',
                $result['mustahik']->full_name,
                $result['mustahik']->district->name,
                $actor?->name ?? 'Petugas Lazismu'
            ),
            'data' => $result,
        ], 201);
    }

    public function destroy(Request $request, Distribution $distribution): JsonResponse
    {
        $actor = $request->user();
        if ($actor && $actor->role !== 'admin' && $distribution->amil_id !== $actor->id) {
            return response()->json([
                'status' => 'forbidden',
                'message' => 'Akses ditolak. Amil hanya dapat membatalkan catatan penyaluran atas namanya sendiri. Hubungi Admin Zakat untuk koreksi lintas petugas.',
            ], 403);
        }

        $result = $this->distributionService->revertDisbursement($distribution);

        return response()->json([
            'status' => 'ok',
            'message' => 'Data penyaluran berhasil dibatalkan dan statistik 14 Kecamatan & ACR langsung disesuaikan.',
            'data' => $result,
        ]);
    }
}
