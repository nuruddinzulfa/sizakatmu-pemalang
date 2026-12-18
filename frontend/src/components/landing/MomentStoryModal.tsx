import React from 'react';
import type { ApiStoryItem } from '../../lib/api';
import { IconClose } from '../ui/Icons';

interface MomentStoryModalProps {
  story: ApiStoryItem;
  onClose: () => void;
  onNavigate: (path: string) => void;
}

export const MomentStoryModal: React.FC<MomentStoryModalProps> = ({
  story,
  onClose,
  onNavigate,
}) => (
  <div
    role="dialog"
    aria-modal="true"
    aria-label={story.title}
    onClick={onClose}
    className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6 bg-[#18120E]/80"
  >
    <div
      onClick={(e) => e.stopPropagation()}
      className="modal-morph-in w-full max-w-xl overflow-hidden rounded-[14px] bg-white text-[#18181B] shadow-2xl"
    >
      <div className="relative aspect-[16/10] bg-[#18120E]">
        <img
          src={story.image}
          alt={story.title}
          className="w-full h-full object-cover object-center"
        />
        <div
          className="absolute inset-0"
          style={{
            background: 'linear-gradient(to top, rgba(24,18,14,0.85), rgba(24,18,14,0.15))',
          }}
        />
        <button
          type="button"
          onClick={onClose}
          aria-label="Tutup cerita penyaluran"
          className="absolute top-4 right-4 w-[40px] h-[40px] rounded-[10px] bg-white/95 text-[#18181B] flex items-center justify-center hover:bg-white focus-ring"
        >
          <IconClose />
        </button>
        <div className="absolute bottom-4 left-6 right-6 text-white">
          <div className="text-[12px] font-bold uppercase text-[#FDBA74]">
            {story.code} · {story.ashnaf}
          </div>
          <h3 className="font-bebas text-[28px] leading-tight mt-1">{story.title}</h3>
        </div>
      </div>

      <div className="p-6 space-y-4">
        <div className="grid grid-cols-2 gap-4 pb-4 border-b border-[#E4E4E7]">
          <div>
            <div className="text-[12px] font-bold uppercase text-[#52525B]">Realisasi Dana</div>
            <div className="font-bebas text-[26px] text-[#EA580C] leading-none mt-1">
              {story.amount}
            </div>
          </div>
          <div>
            <div className="text-[12px] font-bold uppercase text-[#52525B]">Cakupan Penerima</div>
            <div className="text-[15px] font-semibold text-[#18181B] mt-1">
              {story.beneficiariesCount}
            </div>
          </div>
        </div>

        <p className="text-[15px] leading-[1.6] text-[#18181B]">{story.description}</p>
        <p className="text-[14px] leading-[1.6] text-[#52525B] bg-[#F8F9FA] p-4 rounded-[10px]">
          {story.fieldNote}
        </p>

        <div className="pt-2 flex flex-wrap items-center justify-between gap-3">
          <button
            type="button"
            onClick={() => {
              onClose();
              onNavigate('/pemalang');
            }}
            className="h-[40px] px-5 rounded-full bg-[#EA580C] text-white text-[13px] font-semibold inline-flex items-center hover:bg-[#C2410C] transition-colors focus-ring"
          >
            Lihat Rincian 14 Kecamatan
          </button>
          <button
            type="button"
            onClick={onClose}
            className="text-[14px] font-semibold text-[#52525B] hover:text-[#18181B]"
          >
            Tutup
          </button>
        </div>
      </div>
    </div>
  </div>
);
