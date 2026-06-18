<?php

namespace App\Http\Controllers;

use App\Models\Guess;
use App\Models\MatchModel;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;

class GuessController extends Controller
{
    public function store(Request $request): RedirectResponse
    {
        $validated = $request->validate([
            'match_id' => ['required', 'exists:matches,id'],
            'home_score' => ['required', 'integer', 'min:0', 'max:99'],
            'away_score' => ['required', 'integer', 'min:0', 'max:99'],
        ]);

        $match = MatchModel::findOrFail($validated['match_id']);

        if (! in_array($match->status, ['SCHEDULED', 'TIMED'])) {
            return back()->withErrors(['match_id' => 'This match has already started.']);
        }

        Guess::updateOrCreate(
            [
                'user_id' => $request->user()->id,
                'match_id' => $validated['match_id'],
            ],
            [
                'home_score' => $validated['home_score'],
                'away_score' => $validated['away_score'],
                'points' => null,
            ]
        );

        return back()->with('success', 'Guess saved!');
    }
}
