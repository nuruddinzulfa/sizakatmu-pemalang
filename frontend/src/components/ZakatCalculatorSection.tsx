import React, { useMemo, useState } from 'react';
import { QRCodeSVG } from 'qrcode.react';
import type { ZakatTransaction } from '../data/pemalangData';
import {
  calculateZakat,
  formatRupiah,
  GOLD_PRICE_DEFAULT,
  type ZakatType,
} from '../utils/zakatCalculator';
import { ArrowRightIcon, CheckIcon } from './Icons';

interface Props {
  onNewTransaction: (trx: ZakatTransaction) => void;
  onVerifySerial: (serial: string) => void;
  onOpenPortal: () => void;
}

const ZAKAT_TABS: { id: ZakatType; label: string }[] = [
  { id: 'profesi', label: 'Penghasilan' },
  { id: 'maal', label: 'Maal' },
  { id: 'perdagangan', label: 'Perdagangan' },
  { id: 'pertanian', label: 'Pertanian Pemalang' },
  { id: 'fitrah', label: 'Fitrah' },
];

export const ZakatCalculatorSection: React.FC<Props> = ({
  onNewTransaction,
  onVerifySerial,
  onOpenPortal,
}) => {
  const [type, setType] = useState<ZakatType>('profesi');
  const [monthlyIncome, setMonthlyIncome] = useState(12500000);
  const [monthlyBonus, setMonthlyBonus] = useState(1500000);
  const [monthlyNeeds, setMonthlyNeeds] = useState(2500000);
  const [savingsAndGold, setSavingsAndGold] = useState(150000000);
  const [currentAssets, setCurrentAssets] = useState(210000000);
  const [shortTermDebt, setShortTermDebt] = useState(35000000);
  const [harvestKg, setHarvestKg] = useState(1800);
  const [ricePricePerKg, setRicePricePerKg] = useState(6500);
  const [irrigationType, setIrrigationType] = useState<'tadah_hujan' | 'irigasi_berbiaya'>('irigasi_berbiaya');
  const [soulCount, setSoulCount] = useState(4);
  const [fitrahRicePricePerKg, setFitrahRicePricePerKg] = useState(15000);

  const [muzakkiName, setMuzakkiName] = useState('H. Slamet Raharjo');
  const [paymentChannel, setPaymentChannel] = useState<ZakatTransaction['paymentChannel']>('Expo Simulator');
  const [issuedTrx, setIssuedTrx] = useState<ZakatTransaction | null>(null);

  const result = useMemo(
    () =>
      calculateZakat({
        type,
        goldPricePerGram: GOLD_PRICE_DEFAULT,
        monthlyIncome,
        monthlyBonus,
        monthlyNeeds,
        savingsAndGold,
        currentAssets,
        shortTermDebt,
        harvestKg,
        ricePricePerKg,
        irrigationType,
        soulCount,
        fitrahRicePricePerKg,
      }),
    [
      type,
      monthlyIncome,
      monthlyBonus,
      monthlyNeeds,
      savingsAndGold,
      currentAssets,
      shortTermDebt,
      harvestKg,
      ricePricePerKg,
      irrigationType,
      soulCount,
      fitrahRicePricePerKg,
    ]
  );

  const handlePaySubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const payable = result.zakatDue > 0 ? result.zakatDue : 100000;
    const randomNum = Math.floor(1000 + Math.random() * 8999);
    const serial = `BSZ-PML-2026-${randomNum}`;
    const newTrx: ZakatTransaction = {
      id: `TRX-2026-${randomNum}`,
      serialBsz: serial,
      muzakkiName: muzakkiName.trim() || 'Hamba Allah',
      zakatType: result.typeLabel,
      amount: payable,
      paidAt: 'Baru saja (Live Demo)',
      paymentChannel,
      distributionStatus: 'Terkumpul',
    };
    onNewTransaction(newTrx);
    setIssuedTrx(newTrx);
  };

  return (
    <section className="paper-section" id="penghimpunan">
      <div className="wrap">
        <div className="section-head">
          <div className="section-head__label">
            <span className="star-mark" aria-hidden="true" />
            <span className="label-md">
              <span className="section-label__num">01</span> Penghimpunan
            </span>
          </div>
          <div className="section-head__title">
            <h2 className="headline-xl">Kalkulator lima jenis zakat dan bukti setor QR.</h2>
          </div>
          <div className="section-head__side">
            <p className="body-md">
              Nisab mengacu pada 85 gram emas ({formatRupiah(GOLD_PRICE_DEFAULT)}/gr) atau 653 kg gabah kering di Pemalang.
            </p>
            <button type="button" className="link-arrow" onClick={onOpenPortal}>
              <span>Buka riwayat muzakki</span>
              <ArrowRightIcon />
            </button>
          </div>
        </div>

        <div className="split-grid--even">
          {/* Left: 5-Type Zakat Calculator */}
          <div className="card-panel card-panel--white">
            <div className="tab-strip" role="tablist" aria-label="Jenis kalkulator zakat">
              {ZAKAT_TABS.map((tab) => (
                <button
                  key={tab.id}
                  type="button"
                  role="tab"
                  aria-selected={type === tab.id}
                  className={`tab-pill ${type === tab.id ? 'tab-pill--active' : ''}`}
                  onClick={() => setType(tab.id)}
                >
                  {tab.label}
                </button>
              ))}
            </div>

            {type === 'profesi' && (
              <>
                <div className="field-group">
                  <label className="field-label" htmlFor="z-income">
                    Penghasilan Bulanan (Rp)
                  </label>
                  <input
                    id="z-income"
                    type="number"
                    className="input-pill tabular"
                    value={monthlyIncome}
                    onChange={(e) => setMonthlyIncome(Number(e.target.value))}
                  />
                </div>
                <div className="field-group">
                  <label className="field-label" htmlFor="z-bonus">
                    Bonus & Tunjangan Bulanan (Rp)
                  </label>
                  <input
                    id="z-bonus"
                    type="number"
                    className="input-pill tabular"
                    value={monthlyBonus}
                    onChange={(e) => setMonthlyBonus(Number(e.target.value))}
                  />
                </div>
                <div className="field-group">
                  <label className="field-label" htmlFor="z-needs">
                    Kebutuhan Pokok Bulanan (Rp)
                  </label>
                  <input
                    id="z-needs"
                    type="number"
                    className="input-pill tabular"
                    value={monthlyNeeds}
                    onChange={(e) => setMonthlyNeeds(Number(e.target.value))}
                  />
                </div>
              </>
            )}

            {type === 'maal' && (
              <div className="field-group">
                <label className="field-label" htmlFor="z-maal">
                  Total Tabungan & Simpanan Emas (Rp)
                </label>
                <input
                  id="z-maal"
                  type="number"
                  className="input-pill tabular"
                  value={savingsAndGold}
                  onChange={(e) => setSavingsAndGold(Number(e.target.value))}
                />
              </div>
            )}

            {type === 'perdagangan' && (
              <>
                <div className="field-group">
                  <label className="field-label" htmlFor="z-assets">
                    Aset Lancar Usaha (Rp)
                  </label>
                  <input
                    id="z-assets"
                    type="number"
                    className="input-pill tabular"
                    value={currentAssets}
                    onChange={(e) => setCurrentAssets(Number(e.target.value))}
                  />
                </div>
                <div className="field-group">
                  <label className="field-label" htmlFor="z-debt">
                    Utang Usaha Jatuh Tempo (Rp)
                  </label>
                  <input
                    id="z-debt"
                    type="number"
                    className="input-pill tabular"
                    value={shortTermDebt}
                    onChange={(e) => setShortTermDebt(Number(e.target.value))}
                  />
                </div>
              </>
            )}

            {type === 'pertanian' && (
              <>
                <div className="field-group">
                  <label className="field-label" htmlFor="z-harvest">
                    Hasil Panen Gabah Kering (kg)
                  </label>
                  <input
                    id="z-harvest"
                    type="number"
                    className="input-pill tabular"
                    value={harvestKg}
                    onChange={(e) => setHarvestKg(Number(e.target.value))}
                  />
                </div>
                <div className="field-group">
                  <label className="field-label" htmlFor="z-rice-price">
                    Harga Gabah per kg (Rp)
                  </label>
                  <input
                    id="z-rice-price"
                    type="number"
                    className="input-pill tabular"
                    value={ricePricePerKg}
                    onChange={(e) => setRicePricePerKg(Number(e.target.value))}
                  />
                </div>
                <div className="field-group">
                  <label className="field-label" htmlFor="z-irrigation">
                    Jenis Pengairan Sawah
                  </label>
                  <select
                    id="z-irrigation"
                    className="input-pill"
                    value={irrigationType}
                    onChange={(e) =>
                      setIrrigationType(e.target.value as 'tadah_hujan' | 'irigasi_berbiaya')
                    }
                  >
                    <option value="irigasi_berbiaya">Irigasi Berbiaya (Kadar 5%)</option>
                    <option value="tadah_hujan">Tadah Hujan (Kadar 10%)</option>
                  </select>
                </div>
              </>
            )}

            {type === 'fitrah' && (
              <>
                <div className="field-group">
                  <label className="field-label" htmlFor="z-souls">
                    Jumlah Jiwa dalam Keluarga
                  </label>
                  <input
                    id="z-souls"
                    type="number"
                    min={1}
                    className="input-pill tabular"
                    value={soulCount}
                    onChange={(e) => setSoulCount(Number(e.target.value))}
                  />
                </div>
                <div className="field-group">
                  <label className="field-label" htmlFor="z-fitrah-price">
                    Harga Beras Lokal per kg (Rp)
                  </label>
                  <input
                    id="z-fitrah-price"
                    type="number"
                    className="input-pill tabular"
                    value={fitrahRicePricePerKg}
                    onChange={(e) => setFitrahRicePricePerKg(Number(e.target.value))}
                  />
                </div>
              </>
            )}

            <div className="summary-rows">
              <div className="summary-row">
                <span className="body-sm">{result.nisabLabel}</span>
                <span className="label-md tabular">{formatRupiah(result.nisabAmount)}</span>
              </div>
              <div className="summary-row">
                <span className="body-sm">Kewajiban Zakat ({result.rateLabel})</span>
                <span className="figure-md" style={{ color: 'var(--accent-text)' }}>
                  {formatRupiah(result.zakatDue)}
                </span>
              </div>
            </div>
          </div>

          {/* Right: Checkout Simulator & Live BSZ QR */}
          <div className="card-panel card-panel--warm">
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: 16, marginBottom: 14 }}>
              <div>
                <span className="label-md" style={{ color: 'var(--accent-text)' }}>
                  Pilar Hulu · Pembayaran & BSZ
                </span>
                <h3 className="headline-sm" style={{ marginTop: 4 }}>
                  Penerbitan Bukti Setor Zakat
                </h3>
              </div>
              <span className="figure-md" style={{ color: 'var(--ink)' }}>
                {formatRupiah(result.zakatDue > 0 ? result.zakatDue : 100000)}
              </span>
            </div>

            <form onSubmit={handlePaySubmit}>
              <div className="field-group">
                <label className="field-label" htmlFor="muzakki-name">
                  Nama Muzakki
                </label>
                <input
                  id="muzakki-name"
                  type="text"
                  className="input-pill"
                  value={muzakkiName}
                  onChange={(e) => setMuzakkiName(e.target.value)}
                  required
                />
              </div>

              <div className="field-group">
                <label className="field-label" htmlFor="payment-channel">
                  Kanal Pembayaran
                </label>
                <select
                  id="payment-channel"
                  className="input-pill"
                  value={paymentChannel}
                  onChange={(e) =>
                    setPaymentChannel(e.target.value as ZakatTransaction['paymentChannel'])
                  }
                >
                  <option value="Expo Simulator">Expo Sandbox Simulator (Instan)</option>
                  <option value="DOKU QRIS">DOKU Payment Gateway — QRIS</option>
                  <option value="DOKU Virtual Account">DOKU Virtual Account</option>
                </select>
              </div>

              <button
                type="submit"
                className="btn-pill btn-pill--primary"
                style={{ width: '100%', marginTop: 4 }}
              >
                <span>Bayar & Terbitkan BSZ</span>
                <ArrowRightIcon />
              </button>
            </form>

            <div
              data-visual="bsz-preview"
              style={{
                marginTop: 14,
                paddingTop: 14,
                borderTop: '1px solid rgba(24,24,27,0.12)',
                display: 'grid',
                gridTemplateColumns: '1fr auto',
                gap: 14,
                alignItems: 'center',
              }}
            >
              <div>
                <div style={{ display: 'inline-flex', alignItems: 'center', gap: 6, color: 'var(--accent-text)', fontWeight: 700, fontSize: 12 }}>
                  <CheckIcon />
                  <span>{issuedTrx ? 'LUNAS · BSZ TERBIT OTOMATIS' : 'PRATINJAU QR VERIFIKASI BSZ'}</span>
                </div>
                <div className="headline-sm" style={{ marginTop: 4 }}>
                  {issuedTrx ? issuedTrx.serialBsz : 'BSZ-PML-2026-0081'}
                </div>
                <p className="body-sm" style={{ marginTop: 2 }}>
                  {issuedTrx
                    ? `${issuedTrx.muzakkiName} · Zakat ${issuedTrx.zakatType}`
                    : 'QR terhubung ke halaman verifikasi keaslian publik.'}
                </p>
                <button
                  type="button"
                  className="link-arrow"
                  style={{ marginTop: 8 }}
                  onClick={() => onVerifySerial(issuedTrx ? issuedTrx.serialBsz : 'BSZ-PML-2026-0081')}
                >
                  <span>Verifikasi keaslian BSZ</span>
                  <ArrowRightIcon />
                </button>
              </div>
              <div
                style={{
                  background: '#ffffff',
                  padding: 8,
                  borderRadius: 12,
                  border: '1px solid var(--hairline)',
                }}
              >
                <QRCodeSVG
                  value={`https://sizakatmu-pemalang.example/verify-bsz/${issuedTrx ? issuedTrx.serialBsz : 'BSZ-PML-2026-0081'}`}
                  size={84}
                  fgColor="#18181B"
                  bgColor="#FFFFFF"
                  title="QR Code Verifikasi BSZ"
                />
              </div>
            </div>
            <div style={{ marginTop: 12, borderRadius: 6, overflow: 'hidden', aspectRatio: '16 / 7' }}>
              <img
                src="/assets/images/lazismu-zakat-penghasilan.jpg"
                alt="Relawan Lazismu mengkampanyekan zakat penghasilan"
                style={{ width: '100%', height: '100%', objectFit: 'cover', objectPosition: 'center 25%' }}
                loading="lazy"
              />
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};
