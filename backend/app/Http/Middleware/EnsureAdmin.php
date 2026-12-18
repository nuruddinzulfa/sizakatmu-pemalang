<?php

namespace App\Http\Middleware;

use App\Models\User;
use Closure;
use Illuminate\Http\Request;
use Symfony\Component\HttpFoundation\Response;

class EnsureAdmin
{
    public function handle(Request $request, Closure $next): Response
    {
        $bearer = $request->bearerToken();
        if (! $bearer) {
            return response()->json([
                'status' => 'unauthorized',
                'message' => 'Akses ditolak. Silakan login sebagai Admin Zakat terlebih dahulu.',
            ], 401);
        }

        $hashed = hash('sha256', $bearer);
        $user = User::where('api_token', $hashed)->first();

        if (! $user) {
            return response()->json([
                'status' => 'unauthorized',
                'message' => 'Token autentikasi tidak valid.',
            ], 401);
        }

        if ($user->role !== 'admin') {
            return response()->json([
                'status' => 'forbidden',
                'message' => 'Akses khusus Admin Zakat. Pengelolaan akun petugas hanya dapat dilakukan oleh Admin Utama.',
            ], 403);
        }

        $request->setUserResolver(fn () => $user);

        return $next($request);
    }
}
