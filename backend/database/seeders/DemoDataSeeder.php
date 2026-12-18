<?php

namespace Database\Seeders;

use App\Models\BszCertificate;
use App\Models\Distribution;
use App\Models\DistributionBatch;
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
        // Seed Admin Utama, 3 Amil Lapangan individual (per Sub-Wilayah), and demo Muzakki
        User::updateOrCreate(
            ['email' => 'admin@lazismupemalang.org'],
            [
                'name' => 'Admin Zakat Lazismu Pemalang',
                'role' => 'admin',
                'password' => Hash::make('lazismu2026'),
            ]
        );

        $amilTengah = User::updateOrCreate(
            ['email' => 'amil@lazismupemalang.org'],
            [
                'name' => 'Ustadz Fauzan Hakim (Amil Sub Tengah)',
                'role' => 'amil',
                'password' => Hash::make('lazismu2026'),
            ]
        );

        $amilTimur = User::updateOrCreate(
            ['email' => 'amil.timur@lazismupemalang.org'],
            [
                'name' => 'Siti Rahmawati (Amil Sub Timur)',
                'role' => 'amil',
                'password' => Hash::make('lazismu2026'),
            ]
        );

        $amilSelatan = User::updateOrCreate(
            ['email' => 'amil.selatan@lazismupemalang.org'],
            [
                'name' => 'Ahmad Riyanto (Amil Sub Selatan)',
                'role' => 'amil',
                'password' => Hash::make('lazismu2026'),
            ]
        );

        $amilByRegion = [
            'Timur' => $amilTimur->id,
            'Tengah' => $amilTengah->id,
            'Selatan' => $amilSelatan->id,
        ];

        $demoMuzakki = User::updateOrCreate(
            ['email' => 'muzakki@lazismupemalang.org'],
            [
                'name' => 'H. Budi Santoso, S.T.',
                'role' => 'muzakki',
                'password' => Hash::make('lazismu2026'),
            ]
        );

        $districts = District::all()->keyBy('slug');

        // 14 real Mustahik across 14 districts of Kabupaten Pemalang (6 Siap Salur + 8 Tersalurkan)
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
                'recommended_grant' => 1850000,
                'status' => 'Tersalurkan',
                'disbursed_note' => 'Bantuan biaya pendidikan & transportasi santri pelosok Pulosari.',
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
                'recommended_grant' => 2100000,
                'status' => 'Tersalurkan',
                'disbursed_note' => 'Pembebasan tanggungan kerja & modal usaha mandiri Petarukan.',
            ],
            [
                'code' => 'MST-009',
                'full_name' => 'Bapak Kasmadi (Petani)',
                'district_slug' => 'ampelgading',
                'ashnaf_category' => 'Miskin',
                'c1_income' => 600000,
                'c2_dependents' => 4,
                'c3_house' => 2,
                'c4_vulnerable' => 4,
                'c5_urgency' => 4,
                'recommended_grant' => 2250000,
                'status' => 'Tersalurkan',
                'disbursed_note' => 'Bantuan ketahanan pangan & benih padi kelompok tani Ampelgading.',
            ],
            [
                'code' => 'MST-010',
                'full_name' => 'Mbah Suminah (70 th)',
                'district_slug' => 'bodeh',
                'ashnaf_category' => 'Fakir',
                'c1_income' => 380000,
                'c2_dependents' => 2,
                'c3_house' => 1,
                'c4_vulnerable' => 5,
                'c5_urgency' => 4,
                'recommended_grant' => 2400000,
                'status' => 'Tersalurkan',
                'disbursed_note' => 'Program bedah rumah layak huni & sembako lansia Kecamatan Bodeh.',
            ],
            [
                'code' => 'MST-011',
                'full_name' => 'Ibu Sri Wahyuni',
                'district_slug' => 'taman',
                'ashnaf_category' => 'Gharimin',
                'c1_income' => 880000,
                'c2_dependents' => 4,
                'c3_house' => 2,
                'c4_vulnerable' => 3,
                'c5_urgency' => 4,
                'recommended_grant' => 2650000,
                'status' => 'Tersalurkan',
                'disbursed_note' => 'Bantuan gerobak usaha mikro & pemulihan modal keluarga Taman.',
            ],
            [
                'code' => 'MST-012',
                'full_name' => 'Keluarga Bapak Tarjuki',
                'district_slug' => 'randudongkal',
                'ashnaf_category' => 'Miskin',
                'c1_income' => 550000,
                'c2_dependents' => 5,
                'c3_house' => 2,
                'c4_vulnerable' => 4,
                'c5_urgency' => 5,
                'recommended_grant' => 2450000,
                'status' => 'Tersalurkan',
                'disbursed_note' => 'Distribusi paket logistik selatan & modal tani tadah hujan Randudongkal.',
            ],
            [
                'code' => 'MST-013',
                'full_name' => 'Ibu Rasmini',
                'district_slug' => 'bantarbolang',
                'ashnaf_category' => 'Fakir',
                'c1_income' => 450000,
                'c2_dependents' => 3,
                'c3_house' => 2,
                'c4_vulnerable' => 4,
                'c5_urgency' => 4,
                'recommended_grant' => 2300000,
                'status' => 'Tersalurkan',
                'disbursed_note' => 'Santunan keluarga prasejahtera & dukungan kesehatan Bantarbolang.',
            ],
            [
                'code' => 'MST-014',
                'full_name' => 'Bapak Supardi',
                'district_slug' => 'warungpring',
                'ashnaf_category' => 'Fisabilillah',
                'c1_income' => 920000,
                'c2_dependents' => 3,
                'c3_house' => 3,
                'c4_vulnerable' => 2,
                'c5_urgency' => 3,
                'recommended_grant' => 2050000,
                'status' => 'Tersalurkan',
                'disbursed_note' => 'Insentif guru ngaji TPQ & paket sembako Kecamatan Warungpring.',
            ],
        ];

        $initialBatch = DistributionBatch::updateOrCreate(
            ['batch_code' => 'BCH-PML-2026-INIT'],
            [
                'title' => 'Batch Penyaluran Awal 2026 Lazismu Kabupaten Pemalang',
                'total_amount' => 18050000,
                'status' => 'completed',
            ]
        );

        foreach ($mustahiks as $idx => $row) {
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
                    'surveyed_at' => now()->subDays(5),
                ]
            );

            if ($row['status'] === 'Tersalurkan') {
                Distribution::updateOrCreate(
                    ['mustahik_id' => $mustahik->id],
                    [
                        'batch_id' => $initialBatch->id,
                        'amil_id' => $amilByRegion[$district->sub_region] ?? $amilTengah->id,
                        'amount' => $row['recommended_grant'],
                        'field_note' => $row['disbursed_note'],
                        'status' => 'distributed',
                        'distributed_at' => now()->subDays(max(1, 10 - $idx)),
                    ]
                );
            }
        }

        // Seed 8 real paid Zakat Transactions (Total Collected = Rp 20.500.000 -> live ACR = 88.0%)
        $transactions = [
            [
                'order_id' => 'ZKT-PML-2026-00142',
                'serial' => 'BSZ-PML-2026-00142',
                'user_id' => $demoMuzakki->id,
                'district_slug' => 'pemalang',
                'muzakki_name' => 'H. Budi Santoso, S.T.',
                'zakat_type' => 'profesi',
                'amount' => 1450000,
                'payment_method' => 'QRIS Lazismu Pemalang',
                'distribution_status' => 'distributed',
                'allocated_to' => 'Program Bedah Rumah & Sembako (Kec. Bodeh, Ashnaf Fakir)',
                'days_ago' => 6,
            ],
            [
                'order_id' => 'ZKT-PML-2026-00143',
                'serial' => 'BSZ-PML-2026-00143',
                'user_id' => null,
                'district_slug' => 'taman',
                'muzakki_name' => 'dr. Ratna Kusumawardhani',
                'zakat_type' => 'maal',
                'amount' => 3750000,
                'payment_method' => 'BSI Virtual Account',
                'distribution_status' => 'collected',
                'allocated_to' => 'Menunggu batch penyaluran prioritas SPK SAW',
                'days_ago' => 1,
            ],
            [
                'order_id' => 'ZKT-PML-2026-00144',
                'serial' => 'BSZ-PML-2026-00144',
                'user_id' => $demoMuzakki->id,
                'district_slug' => 'pemalang',
                'muzakki_name' => 'H. Budi Santoso, S.T.',
                'zakat_type' => 'fitrah',
                'amount' => 250000,
                'payment_method' => 'QRIS Lazismu Pemalang',
                'distribution_status' => 'distributed',
                'allocated_to' => 'Distribusi Beras Fitrah (Kec. Petarukan, Ashnaf Riqab)',
                'days_ago' => 5,
            ],
            [
                'order_id' => 'ZKT-PML-2026-00145',
                'serial' => 'BSZ-PML-2026-00145',
                'user_id' => null,
                'district_slug' => 'comal',
                'muzakki_name' => 'CV. Surya Textile Comal',
                'zakat_type' => 'perdagangan',
                'amount' => 4500000,
                'payment_method' => 'Bank Jateng Syariah',
                'distribution_status' => 'distributed',
                'allocated_to' => 'Modal Usaha Mikro & Tani (Kec. Taman & Ampelgading)',
                'days_ago' => 4,
            ],
            [
                'order_id' => 'ZKT-PML-2026-00146',
                'serial' => 'BSZ-PML-2026-00146',
                'user_id' => null,
                'district_slug' => 'randudongkal',
                'muzakki_name' => 'H. Ahmad Subarkah',
                'zakat_type' => 'pertanian',
                'amount' => 2850000,
                'payment_method' => 'BSI Virtual Account',
                'distribution_status' => 'distributed',
                'allocated_to' => 'Hub Logistik Selatan (Kec. Randudongkal, Ashnaf Miskin)',
                'days_ago' => 4,
            ],
            [
                'order_id' => 'ZKT-PML-2026-00147',
                'serial' => 'BSZ-PML-2026-00147',
                'user_id' => null,
                'district_slug' => 'petarukan',
                'muzakki_name' => 'Keluarga H. Mahmudin',
                'zakat_type' => 'maal',
                'amount' => 3200000,
                'payment_method' => 'BSI Virtual Account',
                'distribution_status' => 'distributed',
                'allocated_to' => 'Santunan Prasejahtera (Kec. Bantarbolang, Ashnaf Fakir)',
                'days_ago' => 3,
            ],
            [
                'order_id' => 'ZKT-PML-2026-00148',
                'serial' => 'BSZ-PML-2026-00148',
                'user_id' => null,
                'district_slug' => 'ulujami',
                'muzakki_name' => 'Kelompok Nelayan Berkah Ulujami',
                'zakat_type' => 'perdagangan',
                'amount' => 2600000,
                'payment_method' => 'QRIS Lazismu Pemalang',
                'distribution_status' => 'distributed',
                'allocated_to' => 'Beasiswa Santri & Guru TPQ (Kec. Pulosari & Warungpring)',
                'days_ago' => 2,
            ],
            [
                'order_id' => 'ZKT-PML-2026-00149',
                'serial' => 'BSZ-PML-2026-00149',
                'user_id' => null,
                'district_slug' => 'belik',
                'muzakki_name' => 'Koperasi Tani Lereng Slamet',
                'zakat_type' => 'pertanian',
                'amount' => 1900000,
                'payment_method' => 'Bank Jateng Syariah',
                'distribution_status' => 'collected',
                'allocated_to' => 'Menunggu penyaluran prioritas Lereng Slamet',
                'days_ago' => 1,
            ],
        ];

        foreach ($transactions as $t) {
            $district = $districts[$t['district_slug']] ?? null;
            if (! $district) {
                continue;
            }

            $tx = ZakatTransaction::updateOrCreate(
                ['order_id' => $t['order_id']],
                [
                    'user_id' => $t['user_id'],
                    'district_id' => $district->id,
                    'muzakki_name' => $t['muzakki_name'],
                    'zakat_type' => $t['zakat_type'],
                    'amount' => $t['amount'],
                    'payment_method' => $t['payment_method'],
                    'payment_status' => 'paid',
                    'distribution_status' => $t['distribution_status'],
                    'allocated_to' => $t['allocated_to'],
                    'paid_at' => now()->subDays($t['days_ago']),
                ]
            );

            BszCertificate::updateOrCreate(
                ['serial_number' => $t['serial']],
                [
                    'zakat_transaction_id' => $tx->id,
                    'qr_hash' => hash('sha256', $t['serial']),
                    'issued_at' => now()->subDays($t['days_ago']),
                ]
            );
        }
    }
}
