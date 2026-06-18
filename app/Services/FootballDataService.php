<?php

namespace App\Services;

use Illuminate\Support\Facades\Http;

class FootballDataService
{
    private string $baseUrl;

    private string $apiKey;

    public function __construct()
    {
        $this->baseUrl = config('services.football_data.url', 'https://api.football-data.org/v4');
        $this->apiKey = config('services.football_data.key', '');
    }

    public function getCompetition(string $code = 'WC'): array
    {
        $data = Http::retry(3, 100)
            ->withHeader('X-Auth-Token', $this->apiKey)
            ->get("{$this->baseUrl}/competitions/{$code}")
            ->throw()
            ->json();

        return $data;
    }

    public function getTeams(string $competitionCode = 'WC'): array
    {
        $data = Http::retry(3, 100)
            ->withHeader('X-Auth-Token', $this->apiKey)
            ->get("{$this->baseUrl}/competitions/{$competitionCode}/teams")
            ->throw()
            ->json();

        return $data['teams'];
    }

    public function getMatches(string $competitionCode = 'WC'): array
    {
        $data = Http::retry(3, 100)
            ->withHeader('X-Auth-Token', $this->apiKey)
            ->get("{$this->baseUrl}/competitions/{$competitionCode}/matches", [
                'stage' => 'GROUP_STAGE,ROUND_OF_32,ROUND_OF_16,QUARTER_FINALS,SEMI_FINALS,FINAL,THIRD_PLACE',
            ])
            ->throw()
            ->json();

        return $data['matches'];
    }

    public function getStandings(string $competitionCode = 'WC'): array
    {
        $data = Http::retry(3, 100)
            ->withHeader('X-Auth-Token', $this->apiKey)
            ->get("{$this->baseUrl}/competitions/{$competitionCode}/standings")
            ->throw()
            ->json();

        return $data['standings'];
    }
}
