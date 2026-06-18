<?php

namespace App\Console\Commands;

use App\Models\Player;
use App\Models\Team;
use App\Services\FootballDataService;
use Illuminate\Console\Command;

class SyncTeamsCommand extends Command
{
    protected $signature = 'sync:teams';

    protected $description = 'Sync all World Cup 2026 teams and players from football-data.org';

    public function __construct(
        private readonly FootballDataService $api,
    ) {
        parent::__construct();
    }

    public function handle(): int
    {
        $this->info('Fetching teams from API...');

        $teams = $this->api->getTeams();

        $this->info('Syncing teams and players...');
        $teamCount = 0;
        $playerCount = 0;

        $bar = $this->output->createProgressBar(count($teams));
        $bar->start();

        foreach ($teams as $t) {
            Team::updateOrCreate(
                ['id' => $t['id']],
                [
                    'name' => $t['name'],
                    'code' => $t['tla'] ?? null,
                    'country' => $t['area']['name'] ?? $t['name'],
                    'logo_url' => $t['crest'] ?? null,
                    'flag_url' => $t['area']['flag'] ?? null,
                    'group_letter' => null,
                ]
            );

            foreach ($t['squad'] ?? [] as $p) {
                Player::updateOrCreate(
                    ['id' => $p['id']],
                    [
                        'team_id' => $t['id'],
                        'name' => $p['name'],
                        'number' => null,
                        'position' => $p['position'] ?? null,
                        'age' => null,
                    ]
                );
                $playerCount++;
            }

            $teamCount++;
            $bar->advance();
        }

        $bar->finish();
        $this->newLine();
        $this->components->info("Synced {$teamCount} teams and {$playerCount} players.");

        $this->info('Backfilling group letters from standings...');

        $standings = $this->api->getStandings();
        $groupCount = 0;

        if (empty($standings)) {
            $this->warn('No standings data returned from API. Skipping group backfill.');
        } else {
            foreach ($standings as $standing) {
                $group = $standing['group'] ?? null;

                if (! $group) {
                    continue;
                }

                $groupLetter = preg_replace('/^Group\s+/i', '', $group);

                foreach ($standing['table'] ?? [] as $row) {
                    Team::where('id', $row['team']['id'])->update(['group_letter' => $groupLetter]);
                    $groupCount++;
                }
            }
        }

        $this->components->info("Backfilled group letters for {$groupCount} team assignments.");

        return self::SUCCESS;
    }
}
