<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class SpkCriterion extends Model
{
    protected $table = 'spk_criteria';

    protected $fillable = [
        'code',
        'name',
        'type',
        'weight',
        'description',
    ];
}
