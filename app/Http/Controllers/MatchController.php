<?php

namespace App\Http\Controllers;

use App\Models\MatchModel;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;

class MatchController extends Controller
{
    public function index(Request $request): Response
    {
        $matchesList = MatchModel::with(['homeTeam', 'awayTeam'])
            ->orderBy('match_date')
            ->get()
            ->groupBy('round')
            ->map(fn ($group) => $group->values()->toArray())
            ->toArray();

        $userGuesses = $request->user()
            ->guesses()
            ->get()
            ->mapWithKeys(fn ($g) => [
                $g->match_id => [
                    'home_score' => $g->home_score,
                    'away_score' => $g->away_score,
                    'points' => $g->points,
                ],
            ])
            ->toArray();

        return Inertia::render('Matches', [
            'matches' => $matchesList,
            'guesses' => $userGuesses,
        ]);
    }
}
