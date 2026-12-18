import React from 'react';
import type { ApiSubRegionSummary } from '../../lib/api';
import { formatNumber, formatRupiah, handleSpotlightMove } from '../../lib/formatters';
import { SectionHeader, SmoothNumber } from '../ui/CommonUi';
import { IconArrowRight } from '../ui/Icons';

interface PemalangSummarySectionProps {
  acrMetrics: {
    totalCollected: number;
    totalDisbursed: number;
    totalMustahik: number;
    totalDistributedMustahik: number;
    totalMuzakki: number;
    ratio: number;
    category: string;
  };
  subRegions: ApiSubRegionSummary[];
  onNavigate: (path: string) => void;
}

export const PemalangSummarySection: React.FC<PemalangSummarySectionProps> = ({
  acrMetrics,
  subRegions,
  onNavigate,
}) => (
  <section id="pemalang" className="bg-[#F8F9FA] py-[var(--section-y)]">
    <div className="px-[var(--gutter)]">
      <SectionHeader
        number="04"
        label="Pemalang"
        headline="Empat Belas Kecamatan, Satu Gerakan."
        summary="Dari pesisir Comal hingga lereng Slamet di Belik: pemerataan penyaluran zakat 14 kecamatan terpantau dalam satu papan terbuka."
        keyPoints={['Sub Timur · Tengah · Selatan', '14 Kecamatan Terpetakan', 'Rasio Efektivitas ACR']}
      />

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
        <div
          onPointerMove={handleSpotlightMove}
          className="spotlight-card rounded-[14px] border border-[#E4E4E7] bg-white p-5 transition-transform duration-200 hover:-translate-y-0.5"
        >
          <div className="text-[12px] font-bold uppercase tracking-[0.06em] text-[#52525B]">
            Total Penghimpunan
          </div>
          <div className="font-bebas text-[32px] text-[#18181B] leading-none mt-2 tabular-nums">
            <SmoothNumber value={acrMetrics.totalCollected} formatter={formatRupiah} />
          </div>
          <div className="text-[13px] text-[#52525B] mt-1">
            Dari {formatNumber(acrMetrics.totalMuzakki)} transaksi muzakki
          </div>
        </div>

        <div
          onPointerMove={handleSpotlightMove}
          className="spotlight-card rounded-[14px] border border-[#E4E4E7] bg-white p-5 transition-transform duration-200 hover:-translate-y-0.5"
        >
          <div className="text-[12px] font-bold uppercase tracking-[0.06em] text-[#52525B]">
            Total Penyaluran (14 Kec.)
          </div>
          <div className="font-bebas text-[32px] text-[#EA580C] leading-none mt-2 tabular-nums">
            <SmoothNumber value={acrMetrics.totalDisbursed} formatter={formatRupiah} />
          </div>
          <div className="text-[13px] text-[#52525B] mt-1">
            Menjangkau {formatNumber(acrMetrics.totalMustahik)} mustahik
          </div>
        </div>

        <div
          onPointerMove={handleSpotlightMove}
          className="spotlight-card rounded-[14px] border border-[#E4E4E7] bg-white p-5 transition-transform duration-200 hover:-translate-y-0.5"
        >
          <div className="text-[12px] font-bold uppercase tracking-[0.06em] text-[#EA580C]">
            Rasio ACR Real-Time
          </div>
          <div className="font-bebas text-[36px] text-[#EA580C] leading-none mt-1.5 tabular-nums">
            <SmoothNumber value={acrMetrics.ratio} formatter={(v) => `${v.toFixed(1)}%`} />
          </div>
          <div className="text-[13px] font-semibold text-[#18181B] mt-1">{acrMetrics.category}</div>
        </div>

        <div
          onPointerMove={handleSpotlightMove}
          className="spotlight-card rounded-[14px] border border-[#E4E4E7] bg-white p-5 flex flex-col justify-center transition-transform duration-200 hover:-translate-y-0.5"
        >
          <div className="flex items-center justify-between text-[12px] font-bold uppercase text-[#52525B] mb-2">
            <span>Efisiensi Salur</span>
            <span className="tabular-nums">{acrMetrics.ratio}%</span>
          </div>
          <div className="h-[8px] w-full rounded-[4px] bg-[#E4E4E7] overflow-hidden">
            <div
              className="h-full rounded-[4px] bg-[#EA580C] transition-all duration-500"
              style={{ width: `${acrMetrics.ratio}%` }}
            />
          </div>
          <p className="text-[13px] text-[#52525B] mt-2">
            Standar Zakat Core Principles: ≥ 85% sangat efektif.
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-8">
        {subRegions.map((region) => (
          <div
            key={region.name}
            onPointerMove={handleSpotlightMove}
            className="spotlight-card rounded-[14px] bg-white border border-[#E4E4E7] p-5"
          >
            <div className="flex items-center justify-between text-[12px] font-bold uppercase tracking-[0.08em]">
              <span className="text-[#EA580C]">Sub-Wilayah {region.name}</span>
              <span className="text-[#52525B]">{region.districtCount} Kecamatan</span>
            </div>
            <div className="font-bebas text-[32px] text-[#18181B] leading-none mt-2 tabular-nums">
              <SmoothNumber value={region.disbursedAmount} formatter={formatRupiah} />
            </div>
            <div className="text-[13px] text-[#52525B] mt-1.5">
              {region.distributedCount} penyaluran tuntas · {region.mustahikCount} mustahik terdata
            </div>
          </div>
        ))}
      </div>

      <div className="rounded-[14px] bg-[#18120E] text-white p-6 sm:p-8 flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
        <div className="space-y-2 max-w-2xl">
          <div className="text-[12px] font-bold uppercase tracking-[0.08em] text-[#FDBA74]">
            Halaman Transparansi Khusus · Sinkron Real-Time Database
          </div>
          <h3 className="font-bebas text-[32px] sm:text-[38px] leading-none text-white">
            Lihat Rincian Pembagian Zakat 14 Kecamatan Pemalang.
          </h3>
          <p className="text-[15px] text-white/80 leading-[1.6]">
            Telusuri papan sebaran per kecamatan (Comal hingga Watukumpul), proporsi delapan ashnaf,
            serta buku besar penyaluran anonim terverifikasi pada halaman rincian khusus agar halaman
            utama tetap ringkas.
          </p>
        </div>

        <button
          type="button"
          onClick={() => onNavigate('/pemalang')}
          className="btn-directional shrink-0 h-[48px] px-7 rounded-full bg-[#EA580C] text-white text-[15px] font-semibold inline-flex items-center gap-2 focus-ring-dark"
          style={{ '--fill-hover': '#C2410C' } as React.CSSProperties}
        >
          <span>Buka Rincian 14 Kecamatan</span>
          <IconArrowRight className="w-4 h-4" />
        </button>
      </div>
    </div>
  </section>
);
