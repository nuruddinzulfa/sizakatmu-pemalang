<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasOne;

class ZakatTransaction extends Model
{
    protected $fillable = [
        'user_id',
        'district_id',
        'order_id',
        'muzakki_name',
        'zakat_type',
        'amount',
        'payment_method',
        'payment_status',
        'distribution_status',
        'allocated_to',
        'paid_at',
    ];

    protected $casts = [
        'paid_at' => 'datetime',
    ];

    public function district(): BelongsTo
    {
        return $this->belongsTo(District::class);
    }

    public function bszCertificate(): HasOne
    {
        return $this->hasOne(BszCertificate::class);
    }
}
