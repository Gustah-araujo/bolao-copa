<?php

namespace App\Http\Controllers;

use App\Models\User;
use Inertia\Inertia;
use Inertia\Response;

class LeaderboardController extends Controller
{
    public function index(): Response
    {
        $leaderboard = User::where('is_admin', false)
            ->withSum('guesses', 'points')
            ->withCount(['guesses as exact_scores' => function ($q) {
                $q->where('points', 3);
            }])
            ->orderByDesc('guesses_sum_points')
            ->get()
            ->map(function ($user, $index) {
                return [
                    'rank' => $index + 1,
                    'name' => $user->name,
                    'total_points' => (int) ($user->guesses_sum_points ?? 0),
                    'exact_scores' => $user->exact_scores,
                ];
            });

        return Inertia::render('Leaderboard', [
            'leaderboard' => $leaderboard,
        ]);
    }
}
