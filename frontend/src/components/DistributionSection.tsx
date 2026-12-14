import React, { useEffect, useState } from 'react';
import type { MustahikCandidate } from '../data/pemalangData';
import { formatRupiah } from '../utils/zakatCalculator';
import { ArrowRightIcon, CheckIcon } from './Icons';

interface Props {
  candidates: MustahikCandidate[];
  selectedMustahikId: string;
  onSelectMustahikId: (id: string) => void;
  onConfirmDistribution: (mustahikId: string, note: string) => void;
}

const FIELD_PHOTOS = [
  {
    code: 'Nº 001',
    program: 'Zakat Fitrah',
    location: 'Pemalang & Watukumpul',
    title: 'Paket Beras Fitrah.',
    image: '/assets/images/lazismu-zakat-fitrah.jpg',
    alt: 'Penyaluran zakat fitrah Lazismu kepada warga penerima manfaat',
  },
  {
    code: 'Nº 002',
    program: 'Kado Ramadhan',
    location: 'Randudongkal & Moga',
    title: 'Santunan Anak & Penghafal.',
    image: '/assets/images/lazismu-kado-ramadhan.jpg',
    alt: 'Relawan Lazismu menyerahkan santunan kado Ramadhan kepada penerima manfaat',
  },
  {
    code: 'Nº 003',
    program: 'Program Masjid',
    location: 'Taman & Petarukan',
    title: 'Penyerahan Program Umat.',
    image: '/assets/images/lazismu-penyerahan-program.jpg',
    alt: 'Penyerahan simbolis bantuan program Lazismu bersama pengurus',
  },
  {
    code: 'Nº 004',
    program: 'Qurban & Pangan',
    location: 'Comal & Ulujami',
    title: 'Distribusi Pangan Warga.',
    image: '/assets/images/lazismu-qurban.jpg',
    alt: 'Kegiatan penyaluran pangan dan qurban Lazismu bersama masyarakat',
  },
];

export const DistributionSection: React.FC<Props> = ({
  candidates,
  selectedMustahikId,
  onSelectMustahikId,
  onConfirmDistribution,
}) => {
  const readyCandidates = candidates.filter((c) => c.status === 'Siap Disalurkan');
  const [note, setNote] = useState('Diserahkan langsung di rumah mustahik oleh Amil Lapangan Pemalang.');
  const [lastConfirmed, setLastConfirmed] = useState<string | null>(null);

  useEffect(() => {
    if (!readyCandidates.some((c) => c.id === selectedMustahikId) && readyCandidates.length > 0) {
      onSelectMustahikId(readyCandidates[0].id);
    }
  }, [readyCandidates, selectedMustahikId, onSelectMustahikId]);

  const activeCandidate =
    readyCandidates.find((c) => c.id === selectedMustahikId) || readyCandidates[0] || null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!activeCandidate) return;
    onConfirmDistribution(activeCandidate.id, note);
    setLastConfirmed(`${activeCandidate.name} (${activeCandidate.districtName})`);
  };

  return (
    <section className="paper-section" id="penyaluran">
      <div className="wrap">
        <div className="section-head">
          <div className="section-head__label">
            <span className="star-mark" aria-hidden="true" />
            <span className="label-md">
              <span className="section-label__num">03</span> Penyaluran
            </span>
          </div>
          <div className="section-head__title">
            <h2 className="headline-xl">Penyaluran delapan ashnaf dengan bukti lapangan.</h2>
          </div>
          <div className="section-head__side">
            <p className="body-md">
              Amil lapangan mencatat dokumentasi serah terima agar status zakat muzakki dan sebaran kecamatan langsung terbarui.
            </p>
            <a href="#pemalang" className="link-arrow">
              <span>Lihat sebaran 14 kecamatan</span>
              <ArrowRightIcon />
            </a>
          </div>
        </div>

        {/* Wayfarer Photo Cards */}
        <div className="photo-cards-grid">
          {FIELD_PHOTOS.map((item) => (
            <article className="card-photo" key={item.code}>
              <img src={item.image} alt={item.alt} className="card-photo__img" loading="lazy" />
              <div className="card-photo__grad" aria-hidden="true" />

              <div className="card-photo__band">
                <div className="card-photo__cell">
                  <span className="label-md">{item.code}</span>
                </div>
                <div className="card-photo__cell">
                  <span className="label-sm" style={{ display: 'block', opacity: 0.72 }}>
                    Program
                  </span>
                  <span style={{ fontSize: 14, fontWeight: 600 }}>{item.program}</span>
                </div>
                <div className="card-photo__cell">
                  <span className="label-sm" style={{ display: 'block', opacity: 0.72 }}>
                    Wilayah
                  </span>
                  <span style={{ fontSize: 14, fontWeight: 600 }}>{item.location}</span>
                </div>
              </div>

              <div className="card-photo__foot">
                <h3 className="headline-lg">{item.title}</h3>
              </div>
            </article>
          ))}
        </div>

        {/* Interactive Amil Lapangan Handover Form */}
        <div style={{ paddingInline: 'var(--cell)' }}>
          <div className="card-panel card-panel--warm">
            <div className="split-grid--even" style={{ paddingInline: 0, alignItems: 'center' }}>
              <div>
                <span className="label-md" style={{ color: 'var(--accent-text)' }}>
                  Pilar Hilir · Amil Lapangan
                </span>
                <h3 className="headline-sm" style={{ marginTop: 6, marginBottom: 8 }}>
                  Pencatatan Serah Terima Mustahik
                </h3>
                <p className="body-sm">
                  Pilih mustahik prioritas SAW, catat berita acara serah terima, dan perbarui sebaran wilayah Pemalang serta rasio ACR.
                </p>
                {lastConfirmed && (
                  <div
                    style={{
                      marginTop: 12,
                      display: 'inline-flex',
                      alignItems: 'center',
                      gap: 8,
                      fontSize: 14,
                      fontWeight: 600,
                      color: 'var(--accent-text)',
                    }}
                  >
                    <CheckIcon />
                    <span>Penyaluran untuk {lastConfirmed} tercatat dan memperbarui ACR.</span>
                  </div>
                )}
              </div>

              <div>
                {activeCandidate ? (
                  <form onSubmit={handleSubmit}>
                    <div className="field-group">
                      <label className="field-label" htmlFor="amil-mustahik">
                        Mustahik Siap Disalurkan ({readyCandidates.length} antrean)
                      </label>
                      <select
                        id="amil-mustahik"
                        className="input-pill"
                        value={activeCandidate.id}
                        onChange={(e) => onSelectMustahikId(e.target.value)}
                      >
                        {readyCandidates.map((c) => (
                          <option key={c.id} value={c.id}>
                            {c.name} — {c.ashnaf} · Kec. {c.districtName} ({formatRupiah(c.allocatedAmount)})
                          </option>
                        ))}
                      </select>
                    </div>

                    <div className="field-group">
                      <label className="field-label" htmlFor="amil-note">
                        Catatan Serah Terima Lapangan
                      </label>
                      <input
                        id="amil-note"
                        type="text"
                        className="input-pill"
                        value={note}
                        onChange={(e) => setNote(e.target.value)}
                        required
                      />
                    </div>

                    <button type="submit" className="btn-pill btn-pill--primary" style={{ width: '100%' }}>
                      <span>Catat Penyaluran</span>
                      <ArrowRightIcon />
                    </button>
                  </form>
                ) : (
                  <p className="body-md" style={{ color: 'var(--ink)', fontWeight: 600 }}>
                    Seluruh calon mustahik pada daftar simulasi telah tersalurkan.
                  </p>
                )}
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};
