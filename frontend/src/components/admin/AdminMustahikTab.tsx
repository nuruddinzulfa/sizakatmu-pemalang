import React, { useMemo, useState } from 'react';
import { type ApiDistrictItem, type ApiMustahikRow, backendApi } from '../../lib/api';
import { formatRupiah } from '../../lib/formatters';
import { evaluateRegionalBenchmark, UMK_PEMALANG_2026 } from '../../lib/spkBenchmark';
import { FormattedNumberInput } from '../ui/CommonUi';
import type { EvaluatedMustahikRow } from './AdminSpkSawTab';

const ASHNAF_OPTIONS = [
  'Fakir',
  'Miskin',
  'Amil',
  'Muallaf',
  'Riqab',
  'Gharimin',
  'Fisabilillah',
  'Ibnu Sabil',
] as const;

interface AdminMustahikTabProps {
  districts: ApiDistrictItem[];
  ranked: EvaluatedMustahikRow[];
  onMustahikUpdated: (rows: ApiMustahikRow[]) => void;
  onRefreshAll: () => Promise<void>;
  onToast: (msg: string) => void;
}

export const AdminMustahikTab: React.FC<AdminMustahikTabProps> = ({
  districts,
  ranked,
  onMustahikUpdated,
  onRefreshAll,
  onToast,
}) => {
  const [editingCode, setEditingCode] = useState<string | null>(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [mFullName, setMFullName] = useState('');
  const [mDistrictSlug, setMDistrictSlug] = useState(districts[0]?.id || 'belik');
  const [mAshnaf, setMAshnaf] = useState<string>('Fakir');
  const [mGrant, setMGrant] = useState(1250000);
  const [mC1, setMC1] = useState(500000);
  const [mC2, setMC2] = useState(4);
  const [mC3, setMC3] = useState(2);
  const [mC4, setMC4] = useState(4);
  const [mC5, setMC5] = useState(5);
  const [isSaving, setIsSaving] = useState(false);

  const filteredMustahik = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return ranked;
    return ranked.filter(
      (m) =>
        m.name.toLowerCase().includes(q) ||
        m.districtName.toLowerCase().includes(q) ||
        m.ashnaf.toLowerCase().includes(q) ||
        m.id.toLowerCase().includes(q)
    );
  }, [ranked, searchQuery]);

  const resetForm = () => {
    setEditingCode(null);
    setMFullName('');
    setMDistrictSlug(districts[0]?.id || 'belik');
    setMAshnaf('Fakir');
    setMGrant(1250000);
    setMC1(500000);
    setMC2(4);
    setMC3(2);
    setMC4(4);
    setMC5(5);
  };

  const handleStartEdit = (row: ApiMustahikRow) => {
    setEditingCode(row.id);
    setMFullName(row.name);
    setMDistrictSlug(row.districtId);
    setMAshnaf(row.ashnaf);
    setMGrant(row.recommendedGrant);
    setMC1(row.c1_income);
    setMC2(row.c2_dependents);
    setMC3(row.c3_house);
    setMC4(row.c4_vulnerable);
    setMC5(row.c5_urgency);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!mFullName.trim()) {
      onToast('Mohon isi nama lengkap mustahik.');
      return;
    }

    setIsSaving(true);
    const payload = {
      full_name: mFullName.trim(),
      district_slug: mDistrictSlug,
      ashnaf_category: mAshnaf,
      recommended_grant: Math.max(100000, mGrant),
      c1_income: Math.max(0, mC1),
      c2_dependents: Math.max(1, mC2),
      c3_house: Math.min(5, Math.max(1, mC3)),
      c4_vulnerable: Math.min(5, Math.max(1, mC4)),
      c5_urgency: Math.min(5, Math.max(1, mC5)),
    };

    const res = editingCode
      ? await backendApi.updateMustahik(editingCode, payload)
      : await backendApi.createMustahik(payload);

    setIsSaving(false);
    if (res?.status === 'ok') {
      if (res.data?.spk?.ranked) onMustahikUpdated(res.data.spk.ranked);
      await onRefreshAll();
      resetForm();
      onToast(res.message);
    } else {
      onToast('Gagal menyimpan data mustahik. Pastikan server Laravel aktif.');
    }
  };

  const handleDelete = async (row: ApiMustahikRow) => {
    const ok = window.confirm(
      `Hapus data mustahik "${row.name}" (${row.id})? Statistik kecamatan juga akan diperbarui.`
    );
    if (!ok) return;
    const res = await backendApi.deleteMustahik(row.id);
    if (res?.status === 'ok') {
      if (res.data?.spk?.ranked) onMustahikUpdated(res.data.spk.ranked);
      await onRefreshAll();
      onToast(res.message);
    } else {
      onToast('Gagal menghapus data mustahik.');
    }
  };

  const liveRegional = useMemo(
    () => evaluateRegionalBenchmark(mC1, mC2, mAshnaf),
    [mC1, mC2, mAshnaf]
  );

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
      <form
        onSubmit={handleSubmit}
        className="lg:col-span-5 rounded-[14px] bg-white border border-[#E4E4E7] p-6 space-y-4"
      >
        <div className="flex items-center justify-between">
          <div>
            <div className="text-[12px] font-bold uppercase tracking-[0.08em] text-[#EA580C]">
              {editingCode ? `Edit Mustahik (${editingCode})` : 'Tambah Calon Mustahik'}
            </div>
            <h2 className="font-bebas text-[28px] text-[#18181B] leading-none mt-1">
              {editingCode ? 'Perbarui Data & Survei SAW' : 'Input Survei Lapangan'}
            </h2>
          </div>
          {editingCode && (
            <button
              type="button"
              onClick={resetForm}
              className="text-[13px] font-semibold text-[#52525B] hover:text-[#18181B]"
            >
              Batal Edit
            </button>
          )}
        </div>

        <div>
          <label htmlFor="crud-name" className="block text-[13px] font-semibold text-[#3F3F46] mb-1">
            Nama Lengkap Calon Mustahik
          </label>
          <input
            id="crud-name"
            type="text"
            required
            value={mFullName}
            onChange={(e) => setMFullName(e.target.value)}
            placeholder="Contoh: Ibu Wagirah (68 th)"
            className="w-full h-[44px] px-3.5 rounded-[10px] border border-[#D4D4D8] text-[14px] focus-ring"
          />
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <div>
            <label htmlFor="crud-dist" className="block text-[13px] font-semibold text-[#3F3F46] mb-1">
              Kecamatan Pemalang
            </label>
            <select
              id="crud-dist"
              value={mDistrictSlug}
              onChange={(e) => setMDistrictSlug(e.target.value)}
              className="w-full h-[44px] px-3 rounded-[10px] border border-[#D4D4D8] bg-white text-[14px] focus-ring"
            >
              {districts.map((d) => (
                <option key={d.id} value={d.id}>
                  Kec. {d.name} (Sub {d.subRegion})
                </option>
              ))}
            </select>
          </div>

          <div>
            <label htmlFor="crud-ashnaf" className="block text-[13px] font-semibold text-[#3F3F46] mb-1">
              Kategori 8 Ashnaf
            </label>
            <select
              id="crud-ashnaf"
              value={mAshnaf}
              onChange={(e) => setMAshnaf(e.target.value)}
              className="w-full h-[44px] px-3 rounded-[10px] border border-[#D4D4D8] bg-white text-[14px] focus-ring"
            >
              {ASHNAF_OPTIONS.map((a) => (
                <option key={a} value={a}>
                  {a}
                </option>
              ))}
            </select>
          </div>
        </div>

        <div>
          <label htmlFor="crud-grant" className="block text-[13px] font-semibold text-[#3F3F46] mb-1">
            Rekomendasi Bantuan (Rp)
          </label>
          <div className="h-[44px] px-3.5 rounded-[10px] border border-[#D4D4D8] flex items-center bg-white">
            <span className="text-[13px] font-semibold text-[#71717A] mr-2">Rp</span>
            <FormattedNumberInput
              id="crud-grant"
              value={mGrant}
              onChange={setMGrant}
              className="w-full bg-transparent text-[15px] font-semibold tabular-nums focus:outline-none"
            />
          </div>
        </div>

        <div className="p-4 rounded-[10px] bg-[#F8F9FA] border border-[#E4E4E7] space-y-3">
          <div className="text-[12px] font-bold uppercase tracking-[0.06em] text-[#EA580C]">
            Nilai Survei Kriteria SPK SAW (C1–C5)
          </div>

          <div>
            <label htmlFor="crud-c1" className="block text-[12px] font-semibold text-[#3F3F46] mb-1">
              C1 Penghasilan per Bulan (Rp · Cost, boleh Rp 0)
            </label>
            <div className="h-[40px] px-3 rounded-[8px] border border-[#D4D4D8] flex items-center bg-white">
              <span className="text-[12px] font-semibold text-[#71717A] mr-2">Rp</span>
              <FormattedNumberInput
                id="crud-c1"
                value={mC1}
                onChange={setMC1}
                className="w-full bg-transparent text-[14px] font-semibold tabular-nums focus:outline-none"
              />
            </div>
            <div
              className={`mt-2 px-3 py-2 rounded-[8px] text-[12px] leading-snug ${
                liveRegional.eligibilityLevel === 'warning'
                  ? 'bg-[#FEF3C7] border border-[#F59E0B] text-[#92400E]'
                  : 'bg-white border border-[#E4E4E7] text-[#52525B]'
              }`}
            >
              <strong>
                {liveRegional.umkRatioPct}% UMK Pemalang · Skor C1 = {liveRegional.c1Tier}/5
              </strong>{' '}
              ({liveRegional.eligibilityStatus}).
              {liveRegional.eligibilityLevel === 'warning' && (
                <span>
                  {' '}
                  Melebihi UMK 2026 ({formatRupiah(UMK_PEMALANG_2026)}/bln); tetap dapat disimpan
                  dengan tanda peringatan untuk verifikasi ulang.
                </span>
              )}
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label htmlFor="crud-c2" className="block text-[12px] font-semibold text-[#3F3F46] mb-1">
                C2 Tanggungan (Jiwa)
              </label>
              <FormattedNumberInput
                id="crud-c2"
                value={mC2}
                onChange={setMC2}
                className="w-full h-[40px] px-3 rounded-[8px] border border-[#D4D4D8] bg-white text-[14px] tabular-nums focus-ring"
              />
            </div>

            <div>
              <label htmlFor="crud-c3" className="block text-[12px] font-semibold text-[#3F3F46] mb-1">
                C3 Kondisi Rumah (1–5)
              </label>
              <input
                id="crud-c3"
                type="number"
                min={1}
                max={5}
                value={mC3}
                onChange={(e) => setMC3(Math.min(5, Math.max(1, Number(e.target.value))))}
                className="w-full h-[40px] px-3 rounded-[8px] border border-[#D4D4D8] bg-white text-[14px] tabular-nums focus-ring"
              />
            </div>

            <div>
              <label htmlFor="crud-c4" className="block text-[12px] font-semibold text-[#3F3F46] mb-1">
                C4 Kelompok Rentan (1–5)
              </label>
              <input
                id="crud-c4"
                type="number"
                min={1}
                max={5}
                value={mC4}
                onChange={(e) => setMC4(Math.min(5, Math.max(1, Number(e.target.value))))}
                className="w-full h-[40px] px-3 rounded-[8px] border border-[#D4D4D8] bg-white text-[14px] tabular-nums focus-ring"
              />
            </div>

            <div>
              <label htmlFor="crud-c5" className="block text-[12px] font-semibold text-[#3F3F46] mb-1">
                C5 Urgensi Bantuan (1–5)
              </label>
              <input
                id="crud-c5"
                type="number"
                min={1}
                max={5}
                value={mC5}
                onChange={(e) => setMC5(Math.min(5, Math.max(1, Number(e.target.value))))}
                className="w-full h-[40px] px-3 rounded-[8px] border border-[#D4D4D8] bg-white text-[14px] tabular-nums focus-ring"
              />
            </div>
          </div>
        </div>

        <button
          type="submit"
          disabled={isSaving}
          className="w-full h-[46px] rounded-full bg-[#EA580C] text-white text-[14px] font-semibold hover:bg-[#C2410C] disabled:opacity-60 transition-colors focus-ring"
        >
          {isSaving
            ? 'Menyimpan...'
            : editingCode
            ? 'Simpan Perubahan Mustahik'
            : 'Tambah Mustahik & Hitung SAW'}
        </button>
      </form>

      <div className="lg:col-span-7 rounded-[14px] bg-white border border-[#E4E4E7] p-6">
        <div className="flex flex-wrap items-center justify-between gap-3 pb-4 border-b border-[#E4E4E7]">
          <h2 className="font-bebas text-[26px] text-[#18181B] leading-none">
            Daftar Mustahik Terdaftar ({filteredMustahik.length})
          </h2>
          <input
            type="search"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Cari nama, kecamatan, ashnaf..."
            className="h-[38px] px-3.5 rounded-full border border-[#D4D4D8] text-[13px] w-full sm:w-[240px] focus-ring"
          />
        </div>

        <div className="mt-4 divide-y divide-[#E4E4E7]">
          {filteredMustahik.map((row) => (
            <div
              key={row.id}
              className="py-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
            >
              <div>
                <div className="flex flex-wrap items-center gap-2">
                  <span className="font-bold text-[#18181B]">{row.name}</span>
                  <span className="px-2 py-0.5 rounded-[6px] bg-[#F4F4F5] text-[11px] font-bold text-[#52525B]">
                    {row.ashnaf}
                  </span>
                  <span
                    className={`px-2 py-0.5 rounded-[6px] text-[11px] font-bold ${
                      row.status === 'Tersalurkan'
                        ? 'bg-[#FFEDD5] text-[#C2410C]'
                        : 'bg-[#F4F4F5] text-[#3F3F46]'
                    }`}
                  >
                    {row.status}
                  </span>
                </div>
                <div className="text-[13px] text-[#52525B] mt-0.5 tabular-nums">
                  {row.id} · Kec. {row.districtName} · Bantuan {formatRupiah(row.recommendedGrant)} ·
                  Skor V: <strong className="text-[#EA580C]">{row.preferenceV.toFixed(4)}</strong>
                </div>
              </div>

              <div className="flex items-center gap-2 shrink-0">
                <button
                  type="button"
                  onClick={() => handleStartEdit(row)}
                  className="h-[32px] px-3 rounded-[8px] border border-[#D4D4D8] bg-white text-[12px] font-semibold text-[#18181B] hover:border-[#EA580C]"
                >
                  Edit
                </button>
                <button
                  type="button"
                  onClick={() => handleDelete(row)}
                  className="h-[32px] px-3 rounded-[8px] border border-[#FECACA] bg-[#FEF2F2] text-[12px] font-semibold text-[#B91C1C] hover:bg-[#FEE2E2]"
                >
                  Hapus
                </button>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};
