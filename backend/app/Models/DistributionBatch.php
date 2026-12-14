<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsToMany;
use Illuminate\Database\Eloquent\Relations\HasMany;

class DistributionBatch extends Model
{
    protected $fillable = [
        'batch_code',
        'title',
        'total_amount',
        'status',
    ];

    public function distributions(): HasMany
    {
        return $this->hasMany(Distribution::class, 'batch_id');
    }

    public function zakatTransactions(): BelongsToMany
    {
        return $this->belongsToMany(ZakatTransaction::class, 'batch_zakat_transaction');
    }
}
