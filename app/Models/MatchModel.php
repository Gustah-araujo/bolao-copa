<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Builder;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;

class MatchModel extends Model
{
    public $incrementing = false;

    protected $table = 'matches';

    protected $keyType = 'string';

    protected $fillable = [
        'id',
        'home_team_id',
        'away_team_id',
        'match_date',
        'status',
        'home_score',
        'away_score',
        'home_score_ht',
        'away_score_ht',
        'round',
        'group_letter',
        'venue_name',
        'venue_city',
    ];

    protected function casts(): array
    {
        return [
            'match_date' => 'datetime',
        ];
    }

    public function homeTeam(): BelongsTo
    {
        return $this->belongsTo(Team::class, 'home_team_id');
    }

    public function awayTeam(): BelongsTo
    {
        return $this->belongsTo(Team::class, 'away_team_id');
    }

    public function guesses(): HasMany
    {
        return $this->hasMany(Guess::class, 'match_id');
    }

    public function scopeUpcoming(Builder $query): void
    {
        $query->whereIn('status', ['NS', 'TBD']);
    }
}
