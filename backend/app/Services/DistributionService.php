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
        ?string $proofPhotoUrl = null
    ): array {
        if (! in_array($mustahik->ashnaf_category, Mustahik::VALID_ASHNAF, true)) {
            throw new InvalidArgumentException('Kategori mustahik tidak termasuk 8 Ashnaf yang sah.');
        }

        if ($mustahik->status === 'Tersalurkan') {
            throw new InvalidArgumentException('Mustahik ini sudah berstatus Tersalurkan.');
        }

        return DB::transaction(function () use ($mustahik, $fieldNote, $proofPhotoUrl) {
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

            $district = $mustahik->district;
            $district->update([
                'base_mustahik_count' => $district->base_mustahik_count + 1,
                'base_disbursed_amount' => $district->base_disbursed_amount + $mustahik->recommended_grant,
                'allocation_share' => min(99, $district->allocation_share + 2),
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
                        '%s (Kec. %s, Ashnaf %s)',
                        $mustahik->full_name,
                        $district->name,
                        $mustahik->ashnaf_category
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
}
