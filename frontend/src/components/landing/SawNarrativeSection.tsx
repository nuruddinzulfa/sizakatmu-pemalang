import React from 'react';
import { handleSpotlightMove } from '../../lib/formatters';
import { SectionHeader } from '../ui/CommonUi';

const CRITERIA_NARRATIVES = [
  {
    code: 'C1',
    title: 'Penghasilan vs UMK Pemalang',
    priority: 'Diukur terhadap UMK 2026 (Rp 2.433.254/bln)',
    narrative:
      'Pendapatan bulanan keluarga—termasuk rumah tangga tanpa penghasilan tetap (Rp 0)—dibandingkan terhadap UMK Kabupaten Pemalang 2026 dan dipetakan ke 5 tingkat prioritas ekonomi agar penilaian adil dan kebal data ekstrem.',
  },
  {
    code: 'C2',
    title: 'Jumlah Tanggungan',
    priority: 'Semakin banyak jiwa, semakin utama',
    narrative:
      'Menghitung anggota keluarga yang bergantung pada pencari nafkah sekaligus mengukur kecukupan pendapatan per kapita terhadap Garis Kemiskinan BPS Kabupaten Pemalang.',
  },
  {
    code: 'C3',
    title: 'Kondisi Tempat Tinggal',
    priority: 'Semakin memprihatinkan, semakin utama',
    narrative:
      'Menilai kelayakan fisik hunian dari hasil survei lapangan amil, mencakup kondisi lantai, dinding, atap, serta status kepemilikan rumah tempat tinggal.',
  },
  {
    code: 'C4',
    title: 'Kelompok Rentan',
    priority: 'Ada lansia/yatim/disabilitas, semakin utama',
    narrative:
      'Memberi perhatian khusus bagi rumah tangga yang merawat lansia, penyandang disabilitas, anak yatim, atau ibu tunggal sebagai tulang punggung keluarga.',
  },
  {
    code: 'C5',
    title: 'Urgensi & Riwayat Bantuan',
    priority: 'Mendesak & belum dibantu, semakin utama',
    narrative:
      'Memastikan keluarga dalam kondisi paling darurat dan belum menerima bantuan zakat pada periode berjalan tidak terlewat dari antrean penyaluran.',
  },
];

const WORKFLOW_STEPS = [
  {
    step: '01',
    title: 'Survei Lapangan & Verifikasi 8 Ashnaf',
    desc: 'Amil lapangan mengunjungi rumah calon penerima untuk memverifikasi keabsahan golongan 8 ashnaf dan mencatat kondisi ekonomi (mulai Rp 0), tanggungan, hunian, kerentanan, serta urgensi.',
  },
  {
    step: '02',
    title: 'Pembandingan Acuan UMK & Garis Kemiskinan',
    desc: 'Penghasilan keluarga dibandingkan terhadap UMK Pemalang 2026 (Rp 2.433.254/bln) dan Garis Kemiskinan BPS (Rp 530.254/kapita/bln) untuk mengklasifikasikan tingkat prioritas C1 dan menandai peringatan bila melebihi UMK.',
  },
  {
    step: '03',
    title: 'Penyetaraan & Bobot Kebijakan Admin Utama',
    desc: 'Kelima kriteria disetarakan skalanya lalu dibobot sesuai kebijakan lembaga oleh Admin Utama—bukan amil lapangan—untuk mencegah konflik kepentingan maupun manipulasi peringkat.',
  },
  {
    step: '04',
    title: 'Antrean Prioritas Internal & Audit Amil',
    desc: 'Sistem menghasilkan urutan penerima dari yang paling membutuhkan di ruang kerja internal petugas, sambil menjaga martabat dan kerahasiaan identitas mustahik dari laman publik.',
  },
];

const REGULATORY_BASIS = [
  {
    tag: 'SK Gubernur Jawa Tengah',
    title: 'UMK Kabupaten Pemalang 2026',
    value: 'Rp 2.433.254 / bulan',
    detail:
      'Menjadi batas acuan kalibrasi 5 tingkat rasio penghasilan pada kriteria C1 (≤25% hingga >100% UMK) serta penanda peringatan verifikasi ulang.',
  },
  {
    tag: 'BPS Kabupaten Pemalang',
    title: 'Garis Kemiskinan Daerah 2025',
    value: 'Rp 530.254 / kapita / bulan',
    detail:
      'Digunakan bersama jumlah tanggungan keluarga (C2) untuk mengecek apakah pendapatan per jiwa rumah tangga berada di bawah batas kebutuhan dasar daerah.',
  },
  {
    tag: 'UU No. 23 Tahun 2011 · QS. At-Taubah: 60',
    title: 'Kepatuhan Syariah 8 Ashnaf',
    value: '8 Golongan Sah Zakat',
    detail:
      'Mengatur penyaluran khusus untuk Fakir, Miskin, Amil, Muallaf, Riqab, Gharimin, Fisabilillah, dan Ibnu Sabil—termasuk pengecualian syariah bagi ashnaf non-fakir/miskin.',
  },
  {
    tag: 'Standar BAZNAS & Zakat Core Principles',
    title: 'Had Kifayah & Efektivitas ACR',
    value: 'Target ACR ≥ 85%',
    detail:
      'Menjadi landasan dimensi penilaian kesejahteraan keluarga (pangan, hunian, tanggungan, kerentanan) serta tolok ukur transparansi rasio penyaluran dana zakat.',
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
        summary="Lazismu Kabupaten Pemalang menerapkan SPK metode SAW 2-Tahap berbasis UMK dan Garis Kemiskinan Kabupaten Pemalang agar penyaluran objektif, sesuai syariah 8 ashnaf, dan tetap melindungi privasi mustahik."
        keyPoints={[
          'Acuan UMK Pemalang 2026',
          '5 Kriteria Survei Lapangan',
          'Privasi Mustahik Terjaga',
        ]}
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
              Alur Kerja Keputusan SPK SAW 2-Tahap
            </div>
            <h3 className="font-bebas text-[30px] text-[#18181B] leading-none mt-1">
              Empat Tahap Penentuan Penerima Zakat
            </h3>
          </div>
          <p className="text-[14px] text-[#52525B] max-w-[50ch]">
            Seluruh evaluasi dijalankan sistematis di ruang kerja internal petugas—memadukan
            standar ekonomi resmi Kabupaten Pemalang dan tata kelola 8 ashnaf.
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

        <div className="mt-8 pt-6 border-t border-[#E4E4E7]">
          <div className="text-[12px] font-bold uppercase tracking-[0.08em] text-[#EA580C] mb-3.5">
            Landasan Data Resmi & Regulasi Penetapan Prioritas
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
            {REGULATORY_BASIS.map((ref) => (
              <div
                key={ref.title}
                onPointerMove={handleSpotlightMove}
                className="spotlight-card rounded-[12px] bg-[#F8F9FA] border border-[#E4E4E7] p-4 flex flex-col justify-between gap-2.5"
              >
                <div>
                  <div className="text-[11px] font-bold uppercase tracking-[0.05em] text-[#71717A]">
                    {ref.tag}
                  </div>
                  <h4 className="text-[15px] font-bold text-[#18181B] mt-1 leading-snug">
                    {ref.title}
                  </h4>
                  <div className="font-bebas text-[22px] text-[#EA580C] leading-none mt-1.5">
                    {ref.value}
                  </div>
                </div>
                <p className="text-[13px] leading-[1.55] text-[#52525B]">{ref.detail}</p>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  </section>
);
