<?php

namespace Tests\Feature;

use App\Models\User;
use Illuminate\Auth\Notifications\ResetPassword;
use Illuminate\Auth\Notifications\VerifyEmail;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Facades\Notification;
use Illuminate\Support\Facades\URL;
use Tests\TestCase;

class AccountTest extends TestCase
{
    use RefreshDatabase;

    public function test_account_lifecycle()
    {
        Notification::fake();
        $a = ['name' => 'Test', 'email' => 'case@example.org', 'password' => 'mock-length-123'];
        $this->postJson('/auth/register', $a)->assertOk();
        $u = User::firstOrFail();
        Notification::assertSentTo($u, VerifyEmail::class);
        $url = URL::temporarySignedRoute('verification.verify', now()->addMinutes(10), ['id' => $u->id, 'hash' => sha1($u->email)]);
        $this->get($url)->assertRedirect();
        $this->assertTrue($u->fresh()->hasVerifiedEmail());
        $this->postJson('/auth/logout')->assertOk();
        $this->postJson('/auth/forgot', ['email' => $u->email])->assertOk();
        $token = Notification::sent($u, ResetPassword::class)->first()->token;
        $a['password'] = 'replacement-mock-456';
        $this->postJson('/auth/reset', $a + ['token' => $token])->assertOk();
        $this->postJson('/auth/login', $a)->assertOk();
        $this->assertAuthenticatedAs($u);
    }
}
