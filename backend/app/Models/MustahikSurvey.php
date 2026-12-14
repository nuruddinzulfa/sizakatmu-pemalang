<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class MustahikSurvey extends Model
{
    protected $fillable = [
        'mustahik_id',
        'surveyor_id',
        'c1_income',
        'c2_dependents',
        'c3_house',
        'c4_vulnerable',
        'c5_urgency',
        'saw_score',
        'rank_position',
        'surveyed_at',
    ];

    protected $casts = [
        'saw_score' => 'float',
        'surveyed_at' => 'datetime',
    ];

    public function mustahik(): BelongsTo
    {
        return $this->belongsTo(Mustahik::class);
    }
}
