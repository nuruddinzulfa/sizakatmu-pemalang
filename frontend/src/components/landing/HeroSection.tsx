import React from 'react';
import type { AuthUser } from '../../lib/api';
import { SubtleShaderCanvas } from '../SubtleShaderCanvas';
import { LazismuPemalangLogo } from '../ui/CommonUi';
import { IconArrowRight, IconClose, IconMenu } from '../ui/Icons';

interface HeroSectionProps {
  heroRevealed: boolean;
  reducedMotion: boolean;
  heroImgRef: React.RefObject<HTMLImageElement | null>;
  mobileMenuOpen: boolean;
  onToggleMobileMenu: () => void;
  onCloseMobileMenu: () => void;
  adminUser: AuthUser | null;
  personalBszCount: number;
  acrRatio: number;
  onNavigate: (path: string) => void;
  onOpenOverlay: (view: 'verify' | 'portal') => void;
}

export const HeroSection: React.FC<HeroSectionProps> = ({
  heroRevealed,
  reducedMotion,
  heroImgRef,
  mobileMenuOpen,
  onToggleMobileMenu,
  onCloseMobileMenu,
  adminUser,
  personalBszCount,
  acrRatio,
  onNavigate,
  onOpenOverlay,
}) => {
  const marqueeItems = [
    { text: '14 Kecamatan Kabupaten Pemalang', href: '#pemalang' },
    { text: `ACR Real-Time ${acrRatio.toFixed(1)}%`, href: '#pemalang' },
    { text: 'SPK SAW 5 Kriteria Transparan', href: '#prioritas-saw' },
    { text: 'BSZ QR Terverifikasi Instan', href: '#penghimpunan' },
    { text: '8 Golongan Ashnaf Tersalur', href: '#penyaluran' },
    { text: 'Sub Timur · Tengah · Selatan', href: '#pemalang' },
  ];

  return (
    <>
      <header className="relative min-h-[100svh] flex flex-col justify-between bg-[#18120E] text-[#FFFFFF] overflow-hidden">
        <div className="absolute inset-0 z-0 overflow-hidden hero-curtain-media">
          <img
            ref={heroImgRef}
            src="/assets/images/lazismu-relawan-ramadhan.jpg"
            alt="Barisan relawan Lazismu menjalankan kampanye zakat di lapangan"
            className="w-full h-full object-cover object-center will-change-transform"
            style={{ transform: 'translate3d(0, 0px, 0) scale(1.06)' }}
          />
          <SubtleShaderCanvas
            reducedMotion={reducedMotion}
            className="absolute inset-0 w-full h-full mix-blend-screen opacity-95"
          />
          <div
            className="absolute inset-0"
            style={{
              background:
                'linear-gradient(180deg, rgba(24, 18, 14, 0.72) 0%, rgba(24, 18, 14, 0.44) 45%, rgba(24, 18, 14, 0.88) 100%)',
            }}
          />
        </div>

        <nav
          aria-label="Navigasi Utama"
          className="relative z-20 px-[var(--gutter)] pt-6 pb-4 flex items-center justify-between gap-4 border-b border-white/15"
        >
          <a
            href="#top"
            className="focus-ring-dark rounded-[8px]"
            aria-label="Beranda SiZakatMu Lazismu Kabupaten Pemalang"
          >
            <LazismuPemalangLogo variant="light" />
          </a>

          <div className="hidden lg:flex items-center gap-7 text-[15px] font-medium">
            {[
              { id: 'penghimpunan', label: 'Penghimpunan' },
              { id: 'prioritas-saw', label: 'Alur SPK SAW' },
              { id: 'penyaluran', label: 'Dokumentasi' },
            ].map((navItem) => (
              <a
                key={navItem.id}
                href={`#${navItem.id}`}
                className="py-1 text-white/85 hover:text-white border-b border-transparent hover:border-[#FDBA74] transition-colors focus-ring-dark"
              >
                {navItem.label}
              </a>
            ))}
            <button
              type="button"
              onClick={() => onNavigate('/pemalang')}
              className="py-1 text-white/85 hover:text-white border-b border-transparent hover:border-[#FDBA74] transition-colors focus-ring-dark"
            >
              Rincian 14 Kec.
            </button>
          </div>

          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => onNavigate('/admin')}
              className="hidden md:inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full border border-white/25 text-[13px] font-semibold text-white/90 hover:bg-white/10 hover:text-white transition-colors focus-ring-dark"
            >
              <span>{adminUser ? `Admin (${adminUser.role.toUpperCase()})` : 'Halaman Admin'}</span>
            </button>

            <button
              type="button"
              onClick={() => onOpenOverlay('portal')}
              className="hidden sm:inline-flex items-center gap-2 text-[14px] font-semibold text-white/90 hover:text-white focus-ring-dark"
            >
              <span>Portal Muzakki</span>
              {personalBszCount > 0 && (
                <span className="px-2 py-0.5 text-[12px] font-bold rounded-[6px] bg-white/15 text-white tabular-nums">
                  {personalBszCount}
                </span>
              )}
            </button>

            <a
              href="#penghimpunan"
              className="inline-flex items-center justify-center h-[42px] px-4 sm:px-5 rounded-full bg-white text-[#18181B] text-[14px] font-semibold hover:bg-[#FFF7ED] transition-colors focus-ring-dark whitespace-nowrap"
            >
              Tunaikan Zakat
            </a>

            <button
              type="button"
              onClick={onToggleMobileMenu}
              aria-expanded={mobileMenuOpen}
              aria-label="Buka menu navigasi"
              className="lg:hidden w-[44px] h-[44px] rounded-[10px] border border-white/30 inline-flex items-center justify-center text-white focus-ring-dark shrink-0"
            >
              {mobileMenuOpen ? <IconClose /> : <IconMenu />}
            </button>
          </div>
        </nav>

        {mobileMenuOpen && (
          <div className="lg:hidden relative z-30 mx-[18px] mt-2 p-3 rounded-[14px] bg-[#FFFFFF] text-[#18181B] shadow-xl">
            <div className="flex flex-col gap-1 text-[16px] font-semibold">
              {[
                { label: '01 · Penghimpunan & BSZ', href: '#penghimpunan' },
                { label: '02 · Alur SPK SAW', href: '#prioritas-saw' },
                { label: '03 · Dokumentasi Penyaluran', href: '#penyaluran' },
                { label: '04 · Sebaran Pemalang', href: '#pemalang' },
              ].map((item) => (
                <a
                  key={item.href}
                  href={item.href}
                  onClick={onCloseMobileMenu}
                  className="px-4 py-3 rounded-[8px] hover:bg-[#F4F4F5] transition-colors"
                >
                  {item.label}
                </a>
              ))}
              <div className="h-[1px] bg-[#E4E4E7] my-1" />
              <button
                type="button"
                onClick={() => {
                  onCloseMobileMenu();
                  onNavigate('/pemalang');
                }}
                className="px-4 py-3 rounded-[8px] text-left text-[#18181B] hover:bg-[#F4F4F5]"
              >
                Rincian 14 Kecamatan Pemalang
              </button>
              <button
                type="button"
                onClick={() => {
                  onCloseMobileMenu();
                  onNavigate('/admin');
                }}
                className="px-4 py-3 rounded-[8px] text-left text-[#18181B] hover:bg-[#F4F4F5]"
              >
                Halaman Admin & SPK SAW
              </button>
              <button
                type="button"
                onClick={() => {
                  onCloseMobileMenu();
                  onOpenOverlay('portal');
                }}
                className="px-4 py-3 rounded-[8px] text-left text-[#EA580C] hover:bg-[#F4F4F5]"
              >
                Portal Muzakki Pribadi
              </button>
              <button
                type="button"
                onClick={() => {
                  onCloseMobileMenu();
                  onOpenOverlay('verify');
                }}
                className="px-4 py-3 rounded-[8px] text-left text-[#18181B] hover:bg-[#F4F4F5]"
              >
                Verifikasi BSZ QR
              </button>
            </div>
          </div>
        )}

        <div className="relative z-10 px-[var(--gutter)] my-auto py-10 sm:py-14">
          <div className={`max-w-5xl ${heroRevealed ? 'is-revealed' : ''}`}>
            <div className="inline-block px-3 py-1 rounded-[4px] bg-[#EA580C] text-white text-[12px] font-bold tracking-[0.12em] uppercase mb-4">
              Lazismu Kabupaten Pemalang
            </div>

            <h1 className="font-bebas text-[clamp(62px,8.6vw,122px)] leading-[0.88] tracking-[0.01em] uppercase">
              <span className="split-mask-line">
                <span className="split-mask-inner text-[#FB923C]">Tata Kelola Zakat</span>
              </span>
              <span className="split-mask-line">
                <span className="split-mask-inner text-white" style={{ transitionDelay: '90ms' }}>
                  Kabupaten Pemalang.
                </span>
              </span>
            </h1>

            <p className="mt-5 text-[15px] sm:text-[17px] leading-[1.6] text-white/90 max-w-[48ch] text-pretty">
              Hitung lima jenis zakat dengan bukti setor ber-QR, urutkan mustahik delapan ashnaf
              menggunakan metode SAW, dan pantau penyalurannya di empat belas kecamatan Kabupaten
              Pemalang.
            </p>

            <div className="mt-7 flex flex-wrap items-center gap-3.5">
              <a
                href="#penghimpunan"
                className="btn-directional inline-flex items-center h-[46px] px-7 rounded-full bg-[#EA580C] text-white text-[15px] font-semibold focus-ring-dark"
                style={{ '--fill-hover': '#C2410C' } as React.CSSProperties}
              >
                Mulai Hitung Zakat
              </a>

              <button
                type="button"
                onClick={() => onNavigate('/pemalang')}
                className="group inline-flex items-center gap-2 h-[46px] px-6 rounded-full bg-white text-[#18181B] text-[15px] font-semibold hover:bg-[#FFF7ED] transition-colors focus-ring-dark"
              >
                <span>Lihat Rincian 14 Kecamatan</span>
                <IconArrowRight className="w-4 h-4 transition-transform duration-150 group-hover:translate-x-[3px]" />
              </button>
            </div>

            <div className="mt-5 flex flex-wrap items-center gap-2">
              {['Se-Pemalang (14 Kec.)', '8 Golongan Ashnaf', 'Terbuka & Transparan'].map(
                (tag) => (
                  <span
                    key={tag}
                    className="px-3 py-1 rounded-[6px] bg-white/12 border border-white/15 text-[12px] font-semibold text-white/90"
                  >
                    {tag}
                  </span>
                )
              )}
            </div>
          </div>
        </div>

        <div className="relative z-10 border-t border-white/15 bg-[#18120E]/85">
          <div className="px-[var(--gutter)] grid grid-cols-2 md:grid-cols-4">
            <div className="py-4 sm:py-5 pr-4 border-b md:border-b-0 border-white/15">
              <div className="text-[12px] font-semibold uppercase tracking-[0.08em] text-white/65">
                Cakupan
              </div>
              <div className="font-bebas text-[26px] text-white leading-none mt-1 tabular-nums">
                14 Kecamatan
              </div>
            </div>

            <div className="py-4 sm:py-5 px-4 border-l border-b md:border-b-0 border-white/15">
              <div className="text-[12px] font-semibold uppercase tracking-[0.08em] text-white/65">
                Kepatuhan Syariah
              </div>
              <div className="font-bebas text-[26px] text-white leading-none mt-1 tabular-nums">
                8 Ashnaf
              </div>
            </div>

            <div className="py-4 sm:py-5 pr-4 md:px-4 md:border-l border-white/15">
              <div className="text-[12px] font-semibold uppercase tracking-[0.08em] text-white/65">
                Seleksi Mustahik
              </div>
              <div className="font-bebas text-[26px] text-white leading-none mt-1">
                Metode SAW
              </div>
            </div>

            <div className="py-4 sm:py-5 pl-4 border-l border-white/15">
              <div className="text-[12px] font-semibold uppercase tracking-[0.08em] text-white/65">
                Bukti Setor
              </div>
              <div className="font-bebas text-[26px] text-[#FDBA74] leading-none mt-1">BSZ QR</div>
            </div>
          </div>
        </div>
      </header>

      <div
        aria-label="Sorotan Tata Kelola Zakat Pemalang"
        className="border-b border-[#E4E4E7] bg-[#F8F9FA] text-[#18181B]"
      >
        <div className="px-[var(--gutter)] h-[46px] flex items-center">
          <div className="marquee-viewport w-full overflow-hidden">
            <div className="marquee-track flex items-center gap-8">
              {[0, 1].map((dup) => (
                <div key={dup} className="flex items-center gap-8 shrink-0 pr-8">
                  {marqueeItems.map((item, i) => (
                    <a
                      key={`${dup}-${i}`}
                      href={item.href}
                      className="inline-flex items-center gap-3 text-[13px] font-semibold text-[#27272A] hover:text-[#EA580C] transition-colors whitespace-nowrap focus-ring rounded-sm"
                    >
                      <span className="w-1.5 h-1.5 rounded-full bg-[#EA580C]" aria-hidden="true" />
                      <span>{item.text}</span>
                    </a>
                  ))}
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </>
  );
};
