<?php

namespace Database\Seeders;

use App\Models\DistributionStory;
use Illuminate\Database\Seeder;

class DistributionStorySeeder extends Seeder
{
    public function run(): void
    {
        $stories = [
            [
                'code' => '01',
                'ashnaf' => 'Fakir & Miskin',
                'region' => 'Ulujami · Comal',
                'amount_label' => 'Rp 81,4 Jt',
                'title' => 'Zakat Fitrah & Beras Lokal Pantura.',
                'description' => 'Penyerahan 4,2 ton beras panen petani Pemalang langsung ke keluarga pesisir utara sebelum takbir berkumandang.',
                'field_note' => 'Pengadaan beras dilakukan langsung dari kelompok tani lokal Pemalang sehingga manfaat zakat dirasakan sekaligus oleh petani dan mustahik pesisir.',
                'beneficiaries_count' => '322 Keluarga Penerima',
                'target_sub_region' => 'Timur',
                'image_url' => '/assets/images/lazismu-zakat-fitrah.jpg',
                'sort_order' => 1,
            ],
            [
                'code' => '02',
                'ashnaf' => 'Lansia & Yatim',
                'region' => 'Belik · Watukumpul',
                'amount_label' => 'Rp 87,3 Jt',
                'title' => 'Kado Ramadhan Pelosok Lereng Slamet.',
                'description' => 'Paket pangan bergizi dan santunan tunai untuk lansia serta anak yatim di wilayah pegunungan selatan Pemalang.',
                'field_note' => 'Prioritas penerima ditentukan melalui pemeringkatan SPK SAW dengan bobot tinggi pada indikator kelompok rentan (C4) dan urgensi pangan (C5).',
                'beneficiaries_count' => '342 Jiwa Lansia & Yatim',
                'target_sub_region' => 'Selatan',
                'image_url' => '/assets/images/lazismu-kado-ramadhan.jpg',
                'sort_order' => 2,
            ],
            [
                'code' => '03',
                'ashnaf' => 'Gharimin & Muallaf',
                'region' => 'Pemalang · Taman',
                'amount_label' => 'Rp 104,0 Jt',
                'title' => 'Modal Usaha Mikro & Pembinaan Muallaf.',
                'description' => 'Pemulihan ekonomi pedagang kecil serta penyerahan program pembinaan keluarga muallaf di pusat kota.',
                'field_note' => 'Bantuan bergulir tanpa bunga disertai pendampingan pembukuan sederhana serta pembinaan keislaman rutin di Muallaf Center Pemalang.',
                'beneficiaries_count' => '185 Pelaku Usaha & Muallaf',
                'target_sub_region' => 'Tengah',
                'image_url' => '/assets/images/lazismu-penyerahan-program.jpg',
                'sort_order' => 3,
            ],
            [
                'code' => '04',
                'ashnaf' => 'Fisabilillah · Ibnu Sabil',
                'region' => 'Randudongkal · Moga',
                'amount_label' => 'Rp 79,0 Jt',
                'title' => 'Distribusi Pangan Warga & Qurban.',
                'description' => 'Dukungan ketahanan pangan masyarakat desa dan penguatan program dakwah pedesaan di wilayah selatan.',
                'field_note' => 'Disalurkan berkala bersama amil lapangan dan kader ranting di wilayah selatan Kabupaten Pemalang.',
                'beneficiaries_count' => '214 Keluarga & Pengajar TPQ',
                'target_sub_region' => 'Selatan',
                'image_url' => '/assets/images/lazismu-qurban.jpg',
                'sort_order' => 4,
            ],
        ];

        foreach ($stories as $story) {
            DistributionStory::updateOrCreate(['code' => $story['code']], $story);
        }
    }
}
