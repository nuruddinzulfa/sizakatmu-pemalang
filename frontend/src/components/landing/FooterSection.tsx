import React from "react";
import { LazismuPemalangLogo } from "../ui/CommonUi";
import { IconArrowUp } from "../ui/Icons";

interface FooterSectionProps {
  verifySerialInput: string;
  onChangeVerifySerial: (val: string) => void;
  onOpenOverlay: (view: "verify" | "portal") => void;
  onNavigate: (path: string) => void;
  onScrollToTop: () => void;
}

export const FooterSection: React.FC<FooterSectionProps> = ({
  verifySerialInput,
  onChangeVerifySerial,
  onOpenOverlay,
  onNavigate,
  onScrollToTop,
}) => (
  <footer className="bg-[#18120E] text-white pt-16 pb-12">
    <div className="px-[var(--gutter)]">
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-12 gap-10 pb-12 border-b border-white/15">
        <div className="lg:col-span-4 space-y-4">
          <LazismuPemalangLogo variant="light" />
          <p className="text-[15px] leading-[1.6] text-white/75 max-w-[36ch]">
            Lembaga Amil Zakat Infaq dan Shadaqah Muhammadiyah Kabupaten
            Pemalang. Mengelola dana umat secara transparan dan tepat sasaran di
            empat belas kecamatan.
          </p>
        </div>

        <div className="lg:col-span-4 grid grid-cols-2 gap-6">
          <div>
            <h4 className="text-[12px] font-bold uppercase tracking-[0.08em] text-[#FDBA74] mb-3">
              Pilar Sistem
            </h4>
            <ul className="space-y-2 text-[14px] text-white/80">
              <li>
                <a href="#penghimpunan" className="hover:text-white">
                  01 · Penghimpunan
                </a>
              </li>
              <li>
                <a href="#prioritas-saw" className="hover:text-white">
                  02 · Prioritas Penerima Zakat
                </a>
              </li>
              <li>
                <a href="#penyaluran" className="hover:text-white">
                  03 · Dokumentasi
                </a>
              </li>
              <li>
                <a href="#pemalang" className="hover:text-white">
                  04 · Sebaran Pemalang
                </a>
              </li>
            </ul>
          </div>

          <div>
            <h4 className="text-[12px] font-bold uppercase tracking-[0.08em] text-[#FDBA74] mb-3">
              Akses Cepat
            </h4>
            <ul className="space-y-2 text-[14px] text-white/80">
              <li>
                <button
                  type="button"
                  onClick={() => onNavigate("/pemalang")}
                  className="hover:text-white"
                >
                  Rincian 14 Kecamatan
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => onNavigate("/admin")}
                  className="hover:text-white"
                >
                  Halaman Admin & SPK SAW
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => onOpenOverlay("portal")}
                  className="hover:text-white"
                >
                  Portal Muzakki Pribadi
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => onOpenOverlay("verify")}
                  className="hover:text-white"
                >
                  Verifikasi BSZ QR
                </button>
              </li>
            </ul>
          </div>
        </div>

        <div className="lg:col-span-4">
          <h4 className="font-bebas text-[26px] text-white leading-tight">
            Cek Keaslian Bukti Setor Zakat.
          </h4>
          <p className="text-[14px] text-white/75 mt-1.5 mb-4">
            Masukkan nomor seri BSZ yang tertera pada bukti setor atau hasil
            pindai QR.
          </p>

          <form
            onSubmit={(e) => {
              e.preventDefault();
              onOpenOverlay("verify");
            }}
          >
            <label htmlFor="footer-bsz-serial" className="sr-only">
              Nomor Seri Bukti Setor Zakat
            </label>
            <div className="flex gap-2">
              <input
                id="footer-bsz-serial"
                type="text"
                value={verifySerialInput}
                onChange={(e) => onChangeVerifySerial(e.target.value)}
                placeholder="BSZ-PML-2026-00142"
                className="flex-1 h-[44px] rounded-[10px] bg-white/10 border border-white/25 px-3.5 text-[14px] font-medium text-white placeholder:text-white/50 focus:outline-none focus:border-[#FDBA74]"
              />
              <button
                type="submit"
                className="h-[44px] px-5 rounded-[10px] bg-[#EA580C] text-white text-[14px] font-semibold shrink-0 hover:bg-[#C2410C] transition-colors focus-ring-dark"
              >
                Verifikasi
              </button>
            </div>
          </form>
        </div>
      </div>

      <div className="pt-8 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 text-[14px] text-white/70">
        <div>© 2026 SiZakatMu · Lazismu Kabupaten Pemalang.</div>
        <button
          type="button"
          onClick={onScrollToTop}
          className="group inline-flex items-center gap-2 text-[14px] font-semibold text-white hover:text-[#FDBA74] transition-colors focus-ring-dark"
        >
          <span>Kembali ke atas</span>
          <IconArrowUp className="w-4 h-4 transition-transform duration-200 group-hover:-translate-y-0.5" />
        </button>
      </div>
    </div>
  </footer>
);
