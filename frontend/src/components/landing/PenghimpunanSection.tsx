import React, { useMemo, useState } from 'react';
import { type ApiBszRecord, type ApiDistrictItem, backendApi } from '../../lib/api';
import {
  calculateZakatObligation,
  type ZakatInputState,
  type ZakatType,
} from '../../lib/zakatCalculator';
import { SectionHeader } from '../ui/CommonUi';
import { ZakatCalculatorForm } from './ZakatCalculatorForm';
import { ZakatCheckoutCard } from './ZakatCheckoutCard';

interface PenghimpunanSectionProps {
  districts: ApiDistrictItem[];
  onBszIssued: (record: ApiBszRecord) => void;
  onSyncPublicData: () => Promise<void>;
  onOpenVerify: (serial: string) => void;
  onCopySerial: (serial: string) => void;
  onToast: (msg: string) => void;
}

const INITIAL_CALC_STATE: ZakatInputState = {
  zakatType: 'profesi',
  monthlySalary: 12500000,
  monthlyBonus: 1500000,
  monthlyNeeds: 0,
  savingsAsset: 145000000,
  goldAsset: 25000000,
  dueDebtMaal: 10000000,
  businessCapital: 160000000,
  businessProfit: 35000000,
  businessDebt: 15000000,
  harvestKg: 1850,
  irrigationType: 'irigasi',
  gabahPricePerKg: 6800,
  familyMembers: 4,
  riceGrade: 'medium',
};

export const PenghimpunanSection: React.FC<PenghimpunanSectionProps> = ({
  districts,
  onBszIssued,
  onSyncPublicData,
  onOpenVerify,
  onCopySerial,
  onToast,
}) => {
  const [calcState, setCalcState] = useState<ZakatInputState>(INITIAL_CALC_STATE);
  const [muzakkiName, setMuzakkiName] = useState('');
  const [muzakkiDistrict, setMuzakkiDistrict] = useState('Pemalang');
  const [paymentChannel, setPaymentChannel] = useState('QRIS Lazismu Pemalang');
  const [formError, setFormError] = useState('');
  const [isProcessingPayment, setIsProcessingPayment] = useState(false);
  const [latestIssuedBsz, setLatestIssuedBsz] = useState<ApiBszRecord | null>(null);

  const zakatCalculation = useMemo(() => calculateZakatObligation(calcState), [calcState]);

  const updateCalcField = <K extends keyof ZakatInputState>(key: K, value: ZakatInputState[K]) => {
    setCalcState((prev) => ({ ...prev, [key]: value }));
  };

  const handleChangeType = (type: ZakatType) => {
    setCalcState((prev) => ({ ...prev, zakatType: type }));
    setLatestIssuedBsz(null);
  };

  const applyZakatScenario = (scenario: 'asn_pemalang' | 'petani_comal' | 'fitrah_keluarga') => {
    setLatestIssuedBsz(null);
    if (scenario === 'asn_pemalang') {
      setCalcState((prev) => ({
        ...prev,
        zakatType: 'profesi',
        monthlySalary: 12500000,
        monthlyBonus: 1500000,
        monthlyNeeds: 0,
      }));
      onToast('Simulasi dimuat: Zakat Profesi ASN Kab. Pemalang.');
    } else if (scenario === 'petani_comal') {
      setCalcState((prev) => ({
        ...prev,
        zakatType: 'pertanian',
        harvestKg: 1850,
        irrigationType: 'irigasi',
        gabahPricePerKg: 6800,
      }));
      onToast('Simulasi dimuat: Panen Gabah Irigasi Kec. Comal.');
    } else {
      setCalcState((prev) => ({
        ...prev,
        zakatType: 'fitrah',
        familyMembers: 4,
        riceGrade: 'premium',
      }));
      onToast('Simulasi dimuat: Zakat Fitrah 4 Jiwa Beras Randudongkal.');
    }
  };

  const handleSimulatePayment = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!muzakkiName.trim()) {
      setFormError('Mohon isi nama lengkap muzakki atau atas nama keluarga.');
      return;
    }
    if (zakatCalculation.amount < 10000) {
      setFormError('Nominal zakat/infak minimal Rp 10.000 untuk penerbitan BSZ.');
      return;
    }
    setFormError('');
    setIsProcessingPayment(true);

    const matchedDistrict = districts.find((d) => d.name === muzakkiDistrict);
    const apiRes = await backendApi.checkoutZakat({
      muzakki_name: muzakkiName.trim(),
      district_slug: matchedDistrict?.id || 'pemalang',
      zakat_type: calcState.zakatType,
      amount: zakatCalculation.amount,
      payment_method: paymentChannel,
      simulate_paid: true,
    });

    if (apiRes?.data?.bsz) {
      const issued = apiRes.data.bsz;
      onBszIssued(issued);
      setLatestIssuedBsz(issued);
      await onSyncPublicData();
      setIsProcessingPayment(false);
      onToast(`BSZ ${issued.serial} tersimpan di server & siap diunduh PDF.`);
      return;
    }

    // Fallback when Laravel local server is stopped during offline demos.
    const randomNum = Math.floor(10000 + Math.random() * 89999);
    const newSerial = `BSZ-PML-2026-${randomNum}`;
    const localRecord: ApiBszRecord = {
      serial: newSerial,
      muzakkiName: muzakkiName.trim(),
      district: muzakkiDistrict,
      zakatType: zakatCalculation.title,
      amount: zakatCalculation.amount,
      paymentMethod: paymentChannel,
      date: '18 Des 2026 · Baru saja',
      status: 'Terkumpul',
      allocatedTo: `Siap disalurkan melalui pos Lazismu ${muzakkiDistrict}`,
    };

    onBszIssued(localRecord);
    setLatestIssuedBsz(localRecord);
    setIsProcessingPayment(false);
    onToast(`BSZ ${newSerial} berhasil diterbitkan (mode simulasi lokal).`);
  };

  return (
    <section
      id="penghimpunan"
      className="bg-[#FFFFFF] py-[var(--section-y)] border-b border-[#E4E4E7]"
    >
      <div className="px-[var(--gutter)]">
        <SectionHeader
          number="01"
          label="Penghimpunan"
          headline="Hitung Zakat dengan Presisi."
          summary="Setiap rupiah zakat terhitung sah sesuai nisab syariah dan langsung menerbitkan Bukti Setor Zakat ber-QR dalam hitungan detik."
          keyPoints={['5 Jenis Zakat Syariah', 'Nisab Emas & Gabah Lokal', 'BSZ QR Instan']}
        />

        <div className="mb-6 flex flex-wrap items-center gap-2">
          <span className="text-[13px] font-semibold text-[#52525B] mr-2">Skenario Cepat:</span>
          {[
            { id: 'asn_pemalang' as const, label: 'ASN Pemalang (Profesi)' },
            { id: 'petani_comal' as const, label: 'Petani Comal (1.850 kg Gabah)' },
            { id: 'fitrah_keluarga' as const, label: 'Keluarga 4 Jiwa (Fitrah)' },
          ].map((sc) => (
            <button
              key={sc.id}
              type="button"
              onClick={() => applyZakatScenario(sc.id)}
              className="h-[36px] px-3.5 rounded-[8px] bg-[#F4F4F5] text-[13px] font-semibold text-[#18181B] hover:bg-[#E4E4E7] transition-colors focus-ring"
            >
              {sc.label}
            </button>
          ))}
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
          <ZakatCalculatorForm
            values={calcState}
            calculation={zakatCalculation}
            onChangeType={handleChangeType}
            onUpdateField={updateCalcField}
          />
          <ZakatCheckoutCard
            calculation={zakatCalculation}
            districts={districts}
            muzakkiName={muzakkiName}
            muzakkiDistrict={muzakkiDistrict}
            paymentChannel={paymentChannel}
            formError={formError}
            isProcessingPayment={isProcessingPayment}
            latestIssuedBsz={latestIssuedBsz}
            onChangeName={setMuzakkiName}
            onChangeDistrict={setMuzakkiDistrict}
            onChangeChannel={setPaymentChannel}
            onSubmit={handleSimulatePayment}
            onResetIssuedBsz={() => setLatestIssuedBsz(null)}
            onOpenVerify={onOpenVerify}
            onCopySerial={onCopySerial}
          />
        </div>
      </div>
    </section>
  );
};
