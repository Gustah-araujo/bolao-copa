<?php

namespace Database\Seeders;

use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\Artisan;

class ProductionSeeder extends Seeder
{
    public function run(): void
    {
        if (! env('FOOTBALL_DATA_KEY')) {
            $this->command->warn('FOOTBALL_DATA_KEY not set. Skipping API sync.');

            return;
        }

        Artisan::call('sync:all');

        $this->command->info('API data sync completed.');
    }
}
