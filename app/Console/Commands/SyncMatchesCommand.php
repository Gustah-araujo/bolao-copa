<?php

namespace App\Console\Commands;

use App\Models\MatchModel;
use App\Models\Team;
use App\Services\FootballDataService;
use App\Services\ScoringService;
use Illuminate\Console\Command;

class SyncMatchesCommand extends Command
{
    protected $signature = 'sync:matches';

    protected $description = 'Sync all World Cup 2026 matches from football-data.org and calculate scores for finished matches';

    public function __construct(
        private readonly FootballDataService $api,
        private readonly ScoringService $scoring,
    ) {
        parent::__construct();
    }

    public function handle(): int
    {
        $this->info('Fetching fixtures from API...');

        $fixtures = $this->api->getMatches();
        $matchCount = 0;
        $scoredCount = 0;

        $teams = Team::all()->keyBy('id');

        foreach ($fixtures as $f) {
            $homeTeamId = $f['homeTeam']['id'] ?? null;
            $awayTeamId = $f['awayTeam']['id'] ?? null;

            if (! $homeTeamId || ! $awayTeamId) {
                continue;
            }

            $stage = $f['stage'] ?? '';
            $matchday = $f['matchday'] ?? 1;
            $round = $stage.' - '.$matchday;

            $groupLetter = $this->resolveGroupLetter($f, $teams);

            $scoreFullTime = $f['score']['fullTime'] ?? [];
            $scoreHalfTime = $f['score']['halfTime'] ?? [];

            $homeScore = $scoreFullTime['home'] ?? null;
            $awayScore = $scoreFullTime['away'] ?? null;

            $match = MatchModel::updateOrCreate(
                ['id' => $f['id']],
                [
                    'home_team_id' => $homeTeamId,
                    'away_team_id' => $awayTeamId,
                    'match_date' => $f['utcDate'],
                    'status' => $f['status'],
                    'home_score' => $homeScore,
                    'away_score' => $awayScore,
                    'home_score_ht' => $scoreHalfTime['home'] ?? null,
                    'away_score_ht' => $scoreHalfTime['away'] ?? null,
                    'round' => $round,
                    'group_letter' => $groupLetter,
                    'venue_name' => null,
                    'venue_city' => null,
                ]
            );

            $matchCount++;

            if (
                in_array($match->status, ['FINISHED', 'AWARDED'], true)
                && $homeScore !== null
            ) {
                $this->scoring->calculateForMatch($match);
                $scoredCount++;
            }
        }

        $this->components->info("Synced {$matchCount} matches.");
        $this->components->info("Calculated scores for {$scoredCount} finished matches.");

        return self::SUCCESS;
    }

    private function resolveGroupLetter(array $fixture, mixed $teams): ?string
    {
        $group = $fixture['group'] ?? null;

        if ($group) {
            $groupLetter = preg_replace('/^Group[_ ]/i', '', $group);

            return mb_substr($groupLetter, -1);
        }

        $homeTeamId = $fixture['homeTeam']['id'];
        if (isset($teams[$homeTeamId]) && $teams[$homeTeamId]->group_letter) {
            return $teams[$homeTeamId]->group_letter;
        }

        return null;
    }
}
