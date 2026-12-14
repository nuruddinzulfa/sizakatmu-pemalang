<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;
use Illuminate\Database\Eloquent\Relations\HasOne;

class Mustahik extends Model
{
    public const VALID_ASHNAF = [
        'Fakir',
        'Miskin',
        'Amil',
        'Muallaf',
        'Riqab',
        'Gharimin',
        'Fisabilillah',
        'Ibnu Sabil',
    ];

    protected $fillable = [
        'code',
        'district_id',
        'full_name',
        'nik_masked',
        'ashnaf_category',
        'recommended_grant',
        'status',
        'disbursed_note',
    ];

    public function district(): BelongsTo
    {
        return $this->belongsTo(District::class);
    }

    public function latestSurvey(): HasOne
    {
        return $this->hasOne(MustahikSurvey::class)->latestOfMany();
    }

    public function surveys(): HasMany
    {
        return $this->hasMany(MustahikSurvey::class);
    }

    public function distributions(): HasMany
    {
        return $this->hasMany(Distribution::class);
    }
}
