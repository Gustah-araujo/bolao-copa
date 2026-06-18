<?php

namespace Database\Seeders;

use App\Models\User;
use Illuminate\Database\Seeder;

class AdminUserSeeder extends Seeder
{
    public function run(): void
    {
        User::updateOrCreate(
            ['email' => 'admin@bolao.com'],
            [
                'name' => 'Admin',
                'email' => 'admin@bolao.com',
                'password' => 'password',
                'is_admin' => true,
                'email_verified_at' => now(),
            ]
        );
    }
}
