<?php

namespace App\Services;

use App\Models\Mustahik;
use App\Models\SpkCriterion;
use Illuminate\Support\Collection;

class SawEngineService
{
    /**
     * Evaluate all mustahik candidates using Simple Additive Weighting (SAW).
     *
     * Steps:
     * 1. Decision Matrix (X): Raw survey scores C1..C5
     * 2. Normalization (R):
     *    - Cost (C1, C3): min(Xj) / Xij
     *    - Benefit (C2, C4, C5): Xij / max(Xj)
     * 3. Weighted Sum (V): sum(wj * rij) where sum(wj) = 1
     * 4. Ranking: Sort descending by V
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

        /** @var Collection<int, Mustahik> $mustahiks */
        $mustahiks = Mustahik::with(['district', 'latestSurvey'])
            ->where('status', '!=', 'Ditolak')
            ->get()
            ->filter(fn (Mustahik $m) => $m->latestSurvey !== null)
            ->values();

        if ($mustahiks->isEmpty()) {
            return [
                'raw_weights' => $rawWeights,
                'normalized_weights' => $normalizedWeights,
                'extremes' => null,
                'ranked' => [],
            ];
        }

        $minC1 = max(1, (float) $mustahiks->min(fn (Mustahik $m) => $m->latestSurvey->c1_income));
        $maxC2 = max(1, (float) $mustahiks->max(fn (Mustahik $m) => $m->latestSurvey->c2_dependents));
        $minC3 = max(1, (float) $mustahiks->min(fn (Mustahik $m) => $m->latestSurvey->c3_house));
        $maxC4 = max(1, (float) $mustahiks->max(fn (Mustahik $m) => $m->latestSurvey->c4_vulnerable));
        $maxC5 = max(1, (float) $mustahiks->max(fn (Mustahik $m) => $m->latestSurvey->c5_urgency));

        $evaluated = $mustahiks->map(function (Mustahik $m) use (
            $minC1,
            $maxC2,
            $minC3,
            $maxC4,
            $maxC5,
            $normalizedWeights
        ) {
            $s = $m->latestSurvey;

            // Step 2: Normalization R (Cost: min/x, Benefit: x/max)
            $r1 = $minC1 / max(1, (float) $s->c1_income);
            $r2 = (float) $s->c2_dependents / $maxC2;
            $r3 = $minC3 / max(1, (float) $s->c3_house);
            $r4 = (float) $s->c4_vulnerable / $maxC4;
            $r5 = (float) $s->c5_urgency / $maxC5;

            // Step 3: Preference Score V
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
                'c1_income' => (int) $s->c1_income,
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
            'raw_weights' => $rawWeights,
            'normalized_weights' => $normalizedWeights,
            'extremes' => [
                'min_c1_cost' => $minC1,
                'max_c2_benefit' => $maxC2,
                'min_c3_cost' => $minC3,
                'max_c4_benefit' => $maxC4,
                'max_c5_benefit' => $maxC5,
            ],
            'ranked' => $ranked,
        ];
    }
}
