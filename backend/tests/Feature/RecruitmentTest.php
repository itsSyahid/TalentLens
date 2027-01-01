<?php

namespace Tests\Feature;

use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Facades\Notification;
use Tests\TestCase;

class RecruitmentTest extends TestCase
{
    use RefreshDatabase;

    public function test_registration_requires_verification()
    {
        Notification::fake();
        $this->postJson('/auth/register', ['name' => 'Test', 'email' => 'person@example.org', 'password' => 'mock-length-123'])->assertOk();
        $this->postJson('/desk/space', [])->assertForbidden();
    }

    public function test_demos_are_isolated()
    {
        $this->postJson('/auth/demo', ['kind' => 'Company'])->assertOk();
        $this->getJson('/desk')->assertJsonCount(3, 'entries');
        $this->actingAs(User::factory()->create())->getJson('/desk')->assertJsonCount(0, 'entries')->assertJsonCount(0, 'jobs');
    }

    public function test_consent_and_access()
    {
        $a = User::factory()->create();
        $b = User::factory()->create();
        $c = User::factory()->create();
        $space = $this->actingAs($a)->postJson('/desk/space', ['name' => 'Studio', 'kind' => 'Company', 'meta' => ['color' => '#245343']])->assertOk()->json('id');
        $id = $this->postJson('/desk/campaign', ['space' => $space, 'title' => 'Intern', 'status' => 'Published', 'spec' => ['positions' => 'Design', 'stages' => 'New, Final', 'fields' => []]])->assertOk()->json('id');
        $body = ['id' => $id, 'name' => 'Candidate', 'position' => 'Design'];
        $this->actingAs($b)->postJson('/desk/apply', $body)->assertOk();
        $this->actingAs($a)->getJson('/desk')->assertJsonCount(0, 'entries');
        $this->actingAs($b)->postJson('/desk/apply', $body + ['consent' => true])->assertOk();
        $eid = $this->actingAs($a)->getJson('/desk')->assertJsonCount(1, 'entries')->json('entries.0.id');
        $this->actingAs($c)->postJson('/desk/note', ['id' => $eid, 'text' => 'private'])->assertForbidden();
        $this->actingAs($a)->postJson('/desk/note', ['id' => $eid, 'text' => 'private'])->assertOk();
        $this->actingAs($b)->getJson('/desk')->assertDontSee('private');
        $this->postJson('/desk/withdraw', ['id' => $eid])->assertOk();
        $this->actingAs($a)->getJson('/desk')->assertJsonCount(0, 'entries');
    }
}
