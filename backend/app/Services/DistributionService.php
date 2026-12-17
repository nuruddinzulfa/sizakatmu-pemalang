<?php

namespace App\Services;

use App\Models\Distribution;
use App\Models\DistributionBatch;
use App\Models\Mustahik;
use App\Models\ZakatTransaction;
use Illuminate\Support\Facades\DB;
use InvalidArgumentException;

class DistributionService
{
    /**
     * Confirm field handover by Amil with mandatory 8-Ashnaf compliance check.
     */
    public function confirmDisbursement(
        Mustahik $mustahik,
        string $fieldNote,
        ?string $proofPhotoUrl = null,
        ?int $amilId = null
    ): array {
        if (! in_array($mustahik->ashnaf_category, Mustahik::VALID_ASHNAF, true)) {
            throw new InvalidArgumentException('Kategori mustahik tidak termasuk 8 Ashnaf yang sah.');
        }

        if ($mustahik->status === 'Tersalurkan') {
            throw new InvalidArgumentException('Mustahik ini sudah berstatus Tersalurkan.');
        }

        return DB::transaction(function () use ($mustahik, $fieldNote, $proofPhotoUrl, $amilId) {
            $mustahik->load('district');

            $batch = DistributionBatch::create([
                'batch_code' => 'BCH-PML-' . now()->format('Ymd-His') . '-' . $mustahik->id,
                'title' => sprintf('Penyaluran %s - Kec. %s', $mustahik->ashnaf_category, $mustahik->district->name),
                'total_amount' => $mustahik->recommended_grant,
                'status' => 'completed',
            ]);

            $distribution = Distribution::create([
                'batch_id' => $batch->id,
                'mustahik_id' => $mustahik->id,
                'amil_id' => $amilId,
                'amount' => $mustahik->recommended_grant,
                'proof_photo_url' => $proofPhotoUrl,
                'field_note' => $fieldNote,
                'status' => 'distributed',
                'distributed_at' => now(),
            ]);

            $mustahik->update([
                'status' => 'Tersalurkan',
                'disbursed_note' => $fieldNote,
            ]);

            // Link and update the oldest paid & collected muzakki transaction for fund tracking
            $trackedTx = ZakatTransaction::where('payment_status', 'paid')
                ->where('distribution_status', 'collected')
                ->orderBy('paid_at')
                ->first();

            if ($trackedTx) {
                $trackedTx->update([
                    'distribution_status' => 'distributed',
                    'allocated_to' => sprintf(
                        'Penyaluran Ashnaf %s (Kec. %s)',
                        $mustahik->ashnaf_category,
                        $mustahik->district->name
                    ),
                ]);
                $batch->zakatTransactions()->attach($trackedTx->id);
            }

            return [
                'distribution' => $distribution,
                'mustahik' => $mustahik->fresh(['district']),
                'updated_transaction_serial' => $trackedTx?->bszCertificate?->serial_number,
            ];
        });
    }

    /**
     * Revert/cancel a disbursement so CRUD deletions reflect cleanly on 14-district totals and ACR.
     */
    public function revertDisbursement(Distribution $distribution): array
    {
        return DB::transaction(function () use ($distribution) {
            $mustahik = $distribution->mustahik;
            $batch = $distribution->batch;

            if ($batch && $batch->batch_code !== 'BCH-PML-2026-INIT') {
                foreach ($batch->zakatTransactions as $tx) {
                    $tx->update([
                        'distribution_status' => 'collected',
                        'allocated_to' => 'Dana terhimpun siap dialokasikan sesuai SPK SAW',
                    ]);
                }
                $batch->zakatTransactions()->detach();
            }

            $distribution->delete();

            if ($mustahik) {
                $stillDistributed = $mustahik->distributions()->where('status', 'distributed')->exists();
                if (! $stillDistributed) {
                    $mustahik->update([
                        'status' => 'Siap Salur',
                        'disbursed_note' => '',
                    ]);
                }
            }

            return [
                'mustahik_code' => $mustahik?->code,
            ];
        });
    }
}
