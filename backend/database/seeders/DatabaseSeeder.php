<?php

namespace Database\Seeders;

use App\Desk;
use Illuminate\Database\Seeder;

class DatabaseSeeder extends Seeder
{
    public function run(): void
    {
        if (app()->environment(['local', 'testing'])) {
            Desk::demo(true);
            Desk::demo(false);
        }
    }
}
