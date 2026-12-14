import { type MustahikCandidate, SAW_CRITERIA } from '../data/pemalangData';

export type SawWeights = Record<'C1' | 'C2' | 'C3' | 'C4' | 'C5', number>;

export interface SawResultRow {
  candidate: MustahikCandidate;
  raw: Record<'C1' | 'C2' | 'C3' | 'C4' | 'C5', number>;
  normalized: Record<'C1' | 'C2' | 'C3' | 'C4' | 'C5', number>;
  preferenceScore: number; // 0..1
  rank: number;
}

export function calculateSawRanking(
  candidates: MustahikCandidate[],
  weightsPercent: SawWeights
): SawResultRow[] {
  if (candidates.length === 0) return [];

  const totalWeight = Object.values(weightsPercent).reduce((acc, val) => acc + val, 0) || 100;

  // Normalize weights so they always sum to 1.0 mathematically
  const w = {
    C1: weightsPercent.C1 / totalWeight,
    C2: weightsPercent.C2 / totalWeight,
    C3: weightsPercent.C3 / totalWeight,
    C4: weightsPercent.C4 / totalWeight,
    C5: weightsPercent.C5 / totalWeight,
  };

  // Find min for Cost criteria (C1, C3) and max for Benefit criteria (C2, C4, C5)
  const minC1 = Math.min(...candidates.map((c) => c.scores.C1));
  const maxC2 = Math.max(...candidates.map((c) => c.scores.C2));
  const minC3 = Math.min(...candidates.map((c) => c.scores.C3));
  const maxC4 = Math.max(...candidates.map((c) => c.scores.C4));
  const maxC5 = Math.max(...candidates.map((c) => c.scores.C5));

  const computed = candidates.map((candidate) => {
    const { C1, C2, C3, C4, C5 } = candidate.scores;

    // Cost: min / x_ij ; Benefit: x_ij / max
    const r1 = C1 > 0 ? minC1 / C1 : 0;
    const r2 = maxC2 > 0 ? C2 / maxC2 : 0;
    const r3 = C3 > 0 ? minC3 / C3 : 0;
    const r4 = maxC4 > 0 ? C4 / maxC4 : 0;
    const r5 = maxC5 > 0 ? C5 / maxC5 : 0;

    const preferenceScore =
      r1 * w.C1 + r2 * w.C2 + r3 * w.C3 + r4 * w.C4 + r5 * w.C5;

    return {
      candidate,
      raw: { C1, C2, C3, C4, C5 },
      normalized: {
        C1: Number(r1.toFixed(3)),
        C2: Number(r2.toFixed(3)),
        C3: Number(r3.toFixed(3)),
        C4: Number(r4.toFixed(3)),
        C5: Number(r5.toFixed(3)),
      },
      preferenceScore: Number(preferenceScore.toFixed(4)),
      rank: 0,
    };
  });

  // Sort descending by preferenceScore
  computed.sort((a, b) => b.preferenceScore - a.preferenceScore);

  return computed.map((row, idx) => ({
    ...row,
    rank: idx + 1,
  }));
}

export function getDefaultWeights(): SawWeights {
  return {
    C1: SAW_CRITERIA[0].defaultWeight,
    C2: SAW_CRITERIA[1].defaultWeight,
    C3: SAW_CRITERIA[2].defaultWeight,
    C4: SAW_CRITERIA[3].defaultWeight,
    C5: SAW_CRITERIA[4].defaultWeight,
  };
}
