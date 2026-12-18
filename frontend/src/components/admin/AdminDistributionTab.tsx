import React, { useEffect, useMemo, useState } from 'react';
import { type ApiAdminDistribution, type AuthUser, backendApi } from '../../lib/api';
import { formatNumber, formatRupiah } from '../../lib/formatters';
import type { EvaluatedMustahikRow } from './AdminSpkSawTab';

interface AdminDistributionTabProps {
  currentUser: AuthUser;
  pendingMustahik: EvaluatedMustahikRow[];
  distributions: ApiAdminDistribution[];
  selectedMustahikCode: string;
  onSelectMustahikCode: (code: string) => void;
  onRefreshAll: () => Promise<void>;
  onToast: (msg: string) => void;
}

export const AdminDistributionTab: React.FC<AdminDistributionTabProps> = ({
  currentUser,
  pendingMustahik,
  distributions,
  selectedMustahikCode,
  onSelectMustahikCode,
  onRefreshAll,
  onToast,
}) => {
  const [amilNote, setAmilNote] = useState(
    'Santunan tunai & paket sembako diserahkan langsung di kediaman mustahik.'
  );
  const [isConfirming, setIsConfirming] = useState(false);
  const [amilFilter, setAmilFilter] = useState<'all' | 'mine'>('all');

  useEffect(() => {
    if (
      pendingMustahik.length > 0 &&
      !pendingMustahik.some((m) => m.id === selectedMustahikCode)
    ) {
      onSelectMustahikCode(pendingMustahik[0].id);
    }
  }, [pendingMustahik, selectedMustahikCode, onSelectMustahikCode]);

  const filteredDistributions = useMemo(() => {
    if (amilFilter === 'mine') {
      return distributions.filter((d) => d.amilId === currentUser.id);
    }
    return distributions;
  }, [distributions, amilFilter, currentUser.id]);

  const myCount = useMemo(
    () => distributions.filter((d) => d.amilId === currentUser.id).length,
    [distributions, currentUser.id]
  );

  const handleConfirm = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedMustahikCode) return;
    setIsConfirming(true);
    const res = await backendApi.confirmDistribution({
      mustahik_code: selectedMustahikCode,
      field_note: amilNote.trim() || 'Tersalurkan langsung kepada mustahik.',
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
    if (res.ok && res.body?.status === 'ok') {
      await onRefreshAll();
      onToast(res.body.message || 'Penyaluran berhasil dibatalkan.');
    } else {
      onToast(res.body?.message || 'Gagal membatalkan penyaluran.');
    }
  };

  return (
    <div className="space-y-6">
      <form
        onSubmit={handleConfirm}
        className="rounded-[14px] bg-white border border-[#E4E4E7] p-6 space-y-5"
      >
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 pb-4 border-b border-[#E4E4E7]">
          <div>
            <div className="text-[12px] font-bold uppercase tracking-[0.08em] text-[#EA580C]">
              Eksekusi Amil Lapangan · Kepatuhan 8 Ashnaf
            </div>
            <h2 className="font-bebas text-[28px] text-[#18181B] leading-none mt-1">
              Konfirmasi Serah Terima Mustahik Prioritas
            </h2>
          </div>

          <div className="rounded-[10px] bg-[#FFF7ED] border border-[#FED7AA] px-4 py-2.5 text-[13px]">
            <div className="text-[11px] font-bold uppercase tracking-[0.06em] text-[#C2410C]">
              Amil Penyalur Tercatat Otomatis (Terkunci dari Akun Login)
            </div>
            <div className="font-semibold text-[#18181B] mt-0.5">
              {currentUser.name}{' '}
              <span className="font-normal text-[#71717A]">· {currentUser.email}</span>
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label
              htmlFor="dist-select"
              className="block text-[13px] font-semibold text-[#3F3F46] mb-1.5"
            >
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
            <label
              htmlFor="dist-note"
              className="block text-[13px] font-semibold text-[#3F3F46] mb-1.5"
            >
              Berita Acara & Catatan Serah Terima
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

        <div className="flex flex-wrap items-center justify-between gap-3">
          <button
            type="submit"
            disabled={pendingMustahik.length === 0 || isConfirming}
            className="h-[46px] px-6 rounded-full bg-[#EA580C] text-white text-[14px] font-semibold hover:bg-[#C2410C] disabled:opacity-50 focus-ring"
          >
            {isConfirming
              ? 'Memproses Penyaluran...'
              : 'Konfirmasi Tersalurkan & Perbarui 14 Kecamatan'}
          </button>
          <span className="text-[12px] text-[#52525B]">
            Identitas amil tidak dapat diubah manual untuk mencegah penyaluran atas nama petugas lain.
          </span>
        </div>
      </form>

      <div className="rounded-[14px] bg-white border border-[#E4E4E7] p-6">
        <div className="flex flex-wrap items-end justify-between gap-4 pb-4 border-b border-[#E4E4E7]">
          <div>
            <h2 className="font-bebas text-[26px] text-[#18181B] leading-none">
              Riwayat Penyaluran Terverifikasi ({formatNumber(filteredDistributions.length)})
            </h2>
            <p className="text-[13px] text-[#52525B] mt-1">
              Setiap penyaluran mencatat akun Amil penanggung jawab secara permanen untuk keperluan
              audit internal Lazismu Pemalang.
            </p>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => setAmilFilter('all')}
              className={`h-[34px] px-3.5 rounded-full text-[12px] font-semibold transition-colors ${
                amilFilter === 'all'
                  ? 'bg-[#18120E] text-white'
                  : 'bg-[#F4F4F5] text-[#18181B] hover:bg-[#E4E4E7]'
              }`}
            >
              Semua Petugas ({distributions.length})
            </button>
            <button
              type="button"
              onClick={() => setAmilFilter('mine')}
              className={`h-[34px] px-3.5 rounded-full text-[12px] font-semibold transition-colors ${
                amilFilter === 'mine'
                  ? 'bg-[#EA580C] text-white'
                  : 'bg-[#F4F4F5] text-[#18181B] hover:bg-[#E4E4E7]'
              }`}
            >
              Penyaluran Saya ({myCount})
            </button>
          </div>
        </div>

        <div className="mt-4 overflow-hidden rounded-[10px] border border-[#E4E4E7]">
          <div className="overflow-x-auto">
            <table className="w-full min-w-[960px] table-fixed border-collapse text-left text-[14px]">
              <colgroup>
                <col className="w-[21%]" />
                <col className="w-[10%]" />
                <col className="w-[13%]" />
                <col className="w-[19%]" />
                <col className="w-[27%]" />
                <col className="w-[10%]" />
              </colgroup>
              <thead>
                <tr className="bg-[#F8F9FA] border-b border-[#E4E4E7] text-[11px] font-bold uppercase tracking-[0.06em] text-[#52525B]">
                  <th className="py-3.5 px-4">Mustahik & Kecamatan</th>
                  <th className="py-3.5 px-4">Ashnaf</th>
                  <th className="py-3.5 px-4">Nominal</th>
                  <th className="py-3.5 px-4">Amil Penyalur</th>
                  <th className="py-3.5 px-4">Catatan & Waktu</th>
                  <th className="py-3.5 pr-5 pl-4 text-right">Koreksi</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#E4E4E7] tabular-nums">
                {filteredDistributions.map((d) => {
                  const canRevert =
                    currentUser.role === 'admin' || d.amilId === currentUser.id;
                  return (
                    <tr key={d.id} className="hover:bg-[#FAFAFA]">
                      <td className="py-3.5 px-4 align-middle">
                        <div className="font-semibold text-[#18181B] truncate">
                          {d.mustahikName}
                        </div>
                        <div className="text-[12px] text-[#52525B] truncate mt-0.5">
                          {d.mustahikCode} · Kec. {d.districtName}
                        </div>
                      </td>
                      <td className="py-3.5 px-4 align-middle">
                        <span className="inline-flex px-2.5 py-1 rounded-[6px] bg-[#FFEDD5] text-[#C2410C] text-[12px] font-bold whitespace-nowrap">
                          {d.ashnaf}
                        </span>
                      </td>
                      <td className="py-3.5 px-4 align-middle font-bold text-[#EA580C] whitespace-nowrap">
                        {formatRupiah(d.amount)}
                      </td>
                      <td className="py-3.5 px-4 align-middle">
                        <div className="font-semibold text-[#18181B] text-[13px] truncate">
                          {d.amilName || 'Petugas Lazismu Pemalang'}
                        </div>
                        <div className="text-[12px] text-[#71717A] truncate mt-0.5">
                          {d.amilEmail || 'Akun Terverifikasi'}
                        </div>
                      </td>
                      <td className="py-3.5 px-4 align-middle text-[13px] text-[#52525B]">
                        <div className="line-clamp-2">{d.fieldNote}</div>
                        <div className="text-[12px] text-[#71717A] mt-0.5">{d.distributedAt}</div>
                      </td>
                      <td className="py-3.5 pr-5 pl-4 text-right align-middle">
                        {canRevert ? (
                          <button
                            type="button"
                            onClick={() => handleRevert(d)}
                            className="h-[32px] px-3 rounded-[8px] border border-[#FECACA] bg-[#FEF2F2] text-[12px] font-semibold text-[#B91C1C] hover:bg-[#FEE2E2] whitespace-nowrap"
                          >
                            Batalkan
                          </button>
                        ) : (
                          <span
                            title="Hanya Admin Utama atau amil bersangkutan yang dapat mengoreksi"
                            className="text-[12px] font-medium text-[#A1A1AA] whitespace-nowrap"
                          >
                            Terkunci
                          </span>
                        )}
                      </td>
                    </tr>
                  );
                })}
                {filteredDistributions.length === 0 && (
                  <tr>
                    <td colSpan={6} className="py-8 px-4 text-center text-[14px] text-[#71717A]">
                      Belum ada riwayat penyaluran untuk filter yang dipilih.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  );
};
