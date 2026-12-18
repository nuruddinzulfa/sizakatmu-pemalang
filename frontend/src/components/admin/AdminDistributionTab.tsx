import React, { useEffect, useState } from 'react';
import { type ApiAdminDistribution, backendApi } from '../../lib/api';
import { formatNumber, formatRupiah } from '../../lib/formatters';
import type { EvaluatedMustahikRow } from './AdminSpkSawTab';

interface AdminDistributionTabProps {
  pendingMustahik: EvaluatedMustahikRow[];
  distributions: ApiAdminDistribution[];
  selectedMustahikCode: string;
  onSelectMustahikCode: (code: string) => void;
  onRefreshAll: () => Promise<void>;
  onToast: (msg: string) => void;
}

export const AdminDistributionTab: React.FC<AdminDistributionTabProps> = ({
  pendingMustahik,
  distributions,
  selectedMustahikCode,
  onSelectMustahikCode,
  onRefreshAll,
  onToast,
}) => {
  const [amilNote, setAmilNote] = useState(
    'Santunan tunai & paket sembako diserahkan langsung di kediaman mustahik oleh Amil Lazismu Pemalang.'
  );
  const [isConfirming, setIsConfirming] = useState(false);

  useEffect(() => {
    if (
      pendingMustahik.length > 0 &&
      !pendingMustahik.some((m) => m.id === selectedMustahikCode)
    ) {
      onSelectMustahikCode(pendingMustahik[0].id);
    }
  }, [pendingMustahik, selectedMustahikCode, onSelectMustahikCode]);

  const handleConfirm = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedMustahikCode) return;
    setIsConfirming(true);
    const res = await backendApi.confirmDistribution({
      mustahik_code: selectedMustahikCode,
      field_note: amilNote.trim() || 'Tersalurkan oleh Amil Lapangan Lazismu Pemalang.',
    });
    setIsConfirming(false);
    if (res?.status === 'ok') {
      await onRefreshAll();
      onToast(res.message);
    } else {
      onToast('Gagal mengonfirmasi penyaluran.');
    }
  };

  const handleRevert = async (dist: ApiAdminDistribution) => {
    const ok = window.confirm(
      `Batalkan catatan penyaluran untuk "${dist.mustahikName}" sebesar ${formatRupiah(
        dist.amount
      )}? Status mustahik akan kembali ke Siap Salur dan angka 14 Kecamatan & ACR langsung dikurangi.`
    );
    if (!ok) return;
    const res = await backendApi.revertDistribution(dist.id);
    if (res?.status === 'ok') {
      await onRefreshAll();
      onToast(res.message);
    } else {
      onToast('Gagal membatalkan penyaluran.');
    }
  };

  return (
    <div className="space-y-6">
      <form
        onSubmit={handleConfirm}
        className="rounded-[14px] bg-white border border-[#E4E4E7] p-6 space-y-4"
      >
        <div>
          <div className="text-[12px] font-bold uppercase tracking-[0.08em] text-[#EA580C]">
            Eksekusi Amil Lapangan · Kepatuhan 8 Ashnaf
          </div>
          <h2 className="font-bebas text-[28px] text-[#18181B] leading-none mt-1">
            Konfirmasi Serah Terima Mustahik Prioritas
          </h2>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label htmlFor="dist-select" className="block text-[13px] font-semibold text-[#3F3F46] mb-1.5">
              Pilih Mustahik Siap Salur (Terurut Skor SAW)
            </label>
            <select
              id="dist-select"
              value={selectedMustahikCode}
              onChange={(e) => onSelectMustahikCode(e.target.value)}
              disabled={pendingMustahik.length === 0}
              className="w-full h-[46px] px-3.5 rounded-[10px] border border-[#D4D4D8] bg-white text-[14px] font-semibold focus-ring"
            >
              {pendingMustahik.length > 0 ? (
                pendingMustahik.map((m, idx) => (
                  <option key={m.id} value={m.id}>
                    #{idx + 1} · {m.name} (Kec. {m.districtName}, {m.ashnaf},{' '}
                    {formatRupiah(m.recommendedGrant)})
                  </option>
                ))
              ) : (
                <option value="">Seluruh mustahik sudah tersalurkan</option>
              )}
            </select>
          </div>

          <div>
            <label htmlFor="dist-note" className="block text-[13px] font-semibold text-[#3F3F46] mb-1.5">
              Berita Acara & Catatan Amil
            </label>
            <input
              id="dist-note"
              type="text"
              required
              value={amilNote}
              onChange={(e) => setAmilNote(e.target.value)}
              className="w-full h-[46px] px-3.5 rounded-[10px] border border-[#D4D4D8] text-[14px] focus-ring"
            />
          </div>
        </div>

        <button
          type="submit"
          disabled={pendingMustahik.length === 0 || isConfirming}
          className="h-[46px] px-6 rounded-full bg-[#EA580C] text-white text-[14px] font-semibold hover:bg-[#C2410C] disabled:opacity-50 focus-ring"
        >
          {isConfirming ? 'Memproses Penyaluran...' : 'Konfirmasi Tersalurkan & Perbarui 14 Kecamatan'}
        </button>
      </form>

      <div className="rounded-[14px] bg-white border border-[#E4E4E7] p-6">
        <div className="pb-4 border-b border-[#E4E4E7]">
          <h2 className="font-bebas text-[26px] text-[#18181B] leading-none">
            Riwayat Penyaluran Terverifikasi ({formatNumber(distributions.length)})
          </h2>
          <p className="text-[13px] text-[#52525B] mt-1">
            Jika terjadi kesalahan pencatatan, klik <strong>Batalkan</strong> untuk mengurangi angka
            penyaluran kecamatan & ACR secara otomatis.
          </p>
        </div>

        <div className="mt-4 overflow-x-auto">
          <table className="w-full min-w-[720px] border-collapse text-left text-[14px]">
            <thead>
              <tr className="bg-[#F8F9FA] border-b border-[#E4E4E7] text-[12px] font-bold uppercase text-[#52525B]">
                <th className="py-3 px-4">Mustahik & Kecamatan</th>
                <th className="py-3 px-4">Ashnaf</th>
                <th className="py-3 px-4 text-right">Nominal</th>
                <th className="py-3 px-4">Catatan & Waktu</th>
                <th className="py-3 px-4 text-right">Koreksi</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#E4E4E7] tabular-nums">
              {distributions.map((d) => (
                <tr key={d.id}>
                  <td className="py-3.5 px-4">
                    <div className="font-semibold text-[#18181B]">{d.mustahikName}</div>
                    <div className="text-[12px] text-[#52525B]">
                      {d.mustahikCode} · Kec. {d.districtName}
                    </div>
                  </td>
                  <td className="py-3.5 px-4">
                    <span className="px-2 py-0.5 rounded-[6px] bg-[#FFEDD5] text-[#C2410C] text-[12px] font-bold">
                      {d.ashnaf}
                    </span>
                  </td>
                  <td className="py-3.5 px-4 text-right font-bold text-[#EA580C]">
                    {formatRupiah(d.amount)}
                  </td>
                  <td className="py-3.5 px-4 text-[13px] text-[#52525B]">
                    <div>{d.fieldNote}</div>
                    <div className="text-[12px] text-[#71717A]">{d.distributedAt}</div>
                  </td>
                  <td className="py-3.5 px-4 text-right">
                    <button
                      type="button"
                      onClick={() => handleRevert(d)}
                      className="h-[32px] px-3 rounded-[8px] border border-[#FECACA] bg-[#FEF2F2] text-[12px] font-semibold text-[#B91C1C] hover:bg-[#FEE2E2]"
                    >
                      Batalkan
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};
