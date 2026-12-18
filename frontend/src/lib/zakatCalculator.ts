import { formatRupiah } from './formatters';

export type ZakatType = 'profesi' | 'maal' | 'perdagangan' | 'pertanian' | 'fitrah';

export interface ZakatInputState {
  zakatType: ZakatType;
  monthlySalary: number;
  monthlyBonus: number;
  monthlyNeeds: number;
  savingsAsset: number;
  goldAsset: number;
  dueDebtMaal: number;
  businessCapital: number;
  businessProfit: number;
  businessDebt: number;
  harvestKg: number;
  irrigationType: 'irigasi' | 'tadah_hujan';
  gabahPricePerKg: number;
  familyMembers: number;
  riceGrade: 'medium' | 'premium';
}

export interface ZakatCalculationResult {
  title: string;
  netBase: number;
  nisabLabel: string;
  isAboveNisab: boolean;
  rateLabel: string;
  amount: number;
  extraNote: string;
}

const GOLD_PRICE_PER_GRAM = 1480000;
const NISAB_MAAL_ANNUAL = 85 * GOLD_PRICE_PER_GRAM;
const NISAB_PROFESI_MONTHLY = Math.round(NISAB_MAAL_ANNUAL / 12);

export function calculateZakatObligation(input: ZakatInputState): ZakatCalculationResult {
  if (input.zakatType === 'profesi') {
    const netMonthly = Math.max(0, input.monthlySalary + input.monthlyBonus - input.monthlyNeeds);
    const isAboveNisab = netMonthly >= NISAB_PROFESI_MONTHLY;
    const amount = Math.round(netMonthly * 0.025);
    return {
      title: 'Zakat Profesi (Penghasilan)',
      netBase: netMonthly,
      nisabLabel: formatRupiah(NISAB_PROFESI_MONTHLY) + ' / bln',
      isAboveNisab,
      rateLabel: '2,5% Penghasilan Bersih',
      amount,
      extraNote: isAboveNisab
        ? 'Penghasilan melampaui nisab setara 85g emas per tahun.'
        : 'Di bawah nisab bulanan; dana dicatat sebagai Infak Terikat.',
    };
  }

  if (input.zakatType === 'maal') {
    const netWealth = Math.max(0, input.savingsAsset + input.goldAsset - input.dueDebtMaal);
    const isAboveNisab = netWealth >= NISAB_MAAL_ANNUAL;
    const amount = Math.round(netWealth * 0.025);
    return {
      title: 'Zakat Maal (Harta Simpanan)',
      netBase: netWealth,
      nisabLabel: formatRupiah(NISAB_MAAL_ANNUAL) + ' (85g Emas)',
      isAboveNisab,
      rateLabel: '2,5% Harta Bersih (Haul 1 Tahun)',
      amount,
      extraNote: isAboveNisab
        ? 'Total aset bersih memenuhi nisab 85 gram emas.'
        : 'Total aset bersih belum mencapai nisab 85 gram emas.',
    };
  }

  if (input.zakatType === 'perdagangan') {
    const netTrade = Math.max(0, input.businessCapital + input.businessProfit - input.businessDebt);
    const isAboveNisab = netTrade >= NISAB_MAAL_ANNUAL;
    const amount = Math.round(netTrade * 0.025);
    return {
      title: 'Zakat Perdagangan & Niaga',
      netBase: netTrade,
      nisabLabel: formatRupiah(NISAB_MAAL_ANNUAL) + ' (85g Emas)',
      isAboveNisab,
      rateLabel: '2,5% Aset Lancar Bersih',
      amount,
      extraNote: isAboveNisab
        ? 'Aset usaha berputar melampaui nisab 85 gram emas.'
        : 'Aset usaha belum mencapai nisab tahunan.',
    };
  }

  if (input.zakatType === 'pertanian') {
    const nisabKg = 653;
    const isAboveNisab = input.harvestKg >= nisabKg;
    const rate = input.irrigationType === 'irigasi' ? 0.05 : 0.1;
    const zakatKg = Math.round(input.harvestKg * rate * 10) / 10;
    const amount = Math.round(zakatKg * input.gabahPricePerKg);
    return {
      title: 'Zakat Pertanian (Gabah Pemalang)',
      netBase: input.harvestKg * input.gabahPricePerKg,
      nisabLabel: '653 kg Gabah Kering Panen',
      isAboveNisab,
      rateLabel:
        input.irrigationType === 'irigasi'
          ? `5% Irigasi Teknis (${zakatKg} kg gabah)`
          : `10% Tadah Hujan (${zakatKg} kg gabah)`,
      amount,
      extraNote: `Konversi ${zakatKg} kg gabah × ${formatRupiah(
        input.gabahPricePerKg
      )}/kg (Harga acuan petani Pemalang).`,
    };
  }

  const ricePrice = input.riceGrade === 'medium' ? 14500 : 16000;
  const totalKg = input.familyMembers * 2.5;
  const amount = Math.round(totalKg * ricePrice);
  return {
    title: 'Zakat Fitrah (Beras Lokal Pemalang)',
    netBase: amount,
    nisabLabel: '2,5 kg Beras / Jiwa',
    isAboveNisab: true,
    rateLabel: `${input.familyMembers} Jiwa × 2,5 kg (${totalKg} kg beras)`,
    amount,
    extraNote:
      input.riceGrade === 'medium'
        ? 'Beras Medium Pantura Pemalang (Rp 14.500/kg).'
        : 'Beras Premium Randudongkal (Rp 16.000/kg).',
  };
}
