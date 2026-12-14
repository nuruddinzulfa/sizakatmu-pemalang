import React, { useMemo, useState } from 'react';
import { type MustahikCandidate, SAW_CRITERIA } from '../data/pemalangData';
import { calculateSawRanking, getDefaultWeights, type SawWeights } from '../utils/sawEngine';
import { formatRupiah } from '../utils/zakatCalculator';
import { ArrowRightIcon } from './Icons';

interface Props {
  candidates: MustahikCandidate[];
  onSelectForDistribution: (mustahikId: string) => void;
}

export const SawPrioritySection: React.FC<Props> = ({
  candidates,
  onSelectForDistribution,
}) => {
  const [weights, setWeights] = useState<SawWeights>(getDefaultWeights);
  const [activeTab, setActiveTab] = useState<'ranking' | 'matrixX' | 'matrixR'>('ranking');

  const rankingRows = useMemo(
    () => calculateSawRanking(candidates, weights),
    [candidates, weights]
  );

  const totalWeight = Object.values(weights).reduce((sum, v) => sum + v, 0);

  const applyPreset = (preset: 'default' | 'lansia' | 'keluarga') => {
    if (preset === 'default') setWeights(getDefaultWeights());
    if (preset === 'lansia') setWeights({ C1: 25, C2: 15, C3: 15, C4: 35, C5: 10 });
    if (preset === 'keluarga') setWeights({ C1: 30, C2: 35, C3: 15, C4: 10, C5: 10 });
  };

  return (
    <section className="paper-section" id="prioritas-saw">
      <div className="wrap">
        <div className="section-head">
          <div className="section-head__label">
            <span className="star-mark" aria-hidden="true" />
            <span className="label-md">
              <span className="section-label__num">02</span> Prioritas SAW
            </span>
          </div>
          <div className="section-head__title">
            <h2 className="headline-xl">Peringkat kelayakan mustahik dengan metode SAW.</h2>
          </div>
          <div className="section-head__side">
            <p className="body-md">
              Lima kriteria survei amil dinormalisasi menjadi skor preferensi untuk memastikan penyaluran tepat sasaran.
            </p>
            <a href="#penyaluran" className="link-arrow">
              <span>Salurkan ke peringkat teratas</span>
              <ArrowRightIcon />
            </a>
          </div>
        </div>

        <div className="split-grid--even">
          {/* Left 5 cols: Weight Configurator + Visual Pipeline */}
          <div className="card-panel">
            <span className="label-md" style={{ color: 'var(--accent-text)' }}>
              Bobot Kriteria SAW
            </span>
            <h3 className="headline-sm" style={{ marginTop: 4, marginBottom: 12 }}>
              Total Bobot: <span className="tabular">{totalWeight}%</span>
            </h3>

            <div className="tab-strip" style={{ marginBottom: 14 }}>
              <button type="button" className="tab-pill" onClick={() => applyPreset('default')}>
                Standar
              </button>
              <button type="button" className="tab-pill" onClick={() => applyPreset('lansia')}>
                Fokus Rentan
              </button>
              <button type="button" className="tab-pill" onClick={() => applyPreset('keluarga')}>
                Tanggungan
              </button>
            </div>

            {SAW_CRITERIA.map((c) => (
              <div key={c.code} style={{ marginBottom: 10 }}>
                <label
                  htmlFor={`saw-weight-${c.code}`}
                  style={{ display: 'flex', justifyContent: 'space-between', fontSize: 13, fontWeight: 600 }}
                >
                  <span>
                    {c.code} · {c.name} ({c.type === 'cost' ? 'Cost' : 'Benefit'})
                  </span>
                  <span className="tabular" style={{ color: 'var(--accent-text)' }}>
                    {weights[c.code]}%
                  </span>
                </label>
                <input
                  id={`saw-weight-${c.code}`}
                  type="range"
                  min={5}
                  max={50}
                  step={5}
                  value={weights[c.code]}
                  onChange={(e) =>
                    setWeights((prev) => ({
                      ...prev,
                      [c.code]: Number(e.target.value),
                    }))
                  }
                  style={{ width: '100%', accentColor: 'var(--accent)', marginTop: 2 }}
                />
              </div>
            ))}

            {/* Visual SAW Pipeline Diagram */}
            <div data-visual="saw-pipeline" style={{ marginTop: 14, paddingTop: 12, borderTop: '1px solid var(--hairline)' }}>
              <svg
                viewBox="0 0 540 160"
                width="100%"
                height="160"
                role="img"
                aria-label="Diagram alur metode SAW dari matriks keputusan X, normalisasi R, hingga peringkat V"
              >
                <rect x="8" y="20" width="150" height="120" rx="14" fill="#FFFFFF" stroke="#18181B" strokeOpacity="0.16" />
                <text x="83" y="54" textAnchor="middle" fontSize="13" fontWeight="700" fill="#18181B">1. Matriks X</text>
                <text x="83" y="78" textAnchor="middle" fontSize="11" fill="#52525B">Skor Survei C1–C5</text>
                <text x="83" y="100" textAnchor="middle" fontSize="11" fill="#C2410C">Cost &amp; Benefit</text>
                <path d="M162 80h24" stroke="#F96302" strokeWidth="2.5" />
                <rect x="190" y="20" width="160" height="120" rx="14" fill="#FFFFFF" stroke="#18181B" strokeOpacity="0.16" />
                <text x="270" y="54" textAnchor="middle" fontSize="13" fontWeight="700" fill="#18181B">2. Normalisasi R</text>
                <text x="270" y="78" textAnchor="middle" fontSize="11" fill="#52525B">min/X &amp; X/max</text>
                <text x="270" y="100" textAnchor="middle" fontSize="11" fill="#C2410C">Skala 0.00 – 1.00</text>
                <path d="M354 80h24" stroke="#F96302" strokeWidth="2.5" />
                <rect x="382" y="20" width="150" height="120" rx="14" fill="#18181B" />
                <text x="457" y="54" textAnchor="middle" fontSize="13" fontWeight="700" fill="#FFFFFF">3. Ranking V</text>
                <text x="457" y="78" textAnchor="middle" fontSize="11" fill="#C6BDB5">V = Σ (Bobot · R)</text>
                <text x="457" y="100" textAnchor="middle" fontSize="11" fill="#FF8A3D">Prioritas #1 – #6</text>
              </svg>
            </div>
          </div>

          {/* Right 7 cols: Interactive SAW Calculation Table */}
          <div className="card-panel card-panel--white">
            <div
              style={{
                display: 'flex',
                flexWrap: 'wrap',
                justifyContent: 'space-between',
                alignItems: 'center',
                gap: 10,
                marginBottom: 14,
              }}
            >
              <div className="tab-strip" style={{ marginBottom: 0 }} role="tablist" aria-label="Tampilan matriks SAW">
                <button
                  type="button"
                  role="tab"
                  aria-selected={activeTab === 'ranking'}
                  className={`tab-pill ${activeTab === 'ranking' ? 'tab-pill--active' : ''}`}
                  onClick={() => setActiveTab('ranking')}
                >
                  Peringkat Akhir (V)
                </button>
                <button
                  type="button"
                  role="tab"
                  aria-selected={activeTab === 'matrixX'}
                  className={`tab-pill ${activeTab === 'matrixX' ? 'tab-pill--active' : ''}`}
                  onClick={() => setActiveTab('matrixX')}
                >
                  Matriks (X)
                </button>
                <button
                  type="button"
                  role="tab"
                  aria-selected={activeTab === 'matrixR'}
                  className={`tab-pill ${activeTab === 'matrixR' ? 'tab-pill--active' : ''}`}
                  onClick={() => setActiveTab('matrixR')}
                >
                  Normalisasi (R)
                </button>
              </div>
              <span className="body-sm">{candidates.length} calon mustahik</span>
            </div>

            <div className="saw-table-wrap">
              {activeTab === 'ranking' && (
                <table className="saw-table">
                  <thead>
                    <tr>
                      <th>Rank</th>
                      <th>Calon Mustahik</th>
                      <th>Ashnaf</th>
                      <th>Kecamatan</th>
                      <th>Skor SAW</th>
                      <th>Alokasi</th>
                      <th>Aksi</th>
                    </tr>
                  </thead>
                  <tbody>
                    {rankingRows.map((row) => (
                      <tr key={row.candidate.id}>
                        <td>
                          <strong style={{ color: row.rank === 1 ? 'var(--accent-text)' : 'var(--ink)' }}>
                            #{row.rank}
                          </strong>
                        </td>
                        <td>
                          <div style={{ fontWeight: 600, color: 'var(--ink)' }}>{row.candidate.name}</div>
                          <div style={{ fontSize: 12, color: 'var(--ink-muted)' }}>{row.candidate.village}</div>
                        </td>
                        <td>
                          <span className="badge-ashnaf">{row.candidate.ashnaf}</span>
                        </td>
                        <td>{row.candidate.districtName}</td>
                        <td>
                          <strong style={{ color: 'var(--accent-text)' }}>
                            {row.preferenceScore.toFixed(4)}
                          </strong>
                        </td>
                        <td>{formatRupiah(row.candidate.allocatedAmount)}</td>
                        <td>
                          {row.candidate.status === 'Tersalurkan' ? (
                            <span className="badge-status badge-status--done">Tersalurkan</span>
                          ) : (
                            <button
                              type="button"
                              className="tab-pill"
                              style={{ height: 30, padding: '0 10px', fontSize: 12 }}
                              onClick={() => onSelectForDistribution(row.candidate.id)}
                            >
                              Salurkan
                            </button>
                          )}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              )}

              {activeTab === 'matrixX' && (
                <table className="saw-table">
                  <thead>
                    <tr>
                      <th>Mustahik</th>
                      <th>C1 (Cost)</th>
                      <th>C2 (Benefit)</th>
                      <th>C3 (Cost)</th>
                      <th>C4 (Benefit)</th>
                      <th>C5 (Benefit)</th>
                    </tr>
                  </thead>
                  <tbody>
                    {rankingRows.map((row) => (
                      <tr key={row.candidate.id}>
                        <td style={{ fontWeight: 600 }}>{row.candidate.name}</td>
                        <td>{row.raw.C1}</td>
                        <td>{row.raw.C2}</td>
                        <td>{row.raw.C3}</td>
                        <td>{row.raw.C4}</td>
                        <td>{row.raw.C5}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              )}

              {activeTab === 'matrixR' && (
                <table className="saw-table">
                  <thead>
                    <tr>
                      <th>Mustahik</th>
                      <th>R1</th>
                      <th>R2</th>
                      <th>R3</th>
                      <th>R4</th>
                      <th>R5</th>
                      <th>Skor V</th>
                    </tr>
                  </thead>
                  <tbody>
                    {rankingRows.map((row) => (
                      <tr key={row.candidate.id}>
                        <td style={{ fontWeight: 600 }}>{row.candidate.name}</td>
                        <td>{row.normalized.C1.toFixed(3)}</td>
                        <td>{row.normalized.C2.toFixed(3)}</td>
                        <td>{row.normalized.C3.toFixed(3)}</td>
                        <td>{row.normalized.C4.toFixed(3)}</td>
                        <td>{row.normalized.C5.toFixed(3)}</td>
                        <td>
                          <strong style={{ color: 'var(--accent-text)' }}>
                            {row.preferenceScore.toFixed(4)}
                          </strong>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              )}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};
