<?php

namespace Database\Seeders;

use App\Models\SpkCriterion;
use Illuminate\Database\Seeder;

class SpkCriteriaSeeder extends Seeder
{
    public function run(): void
    {
        $criteria = [
            [
                'code' => 'C1',
                'name' => 'Penghasilan vs UMK Pemalang',
                'type' => 'cost',
                'weight' => 30,
                'description' => 'Skala 1-5 berdasarkan rasio penghasilan terhadap UMK Kab. Pemalang 2026 (Rp 2.433.254/bln).',
            ],
            [
                'code' => 'C2',
                'name' => 'Jumlah Tanggungan Keluarga',
                'type' => 'benefit',
                'weight' => 20,
                'description' => 'Semakin banyak jumlah tanggungan keluarga, semakin tinggi prioritas.',
            ],
            [
                'code' => 'C3',
                'name' => 'Kondisi Rumah & Aset',
                'type' => 'cost',
                'weight' => 20,
                'description' => 'Skor 1-5 kondisi fisik rumah; semakin rendah skor, semakin prioritas.',
            ],
            [
                'code' => 'C4',
                'name' => 'Kelompok Rentan',
                'type' => 'benefit',
                'weight' => 15,
                'description' => 'Skor 1-5 indikator lansia, disabilitas, yatim, atau kepala keluarga janda.',
            ],
            [
                'code' => 'C5',
                'name' => 'Urgensi & Riwayat Bantuan',
                'type' => 'benefit',
                'weight' => 15,
                'description' => 'Skor 1-5 tingkat urgensi dan prioritas bagi yang belum menerima bantuan.',
            ],
        ];

        foreach ($criteria as $item) {
            SpkCriterion::updateOrCreate(['code' => $item['code']], $item);
        }
    }
}
