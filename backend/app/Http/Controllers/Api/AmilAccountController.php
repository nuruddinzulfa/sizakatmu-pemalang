<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\User;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Hash;

class AmilAccountController extends Controller
{
    public function index(): JsonResponse
    {
        $accounts = User::whereIn('role', ['admin', 'amil'])
            ->withCount(['distributions as distributions_count' => fn ($q) => $q->where('status', 'distributed')])
            ->withSum(['distributions as total_disbursed' => fn ($q) => $q->where('status', 'distributed')], 'amount')
            ->orderByRaw("CASE WHEN role = 'admin' THEN 0 ELSE 1 END")
            ->orderBy('name')
            ->get()
            ->map(fn (User $u) => [
                'id' => $u->id,
                'name' => $u->name,
                'email' => $u->email,
                'role' => $u->role,
                'distributionsCount' => (int) $u->distributions_count,
                'totalDisbursed' => (int) ($u->total_disbursed ?? 0),
                'createdAt' => $u->created_at?->timezone('Asia/Jakarta')->format('d M Y') ?? '',
            ])
            ->values();

        return response()->json([
            'status' => 'ok',
            'data' => $accounts,
        ]);
    }

    public function store(Request $request): JsonResponse
    {
        $validated = $request->validate([
            'name' => 'required|string|min:3|max:120',
            'email' => 'required|email|max:150|unique:users,email',
            'password' => 'required|string|min:6|max:100',
        ]);

        $amil = User::create([
            'name' => trim($validated['name']),
            'email' => strtolower(trim($validated['email'])),
            'role' => 'amil',
            'password' => Hash::make($validated['password']),
        ]);

        return response()->json([
            'status' => 'ok',
            'message' => sprintf('Akun Amil Lapangan "%s" berhasil dibuat dan siap digunakan login.', $amil->name),
            'data' => [
                'id' => $amil->id,
                'name' => $amil->name,
                'email' => $amil->email,
                'role' => $amil->role,
                'distributionsCount' => 0,
                'totalDisbursed' => 0,
                'createdAt' => $amil->created_at?->timezone('Asia/Jakarta')->format('d M Y') ?? '',
            ],
        ], 201);
    }

    public function destroy(Request $request, User $user): JsonResponse
    {
        if ($user->id === $request->user()?->id || $user->role !== 'amil') {
            return response()->json([
                'status' => 'forbidden',
                'message' => 'Hanya akun ber-peran Amil Lapangan yang dapat dihapus dari menu ini.',
            ], 403);
        }

        if ($user->distributions()->exists()) {
            return response()->json([
                'status' => 'error',
                'message' => 'Akun amil ini memiliki riwayat penyaluran terverifikasi sehingga tidak dapat dihapus demi menjaga jejak audit.',
            ], 422);
        }

        $deletedName = $user->name;
        $user->delete();

        return response()->json([
            'status' => 'ok',
            'message' => sprintf('Akun Amil "%s" berhasil dihapus.', $deletedName),
        ]);
    }
}
