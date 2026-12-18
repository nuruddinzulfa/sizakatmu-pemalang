import React, { useMemo, useState } from 'react';
import type { ApiMustahikRow } from '../../lib/api';
import { formatRupiah } from '../../lib/formatters';

export type EvaluatedMustahikRow = ApiMustahikRow & {
  r: { r1: number; r2: number; r3: number; r4: number; r5: number };
  preferenceV: number;
};

export interface SawWeights {
  c1: number;
  c2: number;
  c3: number;
  c4: number;
  c5: number;
}

interface AdminSpkSawTabProps {
  weights: SawWeights;
  normWeights: SawWeights;
  ranked: EvaluatedMustahikRow[];
  isSavingWeights: boolean;
  onChangeWeights: React.Dispatch<React.SetStateAction<SawWeights>>;
  onApplyPreset: (preset: 'standard' | 'vulnerable' | 'economy') => void;
  onSaveWeights: () => void;
  onJumpToDisburse: (mustahikCode: string) => void;
}

const CRITERIA_META = [
  { key: 'c1' as const, code: 'C1', name: 'Penghasilan', type: 'Cost' },
  { key: 'c2' as const, code: 'C2', name: 'Tanggungan', type: 'Benefit' },
  { key: 'c3' as const, code: 'C3', name: 'Kondisi Rumah', type: 'Cost' },
  { key: 'c4' as const, code: 'C4', name: 'Rentan', type: 'Benefit' },
  { key: 'c5' as const, code: 'C5', name: 'Urgensi', type: 'Benefit' },
];

export const AdminSpkSawTab: React.FC<AdminSpkSawTabProps> = ({
  weights,
  normWeights,
  ranked,
  isSavingWeights,
  onChangeWeights,
  onApplyPreset,
  onSaveWeights,
  onJumpToDisburse,
}) => {
  const [sawViewTab, setSawViewTab] = useState<'ranking' | 'matrix_x' | 'matrix_r'>('ranking');
  const [inspectedId, setInspectedId] = useState<string>(ranked[0]?.id || '');

  const inspectedMustahik = useMemo(
    () => ranked.find((m) => m.id === inspectedId) || ranked[0],
    [ranked, inspectedId]
  );

  return (
    <div className="space-y-6">
      <div className="rounded-[14px] bg-white border border-[#E4E4E7] p-6">
        <div className="flex flex-wrap items-center justify-between gap-4 pb-5 border-b border-[#E4E4E7]">
          <div>
            <div className="text-[12px] font-bold uppercase tracking-[0.08em] text-[#EA580C]">
              Decision Support System · Simple Additive Weighting (SAW)
            </div>
            <h2 className="font-bebas text-[30px] text-[#18181B] leading-none mt-1">
              Pengaturan Bobot Kriteria & Pemeringkatan Mustahik
            </h2>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {[
              { id: 'standard' as const, label: 'Standar Lazismu' },
              { id: 'vulnerable' as const, label: 'Prioritas Rentan' },
              { id: 'economy' as const, label: 'Kerentanan Ekonomi' },
            ].map((p) => (
              <button
                key={p.id}
                type="button"
                onClick={() => onApplyPreset(p.id)}
                className="h-[34px] px-3.5 rounded-[8px] bg-[#F4F4F5] text-[13px] font-semibold text-[#18181B] hover:bg-[#E4E4E7] focus-ring"
              >
                {p.label}
              </button>
            ))}
            <button
              type="button"
              disabled={isSavingWeights}
              onClick={onSaveWeights}
              className="h-[36px] px-4 rounded-full bg-[#EA580C] text-white text-[13px] font-semibold hover:bg-[#C2410C] disabled:opacity-60 focus-ring"
            >
              {isSavingWeights ? 'Menyimpan...' : 'Simpan Bobot Permanen'}
            </button>
          </div>
        </div>

        <div className="mt-5 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-5">
          {CRITERIA_META.map((crit) => {
            const effectivePct = Math.round(normWeights[crit.key] * 100);
            return (
              <div key={crit.key}>
                <label
                  htmlFor={`admin-slider-${crit.key}`}
                  className="flex items-center justify-between text-[13px] font-semibold text-[#18181B] mb-2"
                >
                  <span>
                    {crit.code} {crit.name} ({crit.type})
                  </span>
                  <span className="text-[#EA580C] tabular-nums">{effectivePct}%</span>
                </label>
                <input
                  id={`admin-slider-${crit.key}`}
                  type="range"
                  min={5}
                  max={60}
                  step={5}
                  value={weights[crit.key]}
                  onChange={(e) =>
                    onChangeWeights((prev) => ({
                      ...prev,
                      [crit.key]: Number(e.target.value),
                    }))
                  }
                  className="w-full lazismu-slider"
                />
              </div>
            );
          })}
        </div>
      </div>

      <div className="rounded-[14px] bg-white border border-[#E4E4E7] p-6">
        <div className="flex flex-wrap items-center justify-between gap-4 pb-4 border-b border-[#E4E4E7]">
          <div role="tablist" className="flex flex-wrap gap-2">
            {[
              { id: 'ranking' as const, label: '01 · Peringkat Preferensi (V)' },
              { id: 'matrix_x' as const, label: '02 · Matriks Keputusan (X)' },
              { id: 'matrix_r' as const, label: '03 · Matriks Normalisasi (R)' },
            ].map((t) => (
              <button
                key={t.id}
                type="button"
                role="tab"
                aria-selected={sawViewTab === t.id}
                onClick={() => setSawViewTab(t.id)}
                className={`h-[36px] px-4 rounded-full text-[13px] font-semibold transition-colors focus-ring ${
                  sawViewTab === t.id
                    ? 'bg-[#18120E] text-white'
                    : 'bg-[#F4F4F5] text-[#18181B] hover:bg-[#E4E4E7]'
                }`}
              >
                {t.label}
              </button>
            ))}
          </div>
          <span className="text-[13px] text-[#52525B]">
            Klik baris mustahik untuk membedah rincian perhitungan skor V
          </span>
        </div>

        {sawViewTab === 'ranking' && (
          <div className="mt-4 overflow-hidden rounded-[10px] border border-[#E4E4E7]">
            <div className="overflow-x-auto">
              <table className="w-full min-w-[720px] border-collapse text-left text-[14px]">
                <thead>
                  <tr className="border-b border-[#E4E4E7] bg-[#F8F9FA] text-[12px] font-bold uppercase text-[#52525B]">
                    <th className="py-3 px-4 text-center">Rank</th>
                    <th className="py-3 px-4">Mustahik & Kecamatan</th>
                    <th className="py-3 px-4">Ashnaf</th>
                    <th className="py-3 px-4 text-right">Rekomendasi</th>
                    <th className="py-3 px-4 text-right">Skor Preferensi (V)</th>
                    <th className="py-3 px-4 text-center">Status</th>
                    <th className="py-3 px-4 text-right">Aksi</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#E4E4E7] tabular-nums">
                  {ranked.map((item, idx) => {
                    const barWidthPct = Math.min(100, Math.round(item.preferenceV * 100));
                    const isSelected = inspectedMustahik?.id === item.id;
                    return (
                      <tr
                        key={item.id}
                        onClick={() => setInspectedId(item.id)}
                        className={`cursor-pointer hover:bg-[#FFF7ED] ${
                          isSelected ? 'bg-[#FFF7ED]' : ''
                        }`}
                      >
                        <td className="py-3.5 px-4 text-center">
                          <span
                            className={`inline-flex w-8 h-8 rounded-[8px] items-center justify-center font-bebas text-[18px] ${
                              idx === 0
                                ? 'bg-[#EA580C] text-white'
                                : 'bg-[#F4F4F5] text-[#18181B]'
                            }`}
                          >
                            {String(idx + 1).padStart(2, '0')}
                          </span>
                        </td>
                        <td className="py-3.5 px-4">
                          <div className="font-semibold text-[#18181B]">{item.name}</div>
                          <div className="text-[12px] text-[#52525B]">
                            {item.id} · Kec. {item.districtName} · {formatRupiah(item.c1_income)}/bln
                          </div>
                        </td>
                        <td className="py-3.5 px-4">
                          <span className="px-2.5 py-0.5 rounded-[6px] text-[12px] font-semibold bg-[#F4F4F5]">
                            {item.ashnaf}
                          </span>
                        </td>
                        <td className="py-3.5 px-4 text-right font-semibold">
                          {formatRupiah(item.recommendedGrant)}
                        </td>
                        <td className="py-3.5 px-4 text-right">
                          <div className="font-bebas text-[20px] leading-none">
                            {item.preferenceV.toFixed(4)}
                          </div>
                          <div className="mt-1.5 h-[4px] w-full rounded-[2px] bg-[#E4E4E7] overflow-hidden">
                            <div className="h-full bg-[#EA580C]" style={{ width: `${barWidthPct}%` }} />
                          </div>
                        </td>
                        <td className="py-3.5 px-4 text-center">
                          <span
                            className={`px-2.5 py-0.5 rounded-[6px] text-[12px] font-semibold ${
                              item.status === 'Tersalurkan'
                                ? 'bg-[#FFEDD5] text-[#C2410C]'
                                : 'bg-[#F4F4F5] text-[#3F3F46]'
                            }`}
                          >
                            {item.status}
                          </span>
                        </td>
                        <td className="py-3.5 px-4 text-right">
                          {item.status === 'Siap Salur' && (
                            <button
                              type="button"
                              onClick={(e) => {
                                e.stopPropagation();
                                onJumpToDisburse(item.id);
                              }}
                              className="h-[30px] px-3 rounded-full bg-[#18120E] text-white text-[12px] font-semibold hover:bg-[#EA580C]"
                            >
                              Salurkan
                            </button>
                          )}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>

            {inspectedMustahik && (
              <div className="border-t border-[#E4E4E7] bg-[#F8F9FA] p-4 flex flex-col md:flex-row items-start md:items-center justify-between gap-3 text-[13px]">
                <div>
                  <span className="font-bold uppercase text-[#EA580C] mr-2">
                    Audit Skor SAW ({inspectedMustahik.name}):
                  </span>
                  <span className="font-mono text-[#18181B]">
                    V = ({normWeights.c1.toFixed(2)}×{inspectedMustahik.r.r1.toFixed(2)}) + (
                    {normWeights.c2.toFixed(2)}×{inspectedMustahik.r.r2.toFixed(2)}) + (
                    {normWeights.c3.toFixed(2)}×{inspectedMustahik.r.r3.toFixed(2)}) + (
                    {normWeights.c4.toFixed(2)}×{inspectedMustahik.r.r4.toFixed(2)}) + (
                    {normWeights.c5.toFixed(2)}×{inspectedMustahik.r.r5.toFixed(2)}) ={' '}
                    <strong>{inspectedMustahik.preferenceV.toFixed(4)}</strong>
                  </span>
                </div>
              </div>
            )}
          </div>
        )}

        {sawViewTab === 'matrix_x' && (
          <div className="mt-4 overflow-x-auto rounded-[10px] border border-[#E4E4E7]">
            <table className="w-full min-w-[680px] border-collapse text-left text-[14px]">
              <thead>
                <tr className="border-b border-[#E4E4E7] bg-[#F8F9FA] text-[12px] font-bold uppercase text-[#52525B]">
                  <th className="py-3 px-4">Mustahik</th>
                  <th className="py-3 px-4 text-right">C1 Penghasilan (Cost)</th>
                  <th className="py-3 px-4 text-center">C2 Tanggungan (Benefit)</th>
                  <th className="py-3 px-4 text-center">C3 Rumah (Cost)</th>
                  <th className="py-3 px-4 text-center">C4 Rentan (Benefit)</th>
                  <th className="py-3 px-4 text-center">C5 Urgensi (Benefit)</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#E4E4E7] tabular-nums">
                {ranked.map((m) => (
                  <tr key={m.id}>
                    <td className="py-3 px-4 font-semibold">
                      {m.name} <span className="text-[12px] text-[#71717A]">({m.districtName})</span>
                    </td>
                    <td className="py-3 px-4 text-right">{formatRupiah(m.c1_income)}</td>
                    <td className="py-3 px-4 text-center">{m.c2_dependents} jiwa</td>
                    <td className="py-3 px-4 text-center">{m.c3_house} / 5</td>
                    <td className="py-3 px-4 text-center">{m.c4_vulnerable} / 5</td>
                    <td className="py-3 px-4 text-center">{m.c5_urgency} / 5</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        {sawViewTab === 'matrix_r' && (
          <div className="mt-4 overflow-x-auto rounded-[10px] border border-[#E4E4E7]">
            <table className="w-full min-w-[680px] border-collapse text-left text-[14px]">
              <thead>
                <tr className="border-b border-[#E4E4E7] bg-[#F8F9FA] text-[12px] font-bold uppercase text-[#52525B]">
                  <th className="py-3 px-4">Mustahik</th>
                  <th className="py-3 px-4 text-center">R1 (Min/X)</th>
                  <th className="py-3 px-4 text-center">R2 (X/Max)</th>
                  <th className="py-3 px-4 text-center">R3 (Min/X)</th>
                  <th className="py-3 px-4 text-center">R4 (X/Max)</th>
                  <th className="py-3 px-4 text-center">R5 (X/Max)</th>
                  <th className="py-3 px-4 text-right">Preferensi (V)</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#E4E4E7] tabular-nums">
                {ranked.map((m) => (
                  <tr key={m.id}>
                    <td className="py-3 px-4 font-semibold">{m.name}</td>
                    <td className="py-3 px-4 text-center">{m.r.r1.toFixed(4)}</td>
                    <td className="py-3 px-4 text-center">{m.r.r2.toFixed(4)}</td>
                    <td className="py-3 px-4 text-center">{m.r.r3.toFixed(4)}</td>
                    <td className="py-3 px-4 text-center">{m.r.r4.toFixed(4)}</td>
                    <td className="py-3 px-4 text-center">{m.r.r5.toFixed(4)}</td>
                    <td className="py-3 px-4 text-right font-bold text-[#EA580C]">
                      {m.preferenceV.toFixed(4)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
};
