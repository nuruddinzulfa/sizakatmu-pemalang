import React, { useMemo, useState } from 'react';
import type { AshnafCategory, DistrictData, SubWilayah } from '../data/pemalangData';
import { formatRupiah } from '../utils/zakatCalculator';
import { ArrowRightIcon } from './Icons';

interface Props {
  districts: DistrictData[];
  totalCollected: number;
  totalDistributed: number;
}

type FilterZone = 'Semua' | SubWilayah;

const ZONE_TABS: { id: FilterZone; label: string; count: number }[] = [
  { id: 'Semua', label: 'Semua Wilayah', count: 14 },
  { id: 'Sub Timur', label: 'Sub Timur', count: 4 },
  { id: 'Sub Tengah', label: 'Sub Tengah', count: 3 },
  { id: 'Sub Selatan', label: 'Sub Selatan', count: 7 },
];

export const PemalangBoardSection: React.FC<Props> = ({
  districts,
  totalCollected,
  totalDistributed,
}) => {
  const [zone, setZone] = useState<FilterZone>('Semua');
  const [selectedDistrictId, setSelectedDistrictId] = useState<string>('pemalang');

  const filteredDistricts = useMemo(() => {
    if (zone === 'Semua') return districts;
    return districts.filter((d) => d.subWilayah === zone);
  }, [districts, zone]);

  const activeDistrict = useMemo(() => {
    return (
      filteredDistricts.find((d) => d.id === selectedDistrictId) ||
      filteredDistricts[0] ||
      districts[0]
    );
  }, [filteredDistricts, selectedDistrictId, districts]);

  const maxAmount = useMemo(
    () => Math.max(...districts.map((d) => d.distributedAmount), 1),
    [districts]
  );

  const totalMustahikAll = useMemo(
    () => districts.reduce((sum, d) => sum + d.mustahikCount, 0),
    [districts]
  );

  const acrPercent = Math.min(
    100,
    Math.round((totalDistributed / Math.max(totalCollected, 1)) * 100)
  );

  const acrLabel =
    acrPercent >= 90 ? 'Highly Effective' : acrPercent >= 70 ? 'Effective' : 'Fair';

  return (
    <section className="paper-section" id="pemalang">
      <div className="wrap">
        <div className="section-head">
          <div className="section-head__label">
            <span className="star-mark" aria-hidden="true" />
            <span className="label-md">
              <span className="section-label__num">04</span> Pemalang
            </span>
          </div>
          <div className="section-head__title">
            <h2 className="headline-xl">Sebaran penyaluran di 14 kecamatan Pemalang.</h2>
          </div>
          <div className="section-head__side">
            <p className="body-md">
              Wilayah dibagi menjadi Sub Timur, Sub Tengah, dan Sub Selatan bersama indikator rasio penyaluran ACR.
            </p>
            <a href="#penghimpunan" className="link-arrow">
              <span>Tunaikan Zakat</span>
              <ArrowRightIcon />
            </a>
          </div>
        </div>

        {/* ACR & Real-time Transparency Row */}
        <div className="cols-4" style={{ marginBottom: 24 }}>
          <div className="cols-4__cell">
            <span className="label-sm" style={{ color: 'var(--ink-muted)' }}>
              Total Terhimpun
            </span>
            <div className="figure-md" style={{ marginTop: 6 }}>
              {formatRupiah(totalCollected)}
            </div>
          </div>
          <div className="cols-4__cell">
            <span className="label-sm" style={{ color: 'var(--ink-muted)' }}>
              Total Tersalurkan
            </span>
            <div className="figure-md" style={{ marginTop: 6, color: 'var(--accent-text)' }}>
              {formatRupiah(totalDistributed)}
            </div>
          </div>
          <div className="cols-4__cell">
            <span className="label-sm" style={{ color: 'var(--ink-muted)' }}>
              Rasio ACR ({acrLabel})
            </span>
            <div className="figure-md" style={{ marginTop: 6 }}>
              {acrPercent}%
            </div>
          </div>
          <div className="cols-4__cell">
            <span className="label-sm" style={{ color: 'var(--ink-muted)' }}>
              Mustahik Terbantu
            </span>
            <div className="figure-md" style={{ marginTop: 6 }}>
              {totalMustahikAll} Jiwa
            </div>
          </div>
        </div>

        {/* Sub-Wilayah Filter Tabs */}
        <div className="tab-strip" style={{ paddingInline: 'var(--cell)' }} role="tablist" aria-label="Filter sub-wilayah Kabupaten Pemalang">
          {ZONE_TABS.map((t) => (
            <button
              key={t.id}
              type="button"
              role="tab"
              aria-selected={zone === t.id}
              className={`tab-pill ${zone === t.id ? 'tab-pill--active' : ''}`}
              onClick={() => {
                setZone(t.id);
                const first =
                  t.id === 'Semua'
                    ? districts[0]
                    : districts.find((d) => d.subWilayah === t.id);
                if (first) setSelectedDistrictId(first.id);
              }}
            >
              {t.label} ({t.count})
            </button>
          ))}
        </div>

        {/* Wayfarer District Distribution Board */}
        <div
          className="data-board--14"
          role="tablist"
          aria-label="Papan sebaran 14 kecamatan Pemalang"
        >
          {filteredDistricts.map((dist) => {
            const pct = Math.max(18, Math.round((dist.distributedAmount / maxAmount) * 100));
            const isSelected = activeDistrict.id === dist.id;
            return (
              <button
                key={dist.id}
                type="button"
                role="tab"
                aria-selected={isSelected}
                className="board-col"
                onClick={() => setSelectedDistrictId(dist.id)}
              >
                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', width: '100%' }}>
                  <span className="label-sm tabular">{dist.mustahikCount} mhs</span>
                  {dist.mustahikCount >= 44 && (
                    <span className="star-mark star-mark--sm" aria-hidden="true" />
                  )}
                </div>

                <div className="board-col__track" aria-hidden="true">
                  <div className="board-col__fill" style={{ height: `${pct}%` }} />
                </div>

                <div>
                  <div className="font-display" style={{ fontSize: 17, lineHeight: 1.1 }}>
                    {dist.name}
                  </div>
                  <div style={{ fontSize: 12, marginTop: 2, opacity: isSelected ? 0.85 : 0.72 }}>
                    {dist.subWilayah}
                  </div>
                </div>
              </button>
            );
          })}
        </div>

        {/* Selected District Detail + Field Photo Visual */}
        <div className="card-panel card-panel--white" style={{ marginTop: 14 }}>
          <div className="split-grid--even" style={{ alignItems: 'center' }}>
            <div style={{ borderRadius: 6, overflow: 'hidden', aspectRatio: '16 / 9' }}>
              <img
                src="/assets/images/lazismu-qurban.jpg"
                alt="Kegiatan penyaluran bantuan Lazismu bersama warga masyarakat"
                style={{ width: '100%', height: '100%', objectFit: 'cover' }}
                loading="lazy"
              />
            </div>

            <div>
              <span className="label-md" style={{ color: 'var(--accent-text)' }}>
                {activeDistrict.subWilayah} · Kabupaten Pemalang
              </span>
              <h3 className="headline-sm" style={{ marginTop: 4, marginBottom: 8 }}>
                Kecamatan {activeDistrict.name} — {formatRupiah(activeDistrict.distributedAmount)}
              </h3>
              <p className="body-md" style={{ marginBottom: 12 }}>
                Program aktif: <strong style={{ color: 'var(--ink)' }}>{activeDistrict.latestProgram}</strong> ({activeDistrict.mustahikCount} penerima manfaat).
              </p>
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6 }}>
                {(Object.entries(activeDistrict.ashnafBreakdown) as [AshnafCategory, number][]).map(
                  ([ashnaf, count]) => (
                    <span key={ashnaf} className="badge-ashnaf">
                      {ashnaf}: {count}
                    </span>
                  )
                )}
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};
