<?php

namespace Database\Seeders;

use App\Models\BszCertificate;
use App\Models\District;
use App\Models\Mustahik;
use App\Models\MustahikSurvey;
use App\Models\User;
use App\Models\ZakatTransaction;
use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\Hash;

class DemoDataSeeder extends Seeder
{
    public function run(): void
    {
        // Seed demo Admin Zakat & Amil Lapangan accounts
        User::updateOrCreate(
            ['email' => 'admin@lazismupemalang.org'],
            [
                'name' => 'Admin Zakat Lazismu Pemalang',
                'role' => 'admin',
                'password' => Hash::make('lazismu2026'),
            ]
        );

        User::updateOrCreate(
            ['email' => 'amil@lazismupemalang.org'],
            [
                'name' => 'Amil Lapangan Pemalang',
                'role' => 'amil',
                'password' => Hash::make('lazismu2026'),
            ]
        );

        $districts = District::all()->keyBy('slug');

        $mustahiks = [
            [
                'code' => 'MST-001',
                'full_name' => 'Mbah Karsinah (74 th)',
                'district_slug' => 'belik',
                'ashnaf_category' => 'Fakir',
                'c1_income' => 350000,
                'c2_dependents' => 3,
                'c3_house' => 1,
                'c4_vulnerable' => 5,
                'c5_urgency' => 5,
                'recommended_grant' => 1500000,
                'status' => 'Siap Salur',
                'disbursed_note' => '',
            ],
            [
                'code' => 'MST-002',
                'full_name' => 'Bapak Slamet Riyadi',
                'district_slug' => 'ulujami',
                'ashnaf_category' => 'Miskin',
                'c1_income' => 650000,
                'c2_dependents' => 5,
                'c3_house' => 2,
                'c4_vulnerable' => 4,
                'c5_urgency' => 5,
                'recommended_grant' => 1350000,
                'status' => 'Siap Salur',
                'disbursed_note' => '',
            ],
            [
                'code' => 'MST-003',
                'full_name' => 'Ibu Siti Aminah',
                'district_slug' => 'watukumpul',
                'ashnaf_category' => 'Fakir',
                'c1_income' => 420000,
                'c2_dependents' => 4,
                'c3_house' => 2,
                'c4_vulnerable' => 4,
                'c5_urgency' => 4,
                'recommended_grant' => 1400000,
                'status' => 'Siap Salur',
                'disbursed_note' => '',
            ],
            [
                'code' => 'MST-004',
                'full_name' => 'Sdr. Hendra Wijaya',
                'district_slug' => 'pemalang',
                'ashnaf_category' => 'Muallaf',
                'c1_income' => 850000,
                'c2_dependents' => 3,
                'c3_house' => 3,
                'c4_vulnerable' => 3,
                'c5_urgency' => 4,
                'recommended_grant' => 1200000,
                'status' => 'Siap Salur',
                'disbursed_note' => '',
            ],
            [
                'code' => 'MST-005',
                'full_name' => 'Ibu Rumiyati',
                'district_slug' => 'comal',
                'ashnaf_category' => 'Gharimin',
                'c1_income' => 950000,
                'c2_dependents' => 4,
                'c3_house' => 3,
                'c4_vulnerable' => 3,
                'c5_urgency' => 4,
                'recommended_grant' => 1250000,
                'status' => 'Siap Salur',
                'disbursed_note' => '',
            ],
            [
                'code' => 'MST-006',
                'full_name' => 'Ustadz Ahmad Fauzi',
                'district_slug' => 'moga',
                'ashnaf_category' => 'Fisabilillah',
                'c1_income' => 1100000,
                'c2_dependents' => 4,
                'c3_house' => 3,
                'c4_vulnerable' => 2,
                'c5_urgency' => 3,
                'recommended_grant' => 1000000,
                'status' => 'Siap Salur',
                'disbursed_note' => '',
            ],
            [
                'code' => 'MST-007',
                'full_name' => 'Ananda Fajar Pratama',
                'district_slug' => 'pulosari',
                'ashnaf_category' => 'Ibnu Sabil',
                'c1_income' => 750000,
                'c2_dependents' => 2,
                'c3_house' => 3,
                'c4_vulnerable' => 3,
                'c5_urgency' => 4,
                'recommended_grant' => 950000,
                'status' => 'Tersalurkan',
                'disbursed_note' => 'Bantuan biaya pendidikan & transportasi santri pelosok.',
            ],
            [
                'code' => 'MST-008',
                'full_name' => 'Sdr. Darto (Advokasi Pekerja)',
                'district_slug' => 'petarukan',
                'ashnaf_category' => 'Riqab',
                'c1_income' => 700000,
                'c2_dependents' => 3,
                'c3_house' => 2,
                'c4_vulnerable' => 3,
                'c5_urgency' => 3,
                'recommended_grant' => 1100000,
                'status' => 'Tersalurkan',
                'disbursed_note' => 'Pembebasan tanggungan kerja & modal usaha mandiri.',
            ],
        ];

        foreach ($mustahiks as $row) {
            $district = $districts[$row['district_slug']] ?? null;
            if (! $district) {
                continue;
            }

            $mustahik = Mustahik::updateOrCreate(
                ['code' => $row['code']],
                [
                    'district_id' => $district->id,
                    'full_name' => $row['full_name'],
                    'nik_masked' => '3327****' . substr($row['code'], -3) . '1',
                    'ashnaf_category' => $row['ashnaf_category'],
                    'recommended_grant' => $row['recommended_grant'],
                    'status' => $row['status'],
                    'disbursed_note' => $row['disbursed_note'],
                ]
            );

            MustahikSurvey::updateOrCreate(
                ['mustahik_id' => $mustahik->id],
                [
                    'c1_income' => $row['c1_income'],
                    'c2_dependents' => $row['c2_dependents'],
                    'c3_house' => $row['c3_house'],
                    'c4_vulnerable' => $row['c4_vulnerable'],
                    'c5_urgency' => $row['c5_urgency'],
                    'surveyed_at' => now(),
                ]
            );
        }

        // Seed 2 initial BSZ transactions matching frontend
        $pemalang = $districts['pemalang'] ?? null;
        $taman = $districts['taman'] ?? null;

        if ($pemalang) {
            $tx1 = ZakatTransaction::updateOrCreate(
                ['order_id' => 'ZKT-PML-2026-00142'],
                [
                    'district_id' => $pemalang->id,
                    'muzakki_name' => 'H. Budi Santoso, S.T.',
                    'zakat_type' => 'profesi',
                    'amount' => 450000,
                    'payment_method' => 'QRIS Lazismu Pemalang',
                    'payment_status' => 'paid',
                    'distribution_status' => 'distributed',
                    'allocated_to' => 'Mbah Karsinah (Kec. Belik, Ashnaf Fakir)',
                    'paid_at' => now()->subDays(2),
                ]
            );

            BszCertificate::updateOrCreate(
                ['serial_number' => 'BSZ-PML-2026-00142'],
                [
                    'zakat_transaction_id' => $tx1->id,
                    'qr_hash' => hash('sha256', 'BSZ-PML-2026-00142'),
                    'issued_at' => now()->subDays(2),
                ]
            );
        }

        if ($taman) {
            $tx2 = ZakatTransaction::updateOrCreate(
                ['order_id' => 'ZKT-PML-2026-00143'],
                [
                    'district_id' => $taman->id,
                    'muzakki_name' => 'dr. Ratna Kusumawardhani',
                    'zakat_type' => 'maal',
                    'amount' => 3750000,
                    'payment_method' => 'BSI Virtual Account',
                    'payment_status' => 'paid',
                    'distribution_status' => 'collected',
                    'allocated_to' => 'Menunggu batch penyaluran Sub Selatan',
                    'paid_at' => now()->subDay(),
                ]
            );

            BszCertificate::updateOrCreate(
                ['serial_number' => 'BSZ-PML-2026-00143'],
                [
                    'zakat_transaction_id' => $tx2->id,
                    'qr_hash' => hash('sha256', 'BSZ-PML-2026-00143'),
                    'issued_at' => now()->subDay(),
                ]
            );
        }
    }
}
