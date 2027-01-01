<?php

use App\Desk;
use App\Github;
use App\Models\User;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Password;
use Illuminate\Support\Facades\Route;
use Illuminate\Support\Str;

Route::get('/', fn () => response()->file(public_path('ui/index.html')));
Route::get('/api/{owner}/{repo}/{section}', Github::class)->where(['owner' => '[a-zA-Z0-9][a-zA-Z0-9-]{0,38}', 'repo' => '[a-zA-Z0-9_.-]{1,100}'])->middleware('throttle:90,1');
Route::get('/reset/{token}', fn ($token) => redirect('/?reset='.$token.'&email='.urlencode(request('email'))))->name('password.reset');
Route::get('/verify/{id}/{hash}', function ($id, $hash) {
    $u = User::findOrFail($id);
    abort_unless(hash_equals(sha1($u->email), $hash), 403);
    $u->markEmailAsVerified();

    return redirect('/?verified=1');
})->middleware('signed')->name('verification.verify');
Route::middleware('throttle:12,1')->post('/auth/{mode}', function (Request $r, string $mode) {
    if ($mode === 'logout') {
        Auth::logout();
        $r->session()->invalidate();
        $r->session()->regenerateToken();

        return [];
    }
    abort_if(Auth::check(), 409);
    if ($mode === 'demo') {
        $u = DB::transaction(fn () => Desk::demo($r->kind === 'Company'));
        Auth::login($u);
    } else {
        $r->merge(['email' => strtolower((string) $r->email)]);
        $r->validate(['email' => 'required|email|max:180']);
        if ($mode === 'forgot') {
            Password::sendResetLink($r->only('email'));

            return [];
        }
        $r->validate(['password' => 'required|string|min:10|max:72']);
        if ($mode === 'register') {
            abort_if(cache('registrations_paused'), 403, 'Registration paused.');
            $u = User::create($r->validate(['name' => 'required|string|max:90', 'email' => 'unique:users', 'password' => 'required']));
            Auth::login($u);
            $u->sendEmailVerificationNotification();
        } elseif ($mode === 'reset') {
            $r->validate(['token' => 'required|string']);
            $status = Password::reset($r->only('email', 'token', 'password'), function ($user, $password) {
                $user->forceFill(['password' => $password, 'remember_token' => Str::random(60)])->save();
                DB::table('sessions')->where('user_id', $user->id)->delete();
            });
            abort_unless($status === Password::PASSWORD_RESET, 422, 'Invalid or expired reset link.');

            return [];
        } else {
            abort_unless($mode === 'login' && Auth::attempt([...$r->only('email', 'password'), 'blocked' => false, 'demo' => false]), 422, 'Check your email and password.');
        }
    }
    $r->session()->regenerate();

    return [];
});
Route::get('/desk', [Desk::class, 'state'])->middleware('throttle:120,1');
Route::post('/desk/{action}',[Desk::class, 'change'])->middleware(['auth:sanctum', 'throttle:60,1']);
