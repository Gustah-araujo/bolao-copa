<?php

namespace App\Console\Commands;

use Illuminate\Console\Command;

class SyncAllCommand extends Command
{
    protected $signature = 'sync:all';

    protected $description = 'Sync all World Cup data: teams, players, and matches';

    public function handle(): int
    {
        $this->call('sync:teams');
        $this->call('sync:matches');

        $this->components->info('Full sync completed.');

        return self::SUCCESS;
    }
}
