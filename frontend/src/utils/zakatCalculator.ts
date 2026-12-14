export type ZakatType = 'profesi' | 'maal' | 'perdagangan' | 'pertanian' | 'fitrah';

export interface ZakatCalculationInput {
  type: ZakatType;
  goldPricePerGram: number; // default Rp 1.540.000
  // Profesi
  monthlyIncome: number;
  monthlyBonus: number;
  monthlyNeeds: number;
  // Maal
  savingsAndGold: number;
  // Perdagangan
  currentAssets: number;
  shortTermDebt: number;
  // Pertanian
  harvestKg: number;
  ricePricePerKg: number;
  irrigationType: 'tadah_hujan' | 'irigasi_berbiaya';
  // Fitrah
  soulCount: number;
  fitrahRicePricePerKg: number;
}

export interface ZakatCalculationResult {
  typeLabel: 'Penghasilan' | 'Maal' | 'Perdagangan' | 'Pertanian' | 'Fitrah';
  nisabAmount: number;
  nisabLabel: string;
  baseAmount: number;
  rateLabel: string;
  isObligatory: boolean;
  zakatDue: number;
  explanation: string;
}

export const GOLD_PRICE_DEFAULT = 1540000;

export function calculateZakat(input: ZakatCalculationInput): ZakatCalculationResult {
  const nisab85GramYear = input.goldPricePerGram * 85;
  const nisab85GramMonth = Math.round(nisab85GramYear / 12);

  switch (input.type) {
    case 'profesi': {
      const netMonthly = Math.max(0, input.monthlyIncome + input.monthlyBonus - input.monthlyNeeds);
      const isObligatory = netMonthly >= nisab85GramMonth;
      const zakatDue = isObligatory ? Math.round(netMonthly * 0.025) : 0;
      return {
        typeLabel: 'Penghasilan',
        nisabAmount: nisab85GramMonth,
        nisabLabel: `Nisab bulanan setara 85 gr emas / 12`,
        baseAmount: netMonthly,
        rateLabel: '2,5%',
        isObligatory,
        zakatDue,
        explanation: isObligatory
          ? 'Penghasilan bersih bulanan telah mencapai nisab zakat profesi.'
          : 'Penghasilan bersih belum mencapai nisab bulanan; dapat diniatkan sebagai infak.',
      };
    }
    case 'maal': {
      const isObligatory = input.savingsAndGold >= nisab85GramYear;
      const zakatDue = isObligatory ? Math.round(input.savingsAndGold * 0.025) : 0;
      return {
        typeLabel: 'Maal',
        nisabAmount: nisab85GramYear,
        nisabLabel: 'Nisab tahunan 85 gram emas (haul 1 tahun)',
        baseAmount: input.savingsAndGold,
        rateLabel: '2,5%',
        isObligatory,
        zakatDue,
        explanation: isObligatory
          ? 'Total tabungan dan simpanan emas telah melampaui nisab 85 gram emas.'
          : 'Simpanan harta belum mencapai nisab 85 gram emas.',
      };
    }
    case 'perdagangan': {
      const netBusiness = Math.max(0, input.currentAssets - input.shortTermDebt);
      const isObligatory = netBusiness >= nisab85GramYear;
      const zakatDue = isObligatory ? Math.round(netBusiness * 0.025) : 0;
      return {
        typeLabel: 'Perdagangan',
        nisabAmount: nisab85GramYear,
        nisabLabel: 'Nisab 85 gram emas dari aset lancar bersih',
        baseAmount: netBusiness,
        rateLabel: '2,5%',
        isObligatory,
        zakatDue,
        explanation: isObligatory
          ? 'Modal berputar dikurangi utang jangka pendek wajib dizakati 2,5%.'
          : 'Aset bersih usaha belum mencapai nisab 85 gram emas.',
      };
    }
    case 'pertanian': {
      const nisabKg = 653; // 653 kg gabah kering
      const isObligatory = input.harvestKg >= nisabKg;
      const rate = input.irrigationType === 'tadah_hujan' ? 0.1 : 0.05;
      const harvestValue = input.harvestKg * input.ricePricePerKg;
      const zakatDue = isObligatory ? Math.round(harvestValue * rate) : 0;
      return {
        typeLabel: 'Pertanian',
        nisabAmount: nisabKg * input.ricePricePerKg,
        nisabLabel: 'Nisab 653 kg gabah kering setiap kali panen',
        baseAmount: harvestValue,
        rateLabel: input.irrigationType === 'tadah_hujan' ? '10% (Tadah Hujan)' : '5% (Irigasi Berbiaya)',
        isObligatory,
        zakatDue,
        explanation: isObligatory
          ? `Hasil panen ${input.harvestKg.toLocaleString('id-ID')} kg telah melewati batas nisab 653 kg.`
          : 'Hasil panen belum mencapai batas nisab 653 kg gabah.',
      };
    }
    case 'fitrah': {
      const perSoul = Math.round(2.5 * input.fitrahRicePricePerKg);
      const zakatDue = Math.max(0, input.soulCount) * perSoul;
      return {
        typeLabel: 'Fitrah',
        nisabAmount: perSoul,
        nisabLabel: '2,5 kg beras lokal Pemalang per jiwa',
        baseAmount: zakatDue,
        rateLabel: `${input.soulCount} jiwa`,
        isObligatory: input.soulCount > 0,
        zakatDue,
        explanation: `Kewajiban zakat fitrah untuk ${input.soulCount} jiwa sebesar 2,5 kg beras per orang.`,
      };
    }
  }
}

export function formatRupiah(amount: number): string {
  return new Intl.NumberFormat('id-ID', {
    style: 'currency',
    currency: 'IDR',
    maximumFractionDigits: 0,
  }).format(amount);
}
