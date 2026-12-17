<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\DistributionStory;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Storage;

class StoryController extends Controller
{
    private function formatStory(DistributionStory $story): array
    {
        $imageUrl = $story->image_url;
        if (str_starts_with($imageUrl, '/storage/')) {
            $imageUrl = url($imageUrl);
        }

        return [
            'id' => $story->id,
            'code' => $story->code,
            'ashnaf' => $story->ashnaf,
            'region' => $story->region,
            'amount' => $story->amount_label,
            'title' => $story->title,
            'description' => $story->description,
            'fieldNote' => $story->field_note,
            'beneficiariesCount' => $story->beneficiaries_count,
            'targetSubRegion' => $story->target_sub_region,
            'image' => $imageUrl,
            'fallbackBg' => '#241A14',
        ];
    }

    public function index(): JsonResponse
    {
        $stories = DistributionStory::orderBy('sort_order')
            ->orderByDesc('id')
            ->get()
            ->map(fn (DistributionStory $s) => $this->formatStory($s))
            ->values();

        return response()->json([
            'status' => 'ok',
            'data' => $stories,
        ]);
    }

    public function store(Request $request): JsonResponse
    {
        $validated = $request->validate([
            'ashnaf' => 'required|string|max:120',
            'region' => 'required|string|max:120',
            'amount_label' => 'required|string|max:60',
            'title' => 'required|string|max:180',
            'description' => 'required|string|max:800',
            'field_note' => 'nullable|string|max:1000',
            'beneficiaries_count' => 'required|string|max:120',
            'target_sub_region' => 'required|in:Timur,Tengah,Selatan',
            'image_url' => 'nullable|string|max:500',
            'image_file' => 'nullable|image|max:5120',
        ]);

        $imagePath = $validated['image_url'] ?? '/assets/images/lazismu-penyerahan-program.jpg';
        if ($request->hasFile('image_file')) {
            $stored = $request->file('image_file')->store('stories', 'public');
            $imagePath = '/storage/' . $stored;
        }

        $nextNumber = DistributionStory::count() + 1;
        $story = DistributionStory::create([
            'code' => str_pad((string) $nextNumber, 2, '0', STR_PAD_LEFT),
            'ashnaf' => $validated['ashnaf'],
            'region' => $validated['region'],
            'amount_label' => $validated['amount_label'],
            'title' => $validated['title'],
            'description' => $validated['description'],
            'field_note' => $validated['field_note'] ?: $validated['description'],
            'beneficiaries_count' => $validated['beneficiaries_count'],
            'target_sub_region' => $validated['target_sub_region'],
            'image_url' => $imagePath,
            'sort_order' => $nextNumber,
        ]);

        return response()->json([
            'status' => 'ok',
            'message' => 'Dokumentasi penyaluran berhasil ditambahkan.',
            'data' => $this->formatStory($story),
        ], 201);
    }

    public function update(Request $request, DistributionStory $story): JsonResponse
    {
        $validated = $request->validate([
            'ashnaf' => 'sometimes|required|string|max:120',
            'region' => 'sometimes|required|string|max:120',
            'amount_label' => 'sometimes|required|string|max:60',
            'title' => 'sometimes|required|string|max:180',
            'description' => 'sometimes|required|string|max:800',
            'field_note' => 'nullable|string|max:1000',
            'beneficiaries_count' => 'sometimes|required|string|max:120',
            'target_sub_region' => 'sometimes|required|in:Timur,Tengah,Selatan',
            'image_url' => 'nullable|string|max:500',
            'image_file' => 'nullable|image|max:5120',
        ]);

        if ($request->hasFile('image_file')) {
            if (str_starts_with($story->image_url, '/storage/')) {
                Storage::disk('public')->delete(str_replace('/storage/', '', $story->image_url));
            }
            $stored = $request->file('image_file')->store('stories', 'public');
            $validated['image_url'] = '/storage/' . $stored;
        }

        unset($validated['image_file']);
        $story->update($validated);

        return response()->json([
            'status' => 'ok',
            'message' => 'Dokumentasi penyaluran berhasil diperbarui.',
            'data' => $this->formatStory($story->fresh()),
        ]);
    }

    public function destroy(DistributionStory $story): JsonResponse
    {
        if (str_starts_with($story->image_url, '/storage/')) {
            Storage::disk('public')->delete(str_replace('/storage/', '', $story->image_url));
        }

        $story->delete();

        return response()->json([
            'status' => 'ok',
            'message' => 'Dokumentasi penyaluran berhasil dihapus.',
        ]);
    }
}
