<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\District;
use App\Models\Mustahik;
use App\Models\MustahikSurvey;
use App\Models\SpkCriterion;
use App\Services\SawEngineService;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class SpkSawController extends Controller
{
    public function __construct(private readonly SawEngineService $sawEngine) {}

    public function evaluate(Request $request): JsonResponse
    {
        $override = null;
        if ($request->hasAny(['c1', 'c2', 'c3', 'c4', 'c5'])) {
            $override = [
                'c1' => (float) $request->query('c1', 30),
                'c2' => (float) $request->query('c2', 20),
                'c3' => (float) $request->query('c3', 20),
                'c4' => (float) $request->query('c4', 15),
                'c5' => (float) $request->query('c5', 15),
            ];
        }

        $result = $this->sawEngine->evaluate($override, $override === null);

        return response()->json([
            'status' => 'ok',
            'data' => $result,
        ]);
    }

    public function updateCriteria(Request $request): JsonResponse
    {
        $validated = $request->validate([
            'c1' => 'required|integer|min:1|max:100',
            'c2' => 'required|integer|min:1|max:100',
            'c3' => 'required|integer|min:1|max:100',
            'c4' => 'required|integer|min:1|max:100',
            'c5' => 'required|integer|min:1|max:100',
        ]);

        foreach (['C1' => 'c1', 'C2' => 'c2', 'C3' => 'c3', 'C4' => 'c4', 'C5' => 'c5'] as $code => $key) {
            SpkCriterion::where('code', $code)->update(['weight' => $validated[$key]]);
        }

        $evaluation = $this->sawEngine->evaluate(null, true);

        return response()->json([
            'status' => 'ok',
            'message' => 'Bobot kriteria SPK SAW berhasil diperbarui.',
            'data' => $evaluation,
        ]);
    }

    public function storeMustahik(Request $request): JsonResponse
    {
        $validated = $request->validate([
            'full_name' => 'required|string|max:120',
            'district_slug' => 'required|string|exists:districts,slug',
            'ashnaf_category' => 'required|in:' . implode(',', Mustahik::VALID_ASHNAF),
            'recommended_grant' => 'required|integer|min:100000',
            'c1_income' => 'required|integer|min:1',
            'c2_dependents' => 'required|integer|min:1|max:20',
            'c3_house' => 'required|integer|min:1|max:5',
            'c4_vulnerable' => 'required|integer|min:1|max:5',
            'c5_urgency' => 'required|integer|min:1|max:5',
        ]);

        $district = District::where('slug', $validated['district_slug'])->firstOrFail();

        $nextNum = (Mustahik::max('id') ?? 0) + 1;
        $nextCode = sprintf('MST-%03d', $nextNum);
        while (Mustahik::where('code', $nextCode)->exists()) {
            $nextNum++;
            $nextCode = sprintf('MST-%03d', $nextNum);
        }

        $mustahik = Mustahik::create([
            'code' => $nextCode,
            'district_id' => $district->id,
            'full_name' => $validated['full_name'],
            'ashnaf_category' => $validated['ashnaf_category'],
            'recommended_grant' => $validated['recommended_grant'],
            'status' => 'Siap Salur',
        ]);

        MustahikSurvey::create([
            'mustahik_id' => $mustahik->id,
            'c1_income' => $validated['c1_income'],
            'c2_dependents' => $validated['c2_dependents'],
            'c3_house' => $validated['c3_house'],
            'c4_vulnerable' => $validated['c4_vulnerable'],
            'c5_urgency' => $validated['c5_urgency'],
            'surveyed_at' => now(),
        ]);

        $evaluation = $this->sawEngine->evaluate(null, true);

        return response()->json([
            'status' => 'ok',
            'message' => 'Calon mustahik berhasil ditambahkan dan langsung masuk pemeringkatan SPK SAW.',
            'data' => [
                'mustahik' => $mustahik,
                'spk' => $evaluation,
            ],
        ], 201);
    }

    public function updateMustahik(Request $request, string $code): JsonResponse
    {
        $mustahik = Mustahik::where('code', $code)->orWhere('id', $code)->firstOrFail();

        $validated = $request->validate([
            'full_name' => 'required|string|max:120',
            'district_slug' => 'required|string|exists:districts,slug',
            'ashnaf_category' => 'required|in:' . implode(',', Mustahik::VALID_ASHNAF),
            'recommended_grant' => 'required|integer|min:100000',
            'c1_income' => 'required|integer|min:1',
            'c2_dependents' => 'required|integer|min:1|max:20',
            'c3_house' => 'required|integer|min:1|max:5',
            'c4_vulnerable' => 'required|integer|min:1|max:5',
            'c5_urgency' => 'required|integer|min:1|max:5',
        ]);

        $district = District::where('slug', $validated['district_slug'])->firstOrFail();

        $mustahik->update([
            'district_id' => $district->id,
            'full_name' => $validated['full_name'],
            'ashnaf_category' => $validated['ashnaf_category'],
            'recommended_grant' => $validated['recommended_grant'],
        ]);

        MustahikSurvey::updateOrCreate(
            ['mustahik_id' => $mustahik->id],
            [
                'c1_income' => $validated['c1_income'],
                'c2_dependents' => $validated['c2_dependents'],
                'c3_house' => $validated['c3_house'],
                'c4_vulnerable' => $validated['c4_vulnerable'],
                'c5_urgency' => $validated['c5_urgency'],
                'surveyed_at' => now(),
            ]
        );

        $evaluation = $this->sawEngine->evaluate(null, true);

        return response()->json([
            'status' => 'ok',
            'message' => 'Data mustahik & nilai survei SPK SAW berhasil diperbarui.',
            'data' => [
                'mustahik' => $mustahik->fresh(),
                'spk' => $evaluation,
            ],
        ]);
    }

    public function destroyMustahik(string $code): JsonResponse
    {
        $mustahik = Mustahik::where('code', $code)->orWhere('id', $code)->firstOrFail();
        $name = $mustahik->full_name;
        $mustahik->delete();

        $evaluation = $this->sawEngine->evaluate(null, true);

        return response()->json([
            'status' => 'ok',
            'message' => "Data mustahik {$name} berhasil dihapus dan peringkat SAW diperbarui.",
            'data' => [
                'spk' => $evaluation,
            ],
        ]);
    }
}
