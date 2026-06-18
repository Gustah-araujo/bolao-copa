<?php

namespace App\Services;

use App\Models\Guess;
use App\Models\MatchModel;

class ScoringService
{
    public function calculateForMatch(MatchModel $match): void
    {
        $guesses = $match->guesses;

        foreach ($guesses as $guess) {
            if ($match->home_score === null || $match->away_score === null) {
                continue;
            }

            $guess->points = $this->calculatePoints($guess, $match);
            $guess->save();
        }
    }

    private function calculatePoints(Guess $guess, MatchModel $match): int
    {
        $exactHome = $guess->home_score === $match->home_score;
        $exactAway = $guess->away_score === $match->away_score;

        if ($exactHome && $exactAway) {
            return 3;
        }

        $guessDiff = $guess->home_score - $guess->away_score;
        $matchDiff = $match->home_score - $match->away_score;

        if ($guessDiff === $matchDiff) {
            return 2;
        }

        $guessResult = $guessDiff <=> 0;
        $matchResult = $matchDiff <=> 0;

        if ($guessResult === $matchResult) {
            return 1;
        }

        return 0;
    }
}
