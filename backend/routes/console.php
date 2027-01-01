<?php

use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Schedule;

Schedule::call(function () {
    DB::table('users')->where('demo', true)->where('created_at', '<', now()->subDay())->delete();
    DB::table('entries')->where('updated_at', '<', now()->subDays(max(1, config('talent.days'))))->delete();
})->hourly();
