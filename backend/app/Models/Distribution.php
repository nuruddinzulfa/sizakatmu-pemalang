<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class Distribution extends Model
{
    protected $fillable = [
        'batch_id',
        'mustahik_id',
        'amil_id',
        'amount',
        'proof_photo_url',
        'field_note',
        'status',
        'distributed_at',
    ];

    protected $casts = [
        'distributed_at' => 'datetime',
    ];

    public function batch(): BelongsTo
    {
        return $this->belongsTo(DistributionBatch::class, 'batch_id');
    }

    public function mustahik(): BelongsTo
    {
        return $this->belongsTo(Mustahik::class);
    }

    public function amil(): BelongsTo
    {
        return $this->belongsTo(User::class, 'amil_id');
    }
}
