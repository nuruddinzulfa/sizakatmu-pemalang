<?php

namespace App\Services;

use App\Models\BszCertificate;
use App\Models\ZakatTransaction;

class BszCertificateService
{
    public function issueForTransaction(ZakatTransaction $transaction): BszCertificate
    {
        if ($transaction->bszCertificate) {
            return $transaction->bszCertificate;
        }

        $year = now()->format('Y');
        $nextSeq = (BszCertificate::count() + 142);
        $serial = sprintf('BSZ-PML-%s-%05d', $year, $nextSeq);

        while (BszCertificate::where('serial_number', $serial)->exists()) {
            $nextSeq++;
            $serial = sprintf('BSZ-PML-%s-%05d', $year, $nextSeq);
        }

        return BszCertificate::create([
            'zakat_transaction_id' => $transaction->id,
            'serial_number' => $serial,
            'qr_hash' => hash('sha256', $serial . '|' . $transaction->order_id . '|' . $transaction->amount),
            'issued_at' => now(),
        ]);
    }

    public function formatRecord(BszCertificate $certificate): array
    {
        $tx = $certificate->transaction;
        $typeLabels = [
            'profesi' => 'Zakat Profesi',
            'maal' => 'Zakat Maal',
            'perdagangan' => 'Zakat Perdagangan',
            'pertanian' => 'Zakat Pertanian Pemalang',
            'fitrah' => 'Zakat Fitrah',
        ];

        return [
            'serial' => $certificate->serial_number,
            'qrHash' => $certificate->qr_hash,
            'muzakkiName' => $tx->muzakki_name,
            'district' => $tx->district?->name ?? 'Pemalang',
            'zakatType' => $typeLabels[$tx->zakat_type] ?? ucfirst($tx->zakat_type),
            'amount' => (int) $tx->amount,
            'paymentMethod' => $tx->payment_method,
            'date' => $certificate->issued_at?->timezone('Asia/Jakarta')->format('d M Y · H:i') . ' WIB',
            'status' => $tx->distribution_status === 'distributed' ? 'Tersalurkan' : 'Terkumpul',
            'allocatedTo' => $tx->allocated_to ?? 'Dana terhimpun siap dialokasikan ke 8 Ashnaf',
            'pdfUrl' => url('/api/v1/bsz/' . $certificate->serial_number . '/pdf'),
        ];
    }

    /**
     * Deterministic 15x15 SVG QR-style verification matrix embedded cleanly into DomPDF.
     */
    public function buildSvgMatrixDataUri(string $serial): string
    {
        $hash = crc32($serial);
        $size = 15;
        $rects = '<rect width="15" height="15" fill="#FFFFFF"/>';

        for ($r = 0; $r < $size; $r++) {
            for ($c = 0; $c < $size; $c++) {
                $topLeft = $r < 4 && $c < 4;
                $topRight = $r < 4 && $c >= $size - 4;
                $bottomLeft = $r >= $size - 4 && $c < 4;
                $draw = false;

                if ($topLeft || $topRight || $bottomLeft) {
                    $lr = $r < 4 ? $r : $r - ($size - 4);
                    $lc = $c < 4 ? $c : $c - ($size - 4);
                    $isBorder = $lr === 0 || $lr === 3 || $lc === 0 || $lc === 3;
                    $isCenter = ($lr === 1 || $lr === 2) && ($lc === 1 || $lc === 2);
                    $draw = $isBorder || $isCenter;
                } else {
                    $seed = abs(($hash ^ (($r * 31) + ($c * 17))) * 2654435761);
                    $draw = ($seed % 3) !== 0;
                }

                if ($draw) {
                    $fill = ($r === 7 && $c === 7) ? '#EA580C' : '#18181B';
                    $rects .= "<rect x=\"{$c}\" y=\"{$r}\" width=\"1\" height=\"1\" fill=\"{$fill}\"/>";
                }
            }
        }

        $svg = "<svg xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"0 0 15 15\" width=\"110\" height=\"110\" shape-rendering=\"crispEdges\">{$rects}</svg>";

        return 'data:image/svg+xml;base64,' . base64_encode($svg);
    }
}
