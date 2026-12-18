import React, { useState } from 'react';

interface DynamicIslandNavProps {
  showStickyRail: boolean;
  activeSectionId: string;
  activeChapterMeta: { id: string; num: string; label: string };
  acrRatio: number;
  personalBszCount: number;
  progressBarRef: React.RefObject<HTMLDivElement | null>;
  onOpenPortal: () => void;
}

const CHAPTER_LINKS = [
  { id: 'penghimpunan', num: '01', label: 'Hitung' },
  { id: 'prioritas-saw', num: '02', label: 'SAW' },
  { id: 'penyaluran', num: '03', label: 'Salur' },
  { id: 'pemalang', num: '04', label: '14 Kec.' },
];

export const DynamicIslandNav: React.FC<DynamicIslandNavProps> = ({
  showStickyRail,
  activeSectionId,
  activeChapterMeta,
  acrRatio,
  personalBszCount,
  progressBarRef,
  onOpenPortal,
}) => {
  const [islandExpanded, setIslandExpanded] = useState(false);

  return (
    <aside
      aria-label="Dynamic Island Navigasi & Progres Halaman"
      onMouseEnter={() => setIslandExpanded(true)}
      onMouseLeave={() => setIslandExpanded(false)}
      className={`fixed top-3.5 left-1/2 -translate-x-1/2 z-40 transition-all duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] ${
        showStickyRail
          ? 'translate-y-0 opacity-100 pointer-events-auto'
          : '-translate-y-8 opacity-0 pointer-events-none'
      }`}
    >
      {/* Keep backdrop-blur scoped solely to this floating bar for compositor performance. */}
      <div
        className={`relative overflow-hidden rounded-full border border-[#E4E4E7] shadow-lg transition-all duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] ${
          islandExpanded ? 'px-4 py-2 max-w-[94vw]' : 'px-3.5 py-1.5 max-w-[92vw]'
        }`}
        style={{
          backgroundColor: 'rgba(24, 18, 14, 0.92)',
          backdropFilter: 'blur(12px)',
        }}
      >
        <div className="flex items-center gap-3 sm:gap-4 text-white">
          <button
            type="button"
            onClick={() => setIslandExpanded((prev) => !prev)}
            aria-expanded={islandExpanded}
            className="inline-flex items-center gap-2 text-[13px] font-semibold whitespace-nowrap focus-ring-dark rounded-full px-1.5 py-0.5"
          >
            <span className="w-2 h-2 rounded-full bg-[#FDBA74]" aria-hidden="true" />
            <span className="text-[#FDBA74] tabular-nums">{activeChapterMeta.num}</span>
            <span>{activeChapterMeta.label}</span>
            <span className="hidden sm:inline text-white/50">·</span>
            <span className="hidden sm:inline text-[12px] text-white/80 tabular-nums">
              ACR {acrRatio.toFixed(1)}%
            </span>
          </button>

          <nav
            aria-label="Navigasi Bab Halaman"
            className={`hidden md:flex items-center gap-1 overflow-hidden transition-all duration-300 ${
              islandExpanded ? 'max-w-[420px] opacity-100' : 'max-w-0 opacity-0'
            }`}
          >
            {CHAPTER_LINKS.map((chap) => {
              const isCurrent = activeSectionId === chap.id;
              return (
                <a
                  key={chap.id}
                  href={`#${chap.id}`}
                  aria-current={isCurrent ? 'location' : undefined}
                  className={`px-2.5 py-1 rounded-full text-[12px] font-semibold whitespace-nowrap transition-colors focus-ring-dark ${
                    isCurrent
                      ? 'bg-[#EA580C] text-white'
                      : 'text-white/75 hover:text-white hover:bg-white/10'
                  }`}
                >
                  {chap.num} {chap.label}
                </a>
              );
            })}
          </nav>

          <div className="flex items-center gap-2 pl-1 border-l border-white/15">
            <button
              type="button"
              onClick={onOpenPortal}
              className="text-[12px] font-semibold text-white/85 hover:text-white whitespace-nowrap px-2 py-1 rounded-full hover:bg-white/10 transition-colors focus-ring-dark"
            >
              Portal ({personalBszCount})
            </button>
            <a
              href="#penghimpunan"
              className="btn-directional h-[30px] px-3.5 rounded-full bg-[#EA580C] text-white text-[12px] font-semibold inline-flex items-center whitespace-nowrap focus-ring-dark"
              style={{ '--fill-hover': '#C2410C' } as React.CSSProperties}
            >
              Tunaikan
            </a>
          </div>
        </div>

        <div aria-hidden="true" className="absolute bottom-0 inset-x-0 h-[2px] bg-white/10">
          <div
            ref={progressBarRef}
            className="h-full w-full origin-left bg-[#FDBA74]"
            style={{ transform: 'scaleX(0)' }}
          />
        </div>
      </div>
    </aside>
  );
};
