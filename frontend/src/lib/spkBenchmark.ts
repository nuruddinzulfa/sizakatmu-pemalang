export const UMK_PEMALANG_2026 = 2433254;
export const POVERTY_LINE_PER_CAPITA_2025 = 530254;
export const PEMALANG_BENCHMARK_LABEL =
  'UMK Kab. Pemalang 2026 (SK Gubernur Jateng) & Garis Kemiskinan BPS 2025';

export type EligibilityLevel = 'priority' | 'eligible' | 'info' | 'warning';

export interface RegionalEvaluation {
  c1Tier: number;
  umkRatioPct: number;
  incomePerCapita: number;
  eligibilityStatus: string;
  eligibilityLevel: EligibilityLevel;
}

export const resolveC1Tier = (income: number): number => {
  const ratio = Math.max(0, income) / UMK_PEMALANG_2026;
  if (ratio <= 0.25) return 1;
  if (ratio <= 0.5) return 2;
  if (ratio <= 0.75) return 3;
  if (ratio <= 1.0) return 4;
  return 5;
};

export const evaluateRegionalBenchmark = (
  income: number,
  dependents: number,
  ashnaf: string
): RegionalEvaluation => {
  const safeIncome = Math.max(0, income);
  const safeDeps = Math.max(1, dependents);
  const c1Tier = resolveC1Tier(safeIncome);
  const umkRatioPct = Math.round((safeIncome / UMK_PEMALANG_2026) * 1000) / 10;
  const incomePerCapita = Math.round(safeIncome / safeDeps);
  const isPovertyAshnaf = ashnaf === 'Fakir' || ashnaf === 'Miskin';

  if (safeIncome > UMK_PEMALANG_2026) {
    return isPovertyAshnaf
      ? {
          c1Tier,
          umkRatioPct,
          incomePerCapita,
          eligibilityStatus: 'Di Atas UMK · Perlu Verifikasi',
          eligibilityLevel: 'warning',
        }
      : {
          c1Tier,
          umkRatioPct,
          incomePerCapita,
          eligibilityStatus: 'Pengecualian 8 Ashnaf',
          eligibilityLevel: 'info',
        };
  }

  if (incomePerCapita <= POVERTY_LINE_PER_CAPITA_2025 || safeIncome <= UMK_PEMALANG_2026 * 0.25) {
    return {
      c1Tier,
      umkRatioPct,
      incomePerCapita,
      eligibilityStatus: 'Sangat Layak (Di Bawah GK)',
      eligibilityLevel: 'priority',
    };
  }

  return {
    c1Tier,
    umkRatioPct,
    incomePerCapita,
    eligibilityStatus: 'Layak (Di Bawah UMK)',
    eligibilityLevel: 'eligible',
  };
};
