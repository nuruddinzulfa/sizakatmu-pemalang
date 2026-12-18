import React from 'react';
import type { ApiStoryItem } from '../../lib/api';
import { handleSpotlightMove } from '../../lib/formatters';
import { SectionHeader } from '../ui/CommonUi';

interface PenyaluranSectionProps {
  stories: ApiStoryItem[];
  featuredStoryIdx: number;
  featuredMoment: ApiStoryItem;
  onSelectStoryIdx: (idx: number) => void;
  onOpenMomentModal: (story: ApiStoryItem) => void;
}

export const PenyaluranSection: React.FC<PenyaluranSectionProps> = ({
  stories,
  featuredStoryIdx,
  featuredMoment,
  onSelectStoryIdx,
  onOpenMomentModal,
}) => (
  <section
    id="penyaluran"
    className="bg-[#FFFFFF] py-[var(--section-y)] border-b border-[#E4E4E7]"
  >
    <div className="px-[var(--gutter)]">
      <SectionHeader
        number="03"
        label="Penyaluran"
        headline="Dokumentasi & Konfirmasi Amil."
        summary="Amanah tidak berhenti di resi pembayaran: amil lapangan mencatat serah terima hingga status dana muzakki tuntas."
        keyPoints={['8 Golongan Ashnaf', 'Dokumentasi Lapangan', 'Jejak Dana Real-Time']}
      />

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        <article
          onClick={() => onOpenMomentModal(featuredMoment)}
          role="button"
          tabIndex={0}
          onKeyDown={(e) => {
            if (e.key === 'Enter' || e.key === ' ') {
              e.preventDefault();
              onOpenMomentModal(featuredMoment);
            }
          }}
          aria-label={`Lihat rincian dokumentasi ${featuredMoment.title}`}
          className="lg:col-span-7 lg:sticky lg:top-24 group cursor-pointer relative min-h-[340px] sm:min-h-0 sm:aspect-[16/10] rounded-[12px] overflow-hidden flex flex-col justify-between text-white focus-ring transition-all duration-300"
          style={{ backgroundColor: featuredMoment.fallbackBg }}
        >
          <img
            key={featuredMoment.image}
            src={featuredMoment.image}
            alt={featuredMoment.title}
            className="absolute inset-0 w-full h-full object-cover object-center transition-transform duration-700 ease-out group-hover:scale-[1.03]"
          />
          <div
            className="absolute inset-0"
            style={{
              background:
                'linear-gradient(to bottom, rgba(24,18,14,0.65) 0%, rgba(24,18,14,0.18) 45%, rgba(24,18,14,0.88) 100%)',
            }}
          />

          <div className="relative z-10 p-5 flex items-center justify-between border-b border-white/15 text-[13px]">
            <span className="font-bold uppercase tracking-[0.08em] text-[#FDBA74]">
              Program {featuredMoment.code} · {featuredMoment.region}
            </span>
            <span className="font-bebas text-[20px] text-white tabular-nums">
              {featuredMoment.amount}
            </span>
          </div>

          <div className="relative z-10 p-6">
            <div className="text-[12px] font-bold uppercase tracking-[0.08em] text-[#FDBA74] mb-1">
              {featuredMoment.ashnaf}
            </div>
            <h3 className="font-bebas text-[30px] sm:text-[34px] leading-tight text-white">
              {featuredMoment.title}
            </h3>
            <p className="mt-2 text-[15px] leading-[1.55] text-white/90 max-w-[50ch]">
              {featuredMoment.description}
            </p>
          </div>
        </article>

        <div className="lg:col-span-5 flex flex-col justify-between gap-3">
          {stories.map((item, idx) => {
            const isSelected = featuredStoryIdx === idx;
            return (
              <button
                key={item.id ?? item.code}
                type="button"
                onPointerMove={handleSpotlightMove}
                onClick={() => onSelectStoryIdx(idx)}
                className={`spotlight-card p-5 rounded-[12px] border text-left transition-all duration-300 focus-ring ${
                  isSelected
                    ? 'bg-[#18120E] text-white border-[#18120E] translate-x-1'
                    : 'bg-[#F8F9FA] text-[#18181B] border-[#E4E4E7] hover:bg-[#F4F4F5]'
                }`}
              >
                <div className="flex items-center justify-between text-[12px] font-bold uppercase tracking-[0.08em]">
                  <span className={isSelected ? 'text-[#FDBA74]' : 'text-[#EA580C]'}>
                    {item.code} · {item.ashnaf}
                  </span>
                  <span className="tabular-nums">{item.amount}</span>
                </div>
                <div className="font-bold text-[16px] mt-1">{item.title}</div>
                <div
                  className={`text-[13px] mt-0.5 ${isSelected ? 'text-white/75' : 'text-[#52525B]'}`}
                >
                  {item.region} · {item.beneficiariesCount}
                </div>
              </button>
            );
          })}
        </div>
      </div>
    </div>
  </section>
);
