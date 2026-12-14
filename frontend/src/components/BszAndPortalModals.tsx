import React from 'react';
import { QRCodeSVG } from 'qrcode.react';
import type { ZakatTransaction } from '../data/pemalangData';
import { formatRupiah } from '../utils/zakatCalculator';
import { CheckIcon, CloseIcon } from './Icons';

interface VerifyProps {
  serial: string | null;
  transactions: ZakatTransaction[];
  onClose: () => void;
}

export const BszVerifyModal: React.FC<VerifyProps> = ({ serial, transactions, onClose }) => {
  if (!serial) return null;

  const found = transactions.find(
    (t) => t.serialBsz.toLowerCase() === serial.trim().toLowerCase()
  );

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Verifikasi Bukti Setor Zakat"
      style={{
        position: 'fixed',
        inset: 0,
        zIndex: 80,
        background: 'rgba(20, 18, 16, 0.72)',
        backdropFilter: 'blur(6px)',
        display: 'grid',
        placeItems: 'center',
        padding: 20,
      }}
    >
      <div
        className="card-panel"
        style={{
          width: 'min(540px, 100%)',
          background: '#ffffff',
          position: 'relative',
          boxShadow: '0 24px 60px rgba(20, 10, 4, 0.28)',
        }}
      >
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16 }}>
          <span className="label-md" style={{ color: 'var(--accent-text)' }}>
            Verifikasi BSZ Publik
          </span>
          <button
            type="button"
            className="tab-pill"
            style={{ width: 40, height: 40, padding: 0, display: 'inline-flex', alignItems: 'center', justifyContent: 'center' }}
            aria-label="Tutup verifikasi BSZ"
            onClick={onClose}
          >
            <CloseIcon />
          </button>
        </div>

        {found ? (
          <>
            <div style={{ display: 'flex', alignItems: 'center', gap: 8, color: 'var(--accent-text)', fontWeight: 700, fontSize: 13 }}>
              <CheckIcon />
              <span>TERVERIFIKASI ASLI · LAZISMU KABUPATEN PEMALANG</span>
            </div>
            <h3 className="headline-lg" style={{ marginTop: 8, marginBottom: 16 }}>
              {found.serialBsz}
            </h3>

            <div style={{ display: 'flex', gap: 20, alignItems: 'center', marginBottom: 18 }}>
              <div style={{ padding: 8, border: '1px solid var(--hairline)', borderRadius: 10 }}>
                <QRCodeSVG
                  value={`https://sizakatmu-pemalang.example/verify-bsz/${found.serialBsz}`}
                  size={84}
                  title="QR Code Verifikasi BSZ"
                />
              </div>
              <div style={{ flex: 1 }}>
                <div className="body-sm">Muzakki: <strong style={{ color: 'var(--ink)' }}>{found.muzakkiName}</strong></div>
                <div className="body-sm">Jenis: <strong style={{ color: 'var(--ink)' }}>Zakat {found.zakatType}</strong></div>
                <div className="body-sm">Nominal: <strong style={{ color: 'var(--accent-text)' }}>{formatRupiah(found.amount)}</strong></div>
                <div className="body-sm">Tanggal: {found.paidAt}</div>
              </div>
            </div>

            <div className="summary-rows">
              <div className="summary-row">
                <span className="body-sm">Status Jejak Dana</span>
                <span className={`badge-status ${found.distributionStatus === 'Tersalurkan' ? 'badge-status--done' : ''}`}>
                  {found.distributionStatus}
                </span>
              </div>
              {found.targetDistrict && (
                <div className="summary-row">
                  <span className="body-sm">Wilayah & Ashnaf Penerima</span>
                  <span className="label-md">
                    Kec. {found.targetDistrict} ({found.targetAshnaf})
                  </span>
                </div>
              )}
            </div>
          </>
        ) : (
          <div>
            <h3 className="headline-sm" style={{ marginBottom: 8 }}>
              Nomor Seri Tidak Ditemukan
            </h3>
            <p className="body-md">
              Nomor <strong>{serial}</strong> tidak terdaftar pada sistem demo saat ini. Coba gunakan <strong>BSZ-PML-2026-0081</strong> atau terbitkan BSZ baru melalui kalkulator.
            </p>
          </div>
        )}
      </div>
    </div>
  );
};

interface PortalProps {
  open: boolean;
  transactions: ZakatTransaction[];
  onClose: () => void;
  onVerifySerial: (serial: string) => void;
}

export const PortalMuzakkiModal: React.FC<PortalProps> = ({
  open,
  transactions,
  onClose,
  onVerifySerial,
}) => {
  if (!open) return null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Portal Riwayat Muzakki"
      style={{
        position: 'fixed',
        inset: 0,
        zIndex: 75,
        background: 'rgba(20, 18, 16, 0.72)',
        backdropFilter: 'blur(6px)',
        display: 'grid',
        placeItems: 'center',
        padding: 20,
      }}
    >
      <div
        className="card-panel"
        style={{
          width: 'min(820px, 100%)',
          maxHeight: '86vh',
          overflowY: 'auto',
          background: '#ffffff',
          boxShadow: '0 24px 60px rgba(20, 10, 4, 0.28)',
        }}
      >
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 18 }}>
          <div>
            <span className="label-md" style={{ color: 'var(--accent-text)' }}>
              Portal Muzakki
            </span>
            <h3 className="headline-sm" style={{ marginTop: 4 }}>
              Riwayat Transaksi & Jejak Penyaluran Dana
            </h3>
          </div>
          <button
            type="button"
            className="tab-pill"
            style={{ width: 40, height: 40, padding: 0, display: 'inline-flex', alignItems: 'center', justifyContent: 'center' }}
            aria-label="Tutup portal muzakki"
            onClick={onClose}
          >
            <CloseIcon />
          </button>
        </div>

        <div className="saw-table-wrap">
          <table className="saw-table">
            <thead>
              <tr>
                <th>Seri BSZ</th>
                <th>Muzakki</th>
                <th>Jenis</th>
                <th>Nominal</th>
                <th>Status Dana</th>
                <th>Aksi</th>
              </tr>
            </thead>
            <tbody>
              {transactions.map((trx) => (
                <tr key={trx.id}>
                  <td style={{ fontWeight: 600 }}>{trx.serialBsz}</td>
                  <td>{trx.muzakkiName}</td>
                  <td>{trx.zakatType}</td>
                  <td>{formatRupiah(trx.amount)}</td>
                  <td>
                    <span className={`badge-status ${trx.distributionStatus === 'Tersalurkan' ? 'badge-status--done' : ''}`}>
                      {trx.distributionStatus}
                    </span>
                  </td>
                  <td>
                    <button
                      type="button"
                      className="tab-pill"
                      style={{ height: 32, padding: '0 12px', fontSize: 12 }}
                      onClick={() => {
                        onClose();
                        onVerifySerial(trx.serialBsz);
                      }}
                    >
                      Lihat BSZ QR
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
