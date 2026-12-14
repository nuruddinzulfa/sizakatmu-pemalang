<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\HasMany;

class District extends Model
{
    protected $fillable = [
        'slug',
        'name',
        'sub_region',
        'base_mustahik_count',
        'base_disbursed_amount',
        'base_muzakki_count',
        'allocation_share',
        'priority_star',
        'lead_program',
        'ashnaf_breakdown',
    ];

    protected $casts = [
        'priority_star' => 'boolean',
    ];

    public function mustahiks(): HasMany
    {
        return $this->hasMany(Mustahik::class);
    }

    public function zakatTransactions(): HasMany
    {
        return $this->hasMany(ZakatTransaction::class);
    }
}
