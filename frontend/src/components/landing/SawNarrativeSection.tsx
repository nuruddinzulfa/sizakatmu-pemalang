import React from 'react';
import { handleSpotlightMove } from '../../lib/formatters';
import { SectionHeader } from '../ui/CommonUi';

const CRITERIA_NARRATIVES = [
  {
    code: 'C1',
    title: 'Penghasilan Keluarga',
    priority: 'Semakin rendah, semakin utama',
    narrative:
      'Amil mencatat rata-rata pendapatan bulanan keluarga. Rumah tangga dengan pemasukan paling kecil mendapat perhatian paling awal agar kebutuhan makan harian segera terbantu.',
  },
  {
    code: 'C2',
    title: 'Jumlah Tanggungan',
    priority: 'Semakin banyak, semakin utama',
    narrative:
      'Menghitung berapa banyak anggota keluarga yang bergantung pada pencari nafkah. Beban hidup yang lebih berat membuat keluarga tersebut lebih diprioritaskan.',
  },
  {
    code: 'C3',
    title: 'Kondisi Tempat Tinggal',
    priority: 'Semakin memprihatinkan, semakin utama',
    narrative:
      'Menilai kelayakan fisik rumah dari hasil kunjungan langsung, seperti kondisi lantai, dinding, atap, serta apakah rumah milik sendiri atau menumpang.',
  },
  {
    code: 'C4',
    title: 'Kelompok Rentan',
    priority: 'Ada lansia/yatim, semakin utama',
    narrative:
      'Memberi perlindungan ekstra bagi keluarga yang merawat lansia, penyandang disabilitas, anak yatim, atau ibu tunggal yang menjadi tulang punggung.',
  },
  {
    code: 'C5',
    title: 'Urgensi & Riwayat Bantuan',
    priority: 'Mendesak & belum dibantu, semakin utama',
    narrative:
      'Memastikan keluarga dalam keadaan paling darurat dan belum pernah menerima bantuan sebelumnya tidak terlewat dari antrean penyaluran zakat.',
  },
];

const WORKFLOW_STEPS = [
  {
    step: '01',
    title: 'Survei Langsung ke Rumah',
    desc: 'Amil lapangan mengunjungi calon penerima dari delapan golongan ashnaf untuk mencatat kondisi ekonomi, tanggungan, rumah, kerentanan, dan urgensi secara faktual.',
  },
  {
    step: '02',
    title: 'Penyetaraan Ukuran Penilaian',
    desc: 'Karena lima kondisi tersebut berbeda satuannya (rupiah, jumlah anggota keluarga, hingga kondisi rumah), sistem menyetarakan semuanya agar bisa dibandingkan secara adil.',
  },
  {
    step: '03',
    title: 'Penyesuaian Bobot Kebijakan',
    desc: 'Setiap faktor diberi porsi pengaruh sesuai amanah syariah dan prioritas lembaga, sehingga faktor kerentanan ekonomi dan lansia mendapat perhatian lebih kuat.',
  },
  {
    step: '04',
    title: 'Urutan Prioritas Internal Amil',
    desc: 'Sistem menyusun daftar antrean dari yang paling mendesak hingga mampu menunggu, agar amil bisa segera menyalurkan bantuan ke keluarga yang paling membutuhkan.',
  },
];

export const SawNarrativeSection: React.FC = () => (
  <section
    id="prioritas-saw"
    className="bg-[#F8F9FA] py-[var(--section-y)] border-b border-[#E4E4E7]"
  >
    <div className="px-[var(--gutter)]">
      <SectionHeader
        number="02"
        label="Alur Prioritas SAW"
        headline="Bagaimana Zakat Diprioritaskan Secara Adil."
        summary="Lazismu Kabupaten Pemalang menggunakan Sistem Pendukung Keputusan metode SAW agar penyaluran tepat sasaran tanpa pilih kasih, sambil tetap merahasiakan data pribadi mustahik dari konsumsi publik."
        keyPoints={['5 Pertimbangan Lapangan', 'Penilaian Objektif & Adil', 'Privasi Mustahik Terjaga']}
      />

      <div className="mb-8">
        <div className="text-[12px] font-bold uppercase tracking-[0.08em] text-[#EA580C] mb-3">
          Lima Pertimbangan Utama Survei Amil (C1 hingga C5)
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-4">
          {CRITERIA_NARRATIVES.map((crit) => (
            <article
              key={crit.code}
              onPointerMove={handleSpotlightMove}
              className="spotlight-card rounded-[14px] bg-white border border-[#E4E4E7] p-5 flex flex-col justify-between gap-3"
            >
              <div>
                <div className="flex items-center justify-between gap-2">
                  <span className="font-bebas text-[28px] leading-none text-[#EA580C]">
                    {crit.code}
                  </span>
                  <span className="text-[11px] font-bold uppercase tracking-wide text-[#52525B] bg-[#F4F4F5] px-2 py-0.5 rounded-[6px]">
                    Kriteria
                  </span>
                </div>
                <h3 className="text-[17px] font-bold text-[#18181B] mt-2 leading-snug">
                  {crit.title}
                </h3>
                <p className="text-[14px] leading-[1.6] text-[#52525B] mt-2">{crit.narrative}</p>
              </div>
              <div className="pt-3 border-t border-[#E4E4E7] text-[12px] font-semibold text-[#C2410C]">
                {crit.priority}
              </div>
            </article>
          ))}
        </div>
      </div>

      <div className="rounded-[14px] bg-white border border-[#E4E4E7] p-6 sm:p-7">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 pb-6 border-b border-[#E4E4E7]">
          <div>
            <div className="text-[12px] font-bold uppercase tracking-[0.08em] text-[#EA580C]">
              Alur Kerja Keputusan SPK SAW
            </div>
            <h3 className="font-bebas text-[30px] text-[#18181B] leading-none mt-1">
              Empat Tahap Penentuan Penerima Zakat
            </h3>
          </div>
          <p className="text-[14px] text-[#52525B] max-w-[48ch]">
            Seluruh proses berjalan sistematis di sistem internal Lazismu tanpa menampilkan
            identitas penerima di ruang publik.
          </p>
        </div>

        <div className="mt-6 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-5">
          {WORKFLOW_STEPS.map((s) => (
            <div key={s.step} className="space-y-2">
              <div className="inline-flex items-center justify-center w-9 h-9 rounded-[8px] bg-[#FFF7ED] border border-[#FDBA74] font-bebas text-[20px] text-[#EA580C]">
                {s.step}
              </div>
              <h4 className="text-[16px] font-bold text-[#18181B]">{s.title}</h4>
              <p className="text-[14px] leading-[1.6] text-[#52525B]">{s.desc}</p>
            </div>
          ))}
        </div>
      </div>
    </div>
  </section>
);
