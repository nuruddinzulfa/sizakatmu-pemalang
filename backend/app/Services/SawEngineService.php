<?php

namespace App\Services;

use App\Models\Mustahik;
use App\Models\SpkCriterion;
use Illuminate\Support\Collection;

class SawEngineService
{
    public const UMK_PEMALANG_2026 = 2433254;
    public const POVERTY_LINE_PER_CAPITA_2025 = 530254;
    public const REFERENCE_LABEL = 'UMK Kab. Pemalang 2026 (SK Gubernur Jateng) & Garis Kemiskinan BPS 2025';

    /**
     * Map monthly household income to a calibrated 1-5 cost tier based on Pemalang UMK 2026.
     * Supports Rp 0 income cleanly without division-by-zero or outlier distortion.
     */
    public static function resolveC1Tier(int $income): int
    {
        $ratio = max(0, $income) / self::UMK_PEMALANG_2026;

        if ($ratio <= 0.25) {
            return 1;
        }
        if ($ratio <= 0.50) {
            return 2;
        }
        if ($ratio <= 0.75) {
            return 3;
        }
        if ($ratio <= 1.00) {
            return 4;
        }

        return 5;
    }

    /**
     * Evaluate non-blocking regional eligibility status based on Pemalang UMK, BPS poverty line, and 8 Ashnaf.
     *
     * @return array{status: string, level: string}
     */
    public static function resolveEligibility(int $income, int $dependents, string $ashnaf): array
    {
        $safeIncome = max(0, $income);
        $perCapita = $safeIncome / max(1, $dependents);
        $isPovertyAshnaf = in_array($ashnaf, ['Fakir', 'Miskin'], true);

        if ($safeIncome > self::UMK_PEMALANG_2026) {
            if ($isPovertyAshnaf) {
                return [
                    'status' => 'Di Atas UMK · Perlu Verifikasi',
                    'level' => 'warning',
                ];
            }

            return [
                'status' => 'Pengecualian 8 Ashnaf',
                'level' => 'info',
            ];
        }

        if ($perCapita <= self::POVERTY_LINE_PER_CAPITA_2025 || $safeIncome <= (self::UMK_PEMALANG_2026 * 0.25)) {
            return [
                'status' => 'Sangat Layak (Di Bawah GK)',
                'level' => 'priority',
            ];
        }

        return [
            'status' => 'Layak (Di Bawah UMK)',
            'level' => 'eligible',
        ];
    }

    /**
     * Evaluate all mustahik candidates using 2-Stage Regional Benchmark + Simple Additive Weighting (SAW).
     *
     * @param  array<string, float|int>|null  $overrideWeights
     * @return array<string, mixed>
     */
    public function evaluate(?array $overrideWeights = null, bool $persistScores = false): array
    {
        $criteria = SpkCriterion::orderBy('code')->get()->keyBy('code');

        $rawWeights = [
            'c1' => (float) ($overrideWeights['c1'] ?? $criteria['C1']->weight ?? 30),
            'c2' => (float) ($overrideWeights['c2'] ?? $criteria['C2']->weight ?? 20),
            'c3' => (float) ($overrideWeights['c3'] ?? $criteria['C3']->weight ?? 20),
            'c4' => (float) ($overrideWeights['c4'] ?? $criteria['C4']->weight ?? 15),
            'c5' => (float) ($overrideWeights['c5'] ?? $criteria['C5']->weight ?? 15),
        ];

        $totalWeight = array_sum($rawWeights);
        if ($totalWeight <= 0) {
            $totalWeight = 100.0;
        }

        $normalizedWeights = [
            'c1' => round($rawWeights['c1'] / $totalWeight, 4),
            'c2' => round($rawWeights['c2'] / $totalWeight, 4),
            'c3' => round($rawWeights['c3'] / $totalWeight, 4),
            'c4' => round($rawWeights['c4'] / $totalWeight, 4),
            'c5' => round($rawWeights['c5'] / $totalWeight, 4),
        ];

        $benchmark = [
            'umkAmount' => self::UMK_PEMALANG_2026,
            'povertyLinePerCapita' => self::POVERTY_LINE_PER_CAPITA_2025,
            'referenceLabel' => self::REFERENCE_LABEL,
        ];

        /** @var Collection<int, Mustahik> $mustahiks */
        $mustahiks = Mustahik::with(['district', 'latestSurvey'])
            ->where('status', '!=', 'Ditolak')
            ->get()
            ->filter(fn (Mustahik $m) => $m->latestSurvey !== null)
            ->values();

        if ($mustahiks->isEmpty()) {
            return [
                'benchmark' => $benchmark,
                'raw_weights' => $rawWeights,
                'normalized_weights' => $normalizedWeights,
                'extremes' => null,
                'ranked' => [],
            ];
        }

        $minC1Tier = max(1, (float) $mustahiks->min(fn (Mustahik $m) => self::resolveC1Tier((int) $m->latestSurvey->c1_income)));
        $maxC2 = max(1, (float) $mustahiks->max(fn (Mustahik $m) => $m->latestSurvey->c2_dependents));
        $minC3 = max(1, (float) $mustahiks->min(fn (Mustahik $m) => $m->latestSurvey->c3_house));
        $maxC4 = max(1, (float) $mustahiks->max(fn (Mustahik $m) => $m->latestSurvey->c4_vulnerable));
        $maxC5 = max(1, (float) $mustahiks->max(fn (Mustahik $m) => $m->latestSurvey->c5_urgency));

        $evaluated = $mustahiks->map(function (Mustahik $m) use (
            $minC1Tier,
            $maxC2,
            $minC3,
            $maxC4,
            $maxC5,
            $normalizedWeights
        ) {
            $s = $m->latestSurvey;
            $income = max(0, (int) $s->c1_income);
            $dependents = max(1, (int) $s->c2_dependents);
            $c1Tier = self::resolveC1Tier($income);
            $umkRatioPct = round(($income / self::UMK_PEMALANG_2026) * 100, 1);
            $incomePerCapita = (int) round($income / $dependents);
            $eligibility = self::resolveEligibility($income, $dependents, (string) $m->ashnaf_category);

            $r1 = $minC1Tier / $c1Tier;
            $r2 = (float) $s->c2_dependents / $maxC2;
            $r3 = $minC3 / max(1, (float) $s->c3_house);
            $r4 = (float) $s->c4_vulnerable / $maxC4;
            $r5 = (float) $s->c5_urgency / $maxC5;

            $preferenceV =
                ($normalizedWeights['c1'] * $r1) +
                ($normalizedWeights['c2'] * $r2) +
                ($normalizedWeights['c3'] * $r3) +
                ($normalizedWeights['c4'] * $r4) +
                ($normalizedWeights['c5'] * $r5);

            return [
                'mustahik_model' => $m,
                'survey_model' => $s,
                'id' => $m->code,
                'db_id' => $m->id,
                'name' => $m->full_name,
                'districtId' => $m->district?->slug ?? '',
                'districtName' => $m->district?->name ?? '',
                'ashnaf' => $m->ashnaf_category,
                'c1_income' => $income,
                'c1Tier' => $c1Tier,
                'umkRatioPct' => $umkRatioPct,
                'incomePerCapita' => $incomePerCapita,
                'eligibilityStatus' => $eligibility['status'],
                'eligibilityLevel' => $eligibility['level'],
                'c2_dependents' => (int) $s->c2_dependents,
                'c3_house' => (int) $s->c3_house,
                'c4_vulnerable' => (int) $s->c4_vulnerable,
                'c5_urgency' => (int) $s->c5_urgency,
                'recommendedGrant' => (int) $m->recommended_grant,
                'status' => $m->status,
                'disbursedNote' => $m->disbursed_note ?? '',
                'r' => [
                    'r1' => round($r1, 4),
                    'r2' => round($r2, 4),
                    'r3' => round($r3, 4),
                    'r4' => round($r4, 4),
                    'r5' => round($r5, 4),
                ],
                'preferenceV' => round($preferenceV, 4),
            ];
        })
            ->sortByDesc('preferenceV')
            ->values();

        $ranked = $evaluated->map(function (array $row, int $idx) use ($persistScores) {
            $rank = $idx + 1;
            if ($persistScores) {
                $row['survey_model']->update([
                    'saw_score' => $row['preferenceV'],
                    'rank_position' => $rank,
                ]);
            }
            unset($row['mustahik_model'], $row['survey_model']);
            $row['rank'] = $rank;

            return $row;
        })->all();

        return [
            'benchmark' => $benchmark,
            'raw_weights' => $rawWeights,
            'normalized_weights' => $normalizedWeights,
            'extremes' => [
                'min_c1_tier_cost' => $minC1Tier,
                'max_c2_benefit' => $maxC2,
                'min_c3_cost' => $minC3,
                'max_c4_benefit' => $maxC4,
                'max_c5_benefit' => $maxC5,
            ],
            'ranked' => $ranked,
        ];
    }
}
