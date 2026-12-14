<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class BszCertificate extends Model
{
    protected $fillable = [
        'zakat_transaction_id',
        'serial_number',
        'qr_hash',
        'issued_at',
    ];

    protected $casts = [
        'issued_at' => 'datetime',
    ];

    public function transaction(): BelongsTo
    {
        return $this->belongsTo(ZakatTransaction::class, 'zakat_transaction_id');
    }
}
