<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class DistributionStory extends Model
{
    protected $fillable = [
        'code',
        'ashnaf',
        'region',
        'amount_label',
        'title',
        'description',
        'field_note',
        'beneficiaries_count',
        'target_sub_region',
        'image_url',
        'sort_order',
    ];
}
