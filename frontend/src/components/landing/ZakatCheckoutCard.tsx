import React from 'react';
import { type ApiBszRecord, type ApiDistrictItem, backendApi } from '../../lib/api';
import { formatRupiah } from '../../lib/formatters';
import type { ZakatCalculationResult } from '../../lib/zakatCalculator';
import { DeterministicQrSvg, SmoothNumber } from '../ui/CommonUi';
import { IconCheck, IconChevronDown, IconCopy } from '../ui/Icons';

interface ZakatCheckoutCardProps {
  calculation: ZakatCalculationResult;
  districts: ApiDistrictItem[];
  muzakkiName: string;
  muzakkiDistrict: string;
  paymentChannel: string;
  formError: string;
  isProcessingPayment: boolean;
  latestIssuedBsz: ApiBszRecord | null;
  onChangeName: (value: string) => void;
  onChangeDistrict: (value: string) => void;
  onChangeChannel: (value: string) => void;
  onSubmit: (e: React.FormEvent) => void;
  onResetIssuedBsz: () => void;
  onOpenVerify: (serial: string) => void;
  onCopySerial: (serial: string) => void;
}

export const ZakatCheckoutCard: React.FC<ZakatCheckoutCardProps> = ({
  calculation,
  districts,
  muzakkiName,
  muzakkiDistrict,
  paymentChannel,
  formError,
  isProcessingPayment,
  latestIssuedBsz,
  onChangeName,
  onChangeDistrict,
  onChangeChannel,
  onSubmit,
  onResetIssuedBsz,
  onOpenVerify,
  onCopySerial,
}) => (
  <div className="lg:col-span-6 rounded-[14px] bg-[#F8F9FA] border border-[#E4E4E7] p-6 sm:p-7">
    <div className="flex flex-wrap items-start justify-between gap-4 pb-5 border-b border-[#E4E4E7]">
      <div>
        <span className="text-[12px] font-bold uppercase tracking-[0.08em] text-[#EA580C]">
          Expo Sandbox Simulator
        </span>
        <h3 className="text-[20px] sm:text-[22px] font-bold text-[#18181B] leading-tight mt-1">
          {calculation.title}
        </h3>
      </div>
      <div className="text-left sm:text-right">
        <div className="text-[12px] font-semibold text-[#52525B]">Estimasi Tunai</div>
        <div className="font-bebas text-[36px] text-[#EA580C] leading-none mt-1 tabular-nums">
          <SmoothNumber value={calculation.amount} formatter={formatRupiah} />
        </div>
      </div>
    </div>

    <div className="my-5 overflow-hidden rounded-[8px] border border-[#E4E4E7] bg-white">
      <table className="w-full border-collapse text-left text-[14px]">
        <tbody className="divide-y divide-[#E4E4E7]">
          <tr>
            <td className="py-3 px-4 text-[#52525B]">Batas Nisab Syariah</td>
            <td className="py-3 px-4 text-right font-semibold text-[#18181B] tabular-nums">
              {calculation.nisabLabel}
            </td>
          </tr>
          <tr className="bg-[#FAFAFA]">
            <td className="py-3 px-4 text-[#52525B]">Status Wajib Zakat</td>
            <td className="py-3 px-4 text-right">
              <span
                className={`inline-block font-bold text-[12px] px-2.5 py-0.5 rounded-[6px] ${
                  calculation.isAboveNisab
                    ? 'bg-[#FFEDD5] text-[#EA580C]'
                    : 'bg-[#F4F4F5] text-[#3F3F46]'
                }`}
              >
                {calculation.isAboveNisab ? 'Wajib Zakat' : 'Infak Terikat'}
              </span>
            </td>
          </tr>
          <tr>
            <td className="py-3 px-4 text-[#52525B]">Ketentuan Tarif</td>
            <td className="py-3 px-4 text-right font-semibold text-[#18181B] tabular-nums">
              {calculation.rateLabel}
            </td>
          </tr>
        </tbody>
      </table>
    </div>

    {latestIssuedBsz ? (
      <div className="mt-5 p-5 rounded-[12px] bg-white border border-[#EA580C]">
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
          <div className="space-y-1.5">
            <div className="inline-flex items-center gap-1.5 text-[12px] font-bold uppercase tracking-[0.06em] text-[#EA580C]">
              <IconCheck className="w-4 h-4" />
              <span>Bukti Setor Zakat (BSZ) Terbit</span>
            </div>
            <div className="flex flex-wrap items-center gap-2.5">
              <span className="font-bebas text-[24px] text-[#18181B]">
                {latestIssuedBsz.serial}
              </span>
              <button
                type="button"
                onClick={() => onCopySerial(latestIssuedBsz.serial)}
                aria-label="Salin nomor seri BSZ"
                className="h-[32px] px-3 rounded-[8px] bg-[#F4F4F5] text-[12px] font-semibold text-[#18181B] inline-flex items-center gap-1 hover:bg-[#E4E4E7] focus-ring"
              >
                <IconCopy className="w-3.5 h-3.5" />
                <span>Salin</span>
              </button>
            </div>
            <p className="text-[14px] text-[#52525B]">
              Atas nama <strong className="text-[#18181B]">{latestIssuedBsz.muzakkiName}</strong> (
              {latestIssuedBsz.district}) sebesar{' '}
              <strong className="text-[#EA580C]">{formatRupiah(latestIssuedBsz.amount)}</strong>.
            </p>
          </div>
          <DeterministicQrSvg serial={latestIssuedBsz.serial} />
        </div>

        <div className="mt-4 pt-4 border-t border-[#E4E4E7] flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap items-center gap-2.5">
            <button
              type="button"
              onClick={() => onOpenVerify(latestIssuedBsz.serial)}
              className="h-[38px] px-4 rounded-full bg-[#EA580C] text-white text-[13px] font-semibold hover:bg-[#C2410C] transition-colors focus-ring"
            >
              Buka Verifikasi QR
            </button>

            <a
              href={backendApi.getBszPdfUrl(latestIssuedBsz.serial)}
              target="_blank"
              rel="noreferrer"
              className="h-[38px] px-4 rounded-full border border-[#18181B] bg-white text-[#18181B] text-[13px] font-semibold inline-flex items-center hover:bg-[#F4F4F5] transition-colors focus-ring"
            >
              Unduh BSZ PDF
            </a>
          </div>

          <button
            type="button"
            onClick={onResetIssuedBsz}
            className="text-[14px] font-semibold text-[#52525B] hover:text-[#18181B]"
          >
            Hitung Transaksi Baru
          </button>
        </div>
      </div>
    ) : (
      <form onSubmit={onSubmit} className="mt-5 space-y-4">
        <div>
          <label
            htmlFor="muzakki-fullname"
            className="block text-[13px] font-semibold text-[#3F3F46] mb-1.5"
          >
            Nama Lengkap Muzakki
          </label>
          <input
            id="muzakki-fullname"
            type="text"
            placeholder="Nama Anda atau keluarga"
            value={muzakkiName}
            onChange={(e) => onChangeName(e.target.value)}
            className="w-full h-[46px] px-3.5 rounded-[10px] bg-white border border-[#D4D4D8] text-[15px] font-medium text-[#18181B] focus-ring"
          />
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <div>
            <label
              htmlFor="muzakki-district"
              className="block text-[13px] font-semibold text-[#3F3F46] mb-1.5"
            >
              Kecamatan Domisili
            </label>
            <div className="relative">
              <select
                id="muzakki-district"
                value={muzakkiDistrict}
                onChange={(e) => onChangeDistrict(e.target.value)}
                className="w-full h-[46px] pl-3.5 pr-10 rounded-[10px] bg-white border border-[#D4D4D8] text-[15px] font-medium text-[#18181B] appearance-none focus-ring"
              >
                {districts.map((d) => (
                  <option key={d.id} value={d.name}>
                    Kec. {d.name}
                  </option>
                ))}
                <option value="Luar Pemalang">Luar Kab. Pemalang</option>
              </select>
              <IconChevronDown className="w-4 h-4 text-[#71717A] pointer-events-none absolute right-3.5 top-1/2 -translate-y-1/2" />
            </div>
          </div>

          <div>
            <label
              htmlFor="payment-channel"
              className="block text-[13px] font-semibold text-[#3F3F46] mb-1.5"
            >
              Kanal Pembayaran
            </label>
            <div className="relative">
              <select
                id="payment-channel"
                value={paymentChannel}
                onChange={(e) => onChangeChannel(e.target.value)}
                className="w-full h-[46px] pl-3.5 pr-10 rounded-[10px] bg-white border border-[#D4D4D8] text-[15px] font-medium text-[#18181B] appearance-none focus-ring"
              >
                <option value="QRIS Lazismu Pemalang">QRIS Lazismu Pemalang</option>
                <option value="BSI Virtual Account">BSI Virtual Account</option>
                <option value="Bank Jateng Syariah">Bank Jateng Syariah</option>
              </select>
              <IconChevronDown className="w-4 h-4 text-[#71717A] pointer-events-none absolute right-3.5 top-1/2 -translate-y-1/2" />
            </div>
          </div>
        </div>

        {formError && (
          <p role="status" className="text-[14px] font-semibold text-[#C2410C]">
            {formError}
          </p>
        )}

        <button
          type="submit"
          disabled={isProcessingPayment}
          className="w-full h-[48px] px-6 rounded-full bg-[#18181B] text-white text-[15px] font-semibold transition-colors hover:bg-[#EA580C] disabled:opacity-60 focus-ring"
        >
          {isProcessingPayment
            ? 'Menerbitkan BSZ Digital...'
            : `Tunaikan & Terbitkan BSZ (${formatRupiah(calculation.amount)})`}
        </button>
      </form>
    )}
  </div>
);
