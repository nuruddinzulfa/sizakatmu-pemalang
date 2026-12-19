<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\BszCertificate;
use App\Models\District;
use App\Models\User;
use App\Models\ZakatTransaction;
use App\Services\BszCertificateService;
use App\Services\ZakatCalculatorService;
use Barryvdh\DomPDF\Facade\Pdf;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Str;
use App\Services\GoldPriceService;

class ZakatController extends Controller
{
    
    public function __construct(
        private readonly ZakatCalculatorService $calculator,
        private readonly GoldPriceService $goldPrice,
        private readonly BszCertificateService $bszService
    ) {}

 public function calculate(Request $request): JsonResponse
{
    $validated = $request->validate([
        'zakat_type' => 'required|in:profesi,maal,perdagangan,pertanian,fitrah',
        'monthly_salary' => 'nullable|integer|min:0',
        'monthly_bonus' => 'nullable|integer|min:0',
        'monthly_needs' => 'nullable|integer|min:0',
        'savings_asset' => 'nullable|integer|min:0',
        'gold_asset' => 'nullable|integer|min:0',
        'due_debt' => 'nullable|integer|min:0',
        'business_capital' => 'nullable|integer|min:0',
        'business_profit' => 'nullable|integer|min:0',
        'business_debt' => 'nullable|integer|min:0',
        'harvest_kg' => 'nullable|integer|min:0',
        'irrigation_type' => 'nullable|in:irigasi,tadah_hujan',
        'gabah_price_per_kg' => 'nullable|integer|min:0',
        'family_members' => 'nullable|integer|min:1',
        'rice_grade' => 'nullable|in:medium,premium',
    ]);

    $type = $validated['zakat_type'];

    $goldData = null;

    if (in_array($type, ['profesi', 'maal', 'perdagangan'], true)) {
        $goldData = $this->goldPrice->getCurrentPrice();

        $validated['gold_price_per_gram'] =
            $goldData['price_per_gram'];
    }

    $result = $this->calculator->calculate($type, $validated);

    $result['gold_price'] = $goldData;

    return response()->json([
        'status' => 'ok',
        'data' => $result,
    ]);
}

    public function checkout(Request $request): JsonResponse
    {
        $validated = $request->validate([
            'muzakki_name' => 'required|string|max:120',
            'district_slug' => 'required|string|exists:districts,slug',
            'zakat_type' => 'required|in:profesi,maal,perdagangan,pertanian,fitrah',
            'amount' => 'required|integer|min:10000',
            'payment_method' => 'nullable|string|max:80',
            'simulate_paid' => 'nullable|boolean',
        ]);

        $district = District::where('slug', $validated['district_slug'])->firstOrFail();
        $isPaid = (bool) ($validated['simulate_paid'] ?? true);

        // Attach logged-in user automatically if Bearer token is present
        $userId = null;
        if ($bearer = $request->bearerToken()) {
            $userId = User::where('api_token', hash('sha256', $bearer))->value('id');
        }

        $transaction = ZakatTransaction::create([
            'user_id' => $userId,
            'district_id' => $district->id,
            'order_id' => 'ZKT-PML-' . now()->format('Ymd') . '-' . strtoupper(Str::random(5)),
            'muzakki_name' => $validated['muzakki_name'],
            'zakat_type' => $validated['zakat_type'],
            'amount' => $validated['amount'],
            'payment_method' => $validated['payment_method'] ?? 'QRIS Lazismu Pemalang (Expo Simulator)',
            'payment_status' => $isPaid ? 'paid' : 'pending',
            'distribution_status' => 'collected',
            'allocated_to' => 'Dana terhimpun siap dialokasikan sesuai SPK SAW',
            'paid_at' => $isPaid ? now() : null,
        ]);

        $certificate = $isPaid
            ? $this->bszService->issueForTransaction($transaction)
            : null;

        $certificate?->load('transaction.district');

        return response()->json([
            'status' => 'ok',
            'message' => $isPaid
                ? 'Pembayaran zakat terkonfirmasi dan Bukti Setor Zakat (BSZ) resmi telah diterbitkan.'
                : 'Transaksi zakat dibuat, menunggu pembayaran.',
            'data' => [
                'transaction' => $transaction,
                'bsz' => $certificate ? $this->bszService->formatRecord($certificate) : null,
            ],
        ], 201);
    }

    /**
     * Private Muzakki Portal endpoint: returns only the logged-in muzakki's own transactions
     * (or all transactions if logged in as admin/amil).
     */
    public function transactions(Request $request): JsonResponse
    {
        $user = $request->user();

        $query = BszCertificate::with('transaction.district')->latest('issued_at');

        if ($user && $user->role === 'muzakki') {
            $query->whereHas('transaction', fn ($q) => $q->where('user_id', $user->id));
        }

        $records = $query->get()
            ->map(fn (BszCertificate $cert) => $this->bszService->formatRecord($cert))
            ->values();

        return response()->json([
            'status' => 'ok',
            'data' => $records,
        ]);
    }

    public function verifyBsz(string $serial): JsonResponse
    {
        $certificate = BszCertificate::with('transaction.district')
            ->whereRaw('UPPER(serial_number) = ?', [strtoupper(trim($serial))])
            ->first();

        if (! $certificate) {
            return response()->json([
                'status' => 'not_found',
                'valid' => false,
                'message' => 'Nomor seri BSZ tidak ditemukan dalam basis data Lazismu Kabupaten Pemalang.',
            ], 404);
        }

        return response()->json([
            'status' => 'ok',
            'valid' => true,
            'data' => $this->bszService->formatRecord($certificate),
        ]);
    }

    public function downloadBszPdf(string $serial)
    {
        $certificate = BszCertificate::with('transaction.district')
            ->whereRaw('UPPER(serial_number) = ?', [strtoupper(trim($serial))])
            ->firstOrFail();

        $record = $this->bszService->formatRecord($certificate);
        $qrDataUri = $this->bszService->buildSvgMatrixDataUri($certificate->serial_number);

        $pdf = Pdf::loadView('pdf.bsz', [
            'record' => $record,
            'qrDataUri' => $qrDataUri,
        ])->setPaper('a5', 'landscape');

        return $pdf->download($certificate->serial_number . '.pdf');
    }
}
