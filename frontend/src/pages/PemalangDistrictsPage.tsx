import React, { useMemo, useRef, useState } from 'react';
import type {
  ApiDistrictItem,
  ApiPublicDistribution,
  ApiSubRegionSummary,
} from '../lib/api';

interface PemalangDistrictsPageProps {
  districts: ApiDistrictItem[];
  subRegions: ApiSubRegionSummary[];
  recentDistributions: ApiPublicDistribution[];
  acrMetrics: {
    totalCollected: number;
    totalDisbursed: number;
    totalMustahik: number;
    totalDistributedMustahik: number;
    totalMuzakki: number;
    ratio: number;
    category: string;
  };
  isRefreshing: boolean;
  onRefresh: () => void;
  onNavigate: (path: string) => void;
  formatRupiah: (val: number) => string;
  formatNumber: (val: number) => string;
}

const handleSpotlightMove = (e: React.PointerEvent<HTMLElement>) => {
  const rect = e.currentTarget.getBoundingClientRect();
  const x = ((e.clientX - rect.left) / Math.max(rect.width, 1)) * 100;
  const y = ((e.clientY - rect.top) / Math.max(rect.height, 1)) * 100;
  e.currentTarget.style.setProperty('--mx', `${x.toFixed(1)}%`);
  e.currentTarget.style.setProperty('--my', `${y.toFixed(1)}%`);
};

export const PemalangDistrictsPage: React.FC<PemalangDistrictsPageProps> = ({
  districts,
  subRegions,
  recentDistributions,
  acrMetrics,
  isRefreshing,
  onRefresh,
  onNavigate,
  formatRupiah,
  formatNumber,
}) => {
  const [subRegionFilter, setSubRegionFilter] = useState<'Semua' | 'Timur' | 'Tengah' | 'Selatan'>('Semua');
  const [selectedDistrictId, setSelectedDistrictId] = useState<string>(districts[0]?.id || 'belik');
  const trackRef = useRef<HTMLDivElement | null>(null);
  const [trackScrollPct, setTrackScrollPct] = useState(0);

  const filteredDistricts = useMemo(() => {
    if (subRegionFilter === 'Semua') return districts;
    return districts.filter((d) => d.subRegion === subRegionFilter);
  }, [districts, subRegionFilter]);

  const activeDistrict = useMemo(
    () =>
      filteredDistricts.find((d) => d.id === selectedDistrictId) ||
      filteredDistricts[0] ||
      districts[0],
    [filteredDistricts, selectedDistrictId, districts]
  );

  const activeDistrictDistributions = useMemo(() => {
    if (!activeDistrict) return [];
    return recentDistributions.filter((item) => item.districtId === activeDistrict.id);
  }, [recentDistributions, activeDistrict]);

  const handleTrackScroll = () => {
    const el = trackRef.current;
    if (!el) return;
    const maxScroll = el.scrollWidth - el.clientWidth;
    if (maxScroll <= 0) {
      setTrackScrollPct(0);
      return;
    }
    setTrackScrollPct(Math.round((el.scrollLeft / maxScroll) * 100));
  };

  const nudgeTrack = (dir: -1 | 1) => {
    trackRef.current?.scrollBy({ left: dir * 320, behavior: 'smooth' });
  };

  return (
    <div className="min-h-screen bg-[#F8F9FA] text-[#18181B] font-figtree">
      {/* Top Bar */}
      <header className="sticky top-0 z-30 bg-white/95 border-b border-[#E4E4E7] backdrop-blur-md">
        <div className="px-[var(--gutter)] h-[68px] flex items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => onNavigate('/')}
              className="h-[38px] px-3.5 rounded-full border border-[#D4D4D8] bg-white text-[13px] font-semibold text-[#18181B] hover:border-[#EA580C] hover:text-[#EA580C] transition-colors focus-ring"
            >
              ← Beranda
            </button>
            <div className="hidden sm:block">
              <div className="text-[11px] font-bold uppercase tracking-[0.08em] text-[#EA580C]">
                Transparansi Publik · Kabupaten Pemalang
              </div>
              <div className="font-bebas text-[22px] text-[#18181B] leading-none">
                Rincian Pembagian Zakat 14 Kecamatan
              </div>
            </div>
          </div>

          <div className="flex items-center gap-2.5">
            <button
              type="button"
              onClick={onRefresh}
              disabled={isRefreshing}
              className="h-[38px] px-4 rounded-full border border-[#D4D4D8] bg-white text-[13px] font-semibold text-[#18181B] hover:border-[#EA580C] disabled:opacity-50 transition-colors focus-ring"
            >
              {isRefreshing ? 'Menyegarkan...' : 'Segarkan Data Live'}
            </button>
            <button
              type="button"
              onClick={() => onNavigate('/admin')}
              className="h-[38px] px-4 rounded-full bg-[#18120E] text-white text-[13px] font-semibold hover:bg-[#EA580C] transition-colors focus-ring"
            >
              Halaman Admin
            </button>
          </div>
        </div>
      </header>

      <main className="px-[var(--gutter)] py-10 sm:py-14 space-y-10">
        {/* Title & Live Sync Notice */}
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 pb-8 border-b border-[#E4E4E7]">
          <div className="max-w-3xl space-y-3">
            <div className="text-[13px] font-bold uppercase tracking-[0.08em] text-[#EA580C]">
              Data Agregat Real-Time · Tanpa Identitas Pribadi Mustahik
            </div>
            <h1 className="font-bebas text-[clamp(40px,5vw,64px)] text-[#18181B] leading-[0.94]">
              Rincian Pembagian Zakat 14 Kecamatan Pemalang.
            </h1>
            <p className="text-[16px] text-[#52525B] leading-[1.6] max-w-[60ch]">
              Seluruh angka di halaman ini dihitung otomatis langsung dari transaksi penghimpunan, data mustahik, dan konfirmasi penyaluran amil lapangan di basis data Lazismu Kabupaten Pemalang. Identitas pribadi mustahik tetap dirahasiakan untuk menjaga marwah penerima manfaat.
            </p>
          </div>

          <div className="rounded-[12px] bg-[#FFF7ED] border border-[#FDBA74] px-4 py-3 text-[13px] text-[#9A3412] max-w-sm">
            <strong>Sinkron Penuh CRUD:</strong> Setiap zakat baru, penambahan/penghapusan mustahik, atau konfirmasi/pembatalan penyaluran dari halaman Admin langsung memperbarui angka kecamatan & ACR di sini.
          </div>
        </div>

        {/* 4 Spotlight Bento ACR Metrics */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          <div
            onPointerMove={handleSpotlightMove}
            className="spotlight-card rounded-[14px] border border-[#E4E4E7] bg-white p-5"
          >
            <div className="text-[12px] font-bold uppercase tracking-[0.06em] text-[#52525B]">
              Total Penghimpunan (DB)
            </div>
            <div className="font-bebas text-[34px] text-[#18181B] leading-none mt-2 tabular-nums">
              {formatRupiah(acrMetrics.totalCollected)}
            </div>
            <div className="text-[13px] text-[#52525B] mt-1">
              Dari {formatNumber(acrMetrics.totalMuzakki)} transaksi terbayar
            </div>
          </div>

          <div
            onPointerMove={handleSpotlightMove}
            className="spotlight-card rounded-[14px] border border-[#E4E4E7] bg-white p-5"
          >
            <div className="text-[12px] font-bold uppercase tracking-[0.06em] text-[#52525B]">
              Total Tersalurkan (14 Kec.)
            </div>
            <div className="font-bebas text-[34px] text-[#EA580C] leading-none mt-2 tabular-nums">
              {formatRupiah(acrMetrics.totalDisbursed)}
            </div>
            <div className="text-[13px] text-[#52525B] mt-1">
              {formatNumber(acrMetrics.totalDistributedMustahik)} tersalurkan dari {formatNumber(acrMetrics.totalMustahik)} terdaftar
            </div>
          </div>

          <div
            onPointerMove={handleSpotlightMove}
            className="spotlight-card rounded-[14px] border border-[#E4E4E7] bg-white p-5"
          >
            <div className="text-[12px] font-bold uppercase tracking-[0.06em] text-[#EA580C]">
              Rasio ACR Real-Time
            </div>
            <div className="font-bebas text-[38px] text-[#EA580C] leading-none mt-1.5 tabular-nums">
              {acrMetrics.ratio.toFixed(1)}%
            </div>
            <div className="text-[13px] font-semibold text-[#18181B] mt-1">
              {acrMetrics.category}
            </div>
          </div>

          <div
            onPointerMove={handleSpotlightMove}
            className="spotlight-card rounded-[14px] border border-[#E4E4E7] bg-white p-5 flex flex-col justify-center"
          >
            <div className="flex items-center justify-between text-[12px] font-bold uppercase text-[#52525B] mb-2">
              <span>Efisiensi Salur (ZCP)</span>
              <span className="tabular-nums">{acrMetrics.ratio.toFixed(1)}%</span>
            </div>
            <div className="h-[8px] w-full rounded-[4px] bg-[#E4E4E7] overflow-hidden">
              <div
                className="h-full rounded-[4px] bg-[#EA580C] transition-all duration-500"
                style={{ width: `${Math.min(100, acrMetrics.ratio)}%` }}
              />
            </div>
            <p className="text-[13px] text-[#52525B] mt-2">
              Standar Zakat Core Principles: ≥ 85% sangat efektif.
            </p>
          </div>
        </div>

        {/* 3 Cultural Sub-Regions Summary */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {subRegions.map((region) => (
            <button
              key={region.name}
              type="button"
              onClick={() => setSubRegionFilter(region.name)}
              className={`rounded-[14px] border p-5 text-left transition-all focus-ring ${
                subRegionFilter === region.name
                  ? 'bg-[#18120E] text-white border-[#18120E]'
                  : 'bg-white text-[#18181B] border-[#E4E4E7] hover:border-[#EA580C]'
              }`}
            >
              <div className="flex items-center justify-between">
                <span
                  className={`text-[12px] font-bold uppercase tracking-[0.08em] ${
                    subRegionFilter === region.name ? 'text-[#FDBA74]' : 'text-[#EA580C]'
                  }`}
                >
                  Sub-Wilayah {region.name}
                </span>
                <span className="text-[12px] font-semibold opacity-75">
                  {region.districtCount} Kecamatan
                </span>
              </div>
              <div className="font-bebas text-[30px] leading-none mt-2 tabular-nums">
                {formatRupiah(region.disbursedAmount)}
              </div>
              <div className="text-[13px] mt-1.5 opacity-80">
                {region.distributedCount} tersalurkan · {region.mustahikCount} mustahik terdaftar
              </div>
            </button>
          ))}
        </div>

        {/* Filter Bar + Horizontal Track */}
        <section aria-label="Papan Interaktif 14 Kecamatan">
          <div className="flex flex-wrap items-center justify-between gap-4 mb-5">
            <div role="tablist" className="flex flex-wrap gap-2">
              {[
                { id: 'Semua' as const, label: 'Semua (14 Kecamatan)' },
                { id: 'Timur' as const, label: 'Sub Timur (4 Kec.)' },
                { id: 'Tengah' as const, label: 'Sub Tengah (3 Kec.)' },
                { id: 'Selatan' as const, label: 'Sub Selatan (7 Kec.)' },
              ].map((sub) => (
                <button
                  key={sub.id}
                  type="button"
                  role="tab"
                  aria-selected={subRegionFilter === sub.id}
                  onClick={() => setSubRegionFilter(sub.id)}
                  className={`h-[38px] px-4 rounded-full text-[13px] font-semibold transition-colors focus-ring ${
                    subRegionFilter === sub.id
                      ? 'bg-[#EA580C] text-white'
                      : 'bg-white text-[#18181B] border border-[#D4D4D8] hover:border-[#EA580C]'
                  }`}
                >
                  {sub.label}
                </button>
              ))}
            </div>

            <div className="flex items-center gap-3">
              <div className="h-[3px] w-[120px] rounded-full bg-[#E4E4E7] overflow-hidden hidden sm:block">
                <div
                  className="h-full bg-[#EA580C] transition-all duration-150"
                  style={{ width: `${Math.max(18, trackScrollPct)}%` }}
                />
              </div>
              <button
                type="button"
                onClick={() => nudgeTrack(-1)}
                aria-label="Geser ke kiri"
                className="w-8 h-8 rounded-full border border-[#D4D4D8] bg-white text-[#18181B] flex items-center justify-center hover:border-[#EA580C] focus-ring"
              >
                ←
              </button>
              <button
                type="button"
                onClick={() => nudgeTrack(1)}
                aria-label="Geser ke kanan"
                className="w-8 h-8 rounded-full border border-[#D4D4D8] bg-white text-[#18181B] flex items-center justify-center hover:border-[#EA580C] focus-ring"
              >
                →
              </button>
            </div>
          </div>

          <div
            ref={trackRef}
            onScroll={handleTrackScroll}
            className="horizontal-track flex gap-3 overflow-x-auto snap-x snap-mandatory pb-3"
          >
            {filteredDistricts.map((dist, idx) => {
              const isSelected = activeDistrict?.id === dist.id;
              return (
                <button
                  key={dist.id}
                  type="button"
                  onPointerMove={handleSpotlightMove}
                  onClick={() => setSelectedDistrictId(dist.id)}
                  className={`spotlight-card snap-start shrink-0 w-[160px] rounded-[12px] border py-4 px-3.5 flex flex-col items-center justify-between text-center transition-all focus-ring ${
                    isSelected
                      ? 'bg-[#18120E] text-white border-[#18120E] -translate-y-0.5 shadow-md'
                      : 'bg-white text-[#18181B] border-[#E4E4E7] hover:border-[#EA580C]'
                  }`}
                >
                  <div className="w-full flex items-center justify-between text-[12px] font-bold tabular-nums">
                    <span className={isSelected ? 'text-white/60' : 'text-[#71717A]'}>
                      {String(idx + 1).padStart(2, '0')}
                    </span>
                    <span>{dist.allocationShare}%</span>
                  </div>

                  <div
                    className="my-3 w-[20px] h-[54px] rounded-[3px] flex items-end overflow-hidden"
                    style={{
                      backgroundColor: isSelected ? 'rgba(255,255,255,0.16)' : '#F4F4F5',
                    }}
                  >
                    <div
                      className="w-full rounded-[3px] transition-all duration-500"
                      style={{
                        height: `${dist.allocationShare}%`,
                        backgroundColor: isSelected ? '#FDBA74' : '#EA580C',
                      }}
                    />
                  </div>

                  <div className="font-bebas text-[20px] leading-tight">{dist.name}</div>
                  <div className={`text-[12px] mt-0.5 tabular-nums ${isSelected ? 'text-white/75' : 'text-[#52525B]'}`}>
                    {dist.subRegion} · {dist.mustahikCount} mustahik
                  </div>
                </button>
              );
            })}
          </div>

          {/* Detail Kecamatan Terpilih */}
          {activeDistrict && (
            <div
              key={activeDistrict.id}
              onPointerMove={handleSpotlightMove}
              className="spotlight-card modal-morph-in mt-6 rounded-[14px] bg-white border border-[#E4E4E7] p-6 sm:p-7"
            >
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-end pb-6 border-b border-[#E4E4E7]">
                <div className="lg:col-span-6">
                  <div className="text-[12px] font-bold uppercase tracking-[0.08em] text-[#EA580C]">
                    Sub-Wilayah {activeDistrict.subRegion} · Kabupaten Pemalang
                  </div>
                  <h2 className="font-bebas text-[36px] sm:text-[44px] text-[#18181B] leading-none mt-1.5">
                    Kecamatan {activeDistrict.name}.
                  </h2>
                </div>
                <div className="lg:col-span-6">
                  <div className="text-[12px] font-bold uppercase tracking-[0.06em] text-[#52525B]">
                    Program Unggulan & Sebaran 8 Ashnaf
                  </div>
                  <p className="text-[17px] font-semibold text-[#18181B] mt-1">
                    {activeDistrict.leadProgram}
                  </p>
                  <p className="text-[14px] text-[#52525B] mt-1">
                    Sebaran Ashnaf: {activeDistrict.ashnafBreakdown}
                  </p>
                </div>
              </div>

              <div className="pt-6 grid grid-cols-2 lg:grid-cols-4 gap-6">
                <div>
                  <div className="text-[12px] font-semibold text-[#52525B]">Dana Tersalurkan</div>
                  <div className="font-bebas text-[30px] text-[#EA580C] leading-none mt-1.5 tabular-nums">
                    {formatRupiah(activeDistrict.disbursedAmount)}
                  </div>
                </div>
                <div>
                  <div className="text-[12px] font-semibold text-[#52525B]">Zakat Terhimpun di Kec.</div>
                  <div className="font-bebas text-[30px] text-[#18181B] leading-none mt-1.5 tabular-nums">
                    {formatRupiah(activeDistrict.collectedAmount ?? 0)}
                  </div>
                </div>
                <div>
                  <div className="text-[12px] font-semibold text-[#52525B]">Mustahik Tersalurkan / Siap Salur</div>
                  <div className="font-bebas text-[30px] text-[#18181B] leading-none mt-1.5 tabular-nums">
                    {activeDistrict.distributedCount ?? 0} / {activeDistrict.readyCount ?? 0}
                  </div>
                </div>
                <div>
                  <div className="text-[12px] font-semibold text-[#52525B]">Transaksi Muzakki</div>
                  <div className="font-bebas text-[30px] text-[#18181B] leading-none mt-1.5 tabular-nums">
                    {activeDistrict.muzakkiCount} Transaksi
                  </div>
                </div>
              </div>

              {activeDistrictDistributions.length > 0 && (
                <div className="mt-6 pt-5 border-t border-[#E4E4E7]">
                  <div className="text-[12px] font-bold uppercase tracking-[0.06em] text-[#52525B] mb-3">
                    Catatan Penyaluran Terverifikasi di Kec. {activeDistrict.name} (Anonim)
                  </div>
                  <div className="space-y-2">
                    {activeDistrictDistributions.map((item) => (
                      <div
                        key={item.id}
                        className="p-3.5 rounded-[10px] bg-[#F8F9FA] border border-[#E4E4E7] flex flex-wrap items-center justify-between gap-3 text-[14px]"
                      >
                        <div>
                          <span className="inline-block px-2 py-0.5 rounded-[6px] bg-[#FFEDD5] text-[#C2410C] text-[12px] font-bold mr-2">
                            Ashnaf {item.ashnaf}
                          </span>
                          <span className="text-[#18181B] font-medium">{item.fieldNote}</span>
                        </div>
                        <div className="text-right tabular-nums">
                          <span className="font-bold text-[#EA580C]">{formatRupiah(item.amount)}</span>
                          <span className="text-[12px] text-[#71717A] ml-2">{item.distributedAt}</span>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          )}
        </section>

        {/* Full 14-District Auditable Summary Table */}
        <section className="rounded-[14px] bg-white border border-[#E4E4E7] overflow-hidden">
          <div className="px-6 py-4 border-b border-[#E4E4E7] flex flex-wrap items-center justify-between gap-3">
            <div>
              <h2 className="font-bebas text-[26px] text-[#18181B] leading-none">
                Tabel Rincian 14 Kecamatan Kabupaten Pemalang
              </h2>
              <p className="text-[13px] text-[#52525B] mt-1">
                Klik baris kecamatan mana pun untuk melihat detail penyaluran di atas.
              </p>
            </div>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full min-w-[760px] border-collapse text-left text-[14px]">
              <thead>
                <tr className="bg-[#F8F9FA] border-b border-[#E4E4E7] text-[12px] font-bold uppercase text-[#52525B]">
                  <th className="py-3 px-4">Kecamatan</th>
                  <th className="py-3 px-4">Sub-Wilayah</th>
                  <th className="py-3 px-4 text-right">Terhimpun</th>
                  <th className="py-3 px-4 text-right">Tersalurkan</th>
                  <th className="py-3 px-4 text-center">Mustahik (Salur / Antre)</th>
                  <th className="py-3 px-4">Sebaran 8 Ashnaf</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#E4E4E7] tabular-nums">
                {filteredDistricts.map((dist) => (
                  <tr
                    key={dist.id}
                    onClick={() => setSelectedDistrictId(dist.id)}
                    className={`cursor-pointer hover:bg-[#FFF7ED] transition-colors ${
                      activeDistrict?.id === dist.id ? 'bg-[#FFF7ED]' : ''
                    }`}
                  >
                    <td className="py-3.5 px-4 font-bold text-[#18181B]">Kec. {dist.name}</td>
                    <td className="py-3.5 px-4 text-[#52525B]">Sub {dist.subRegion}</td>
                    <td className="py-3.5 px-4 text-right text-[#18181B] font-medium">
                      {formatRupiah(dist.collectedAmount ?? 0)}
                    </td>
                    <td className="py-3.5 px-4 text-right font-bold text-[#EA580C]">
                      {formatRupiah(dist.disbursedAmount)}
                    </td>
                    <td className="py-3.5 px-4 text-center">
                      <span className="px-2.5 py-0.5 rounded-full bg-[#FFEDD5] text-[#C2410C] text-[12px] font-bold">
                        {dist.distributedCount ?? 0} Salur
                      </span>
                      <span className="ml-1.5 px-2.5 py-0.5 rounded-full bg-[#F4F4F5] text-[#52525B] text-[12px] font-semibold">
                        {dist.readyCount ?? 0} Antre
                      </span>
                    </td>
                    <td className="py-3.5 px-4 text-[13px] text-[#52525B]">
                      {dist.ashnafBreakdown}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
      </main>
    </div>
  );
};
