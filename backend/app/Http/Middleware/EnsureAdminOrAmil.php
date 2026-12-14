<?php

namespace App\Http\Middleware;

use App\Models\User;
use Closure;
use Illuminate\Http\Request;
use Symfony\Component\HttpFoundation\Response;

class EnsureAdminOrAmil
{
    public function handle(Request $request, Closure $next): Response
    {
        $bearer = $request->bearerToken();
        if (! $bearer) {
            return response()->json([
                'status' => 'unauthorized',
                'message' => 'Akses ditolak. Silakan login sebagai Admin Zakat atau Amil Lapangan terlebih dahulu.',
            ], 401);
        }

        $hashed = hash('sha256', $bearer);
        $user = User::where('api_token', $hashed)->first();

        if (! $user || ! in_array($user->role, ['admin', 'amil'], true)) {
            return response()->json([
                'status' => 'forbidden',
                'message' => 'Token tidak valid atau akun Anda tidak memiliki hak akses Admin/Amil.',
            ], 401);
        }

        $request->setUserResolver(fn () => $user);

        return $next($request);
    }
}
