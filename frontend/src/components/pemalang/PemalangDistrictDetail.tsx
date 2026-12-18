import React from 'react';
import type { ApiDistrictItem, ApiPublicDistribution } from '../../lib/api';
import { formatRupiah, handleSpotlightMove } from '../../lib/formatters';

interface PemalangDistrictDetailProps {
  district: ApiDistrictItem;
  distributions: ApiPublicDistribution[];
}

export const PemalangDistrictDetail: React.FC<PemalangDistrictDetailProps> = ({
  district,
  distributions,
}) => {
  const ashnafItems =
    district.mustahikCount > 0
      ? district.ashnafBreakdown
          .split('·')
          .map((part) => part.trim())
          .filter(Boolean)
      : [];

  return (
    <div
      key={district.id}
      onPointerMove={handleSpotlightMove}
      className="spotlight-card modal-morph-in mt-6 rounded-[14px] bg-white border border-[#E4E4E7] p-6 sm:p-7"
    >
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-end pb-6 border-b border-[#E4E4E7]">
        <div className="lg:col-span-6">
          <div className="text-[12px] font-bold uppercase tracking-[0.08em] text-[#EA580C]">
            Sub-Wilayah {district.subRegion} · Kabupaten Pemalang
          </div>
          <h2 className="font-bebas text-[36px] sm:text-[44px] text-[#18181B] leading-none mt-1.5">
            Kecamatan {district.name}.
          </h2>
        </div>
        <div className="lg:col-span-6">
          <div className="text-[12px] font-bold uppercase tracking-[0.06em] text-[#52525B]">
            Sebaran 8 Ashnaf
          </div>
          {ashnafItems.length > 0 ? (
            <>
              <div className="mt-2 flex flex-wrap gap-2">
                {ashnafItems.map((item) => (
                  <span
                    key={item}
                    className="inline-flex items-center px-3 py-1 rounded-full bg-[#FFF7ED] border border-[#FED7AA] text-[13px] font-semibold text-[#9A3412]"
                  >
                    {item}
                  </span>
                ))}
              </div>
              <p className="text-[13px] text-[#52525B] mt-2">
                Klasifikasi {district.mustahikCount} mustahik terdata berdasarkan 8 golongan ashnaf
                penerima zakat di Kec. {district.name}.
              </p>
            </>
          ) : (
            <p className="text-[15px] font-medium text-[#52525B] mt-1.5">
              {district.ashnafBreakdown}
            </p>
          )}
        </div>
      </div>

      <div className="pt-6 grid grid-cols-2 lg:grid-cols-4 gap-6">
        <div>
          <div className="text-[12px] font-semibold text-[#52525B]">Dana Tersalurkan</div>
          <div className="font-bebas text-[30px] text-[#EA580C] leading-none mt-1.5 tabular-nums">
            {formatRupiah(district.disbursedAmount)}
          </div>
        </div>
        <div>
          <div className="text-[12px] font-semibold text-[#52525B]">Zakat Terhimpun di Kec.</div>
          <div className="font-bebas text-[30px] text-[#18181B] leading-none mt-1.5 tabular-nums">
            {formatRupiah(district.collectedAmount ?? 0)}
          </div>
        </div>
        <div>
          <div className="text-[12px] font-semibold text-[#52525B]">
            Mustahik Tersalurkan / Siap Salur
          </div>
          <div className="font-bebas text-[30px] text-[#18181B] leading-none mt-1.5 tabular-nums">
            {district.distributedCount ?? 0} / {district.readyCount ?? 0}
          </div>
        </div>
        <div>
          <div className="text-[12px] font-semibold text-[#52525B]">Transaksi Muzakki</div>
          <div className="font-bebas text-[30px] text-[#18181B] leading-none mt-1.5 tabular-nums">
            {district.muzakkiCount} Transaksi
          </div>
        </div>
      </div>

      {distributions.length > 0 && (
        <div className="mt-6 pt-5 border-t border-[#E4E4E7]">
          <div className="text-[12px] font-bold uppercase tracking-[0.06em] text-[#52525B] mb-3">
            Catatan Penyaluran Terverifikasi di Kec. {district.name} (Anonim)
          </div>
          <div className="space-y-2">
            {distributions.map((item) => (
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
  );
};
