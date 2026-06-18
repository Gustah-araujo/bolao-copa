<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class Player extends Model
{
    public $incrementing = false;

    protected $keyType = 'string';

    protected $fillable = [
        'id',
        'team_id',
        'name',
        'number',
        'position',
        'age',
    ];

    public function team(): BelongsTo
    {
        return $this->belongsTo(Team::class);
    }
}
