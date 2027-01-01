<?php

namespace Tests\Feature;

use App\Invite;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Facades\Http;
use Illuminate\Support\Facades\Mail;
use Tests\TestCase;

class WorkflowTest extends TestCase
{
    use RefreshDatabase;

    public function test_recruiter_consent_and_source_filters()
    {
        Mail::fake();
        config(['talent.ai' => 'test']);
        $owner = User::factory()->create();
        $recruiter = User::factory()->create();
        $person = User::factory()->create();
        $space = $this->actingAs($owner)->postJson('/desk/space', ['name' => 'Campus', 'kind' => 'Community', 'meta' => ['color' => '#245343']])->assertOk()->json('id');
        $this->postJson('/desk/team', ['space' => $space, 'email' => $recruiter->email, 'role' => 'Recruiter'])->assertOk();
        Mail::assertQueued(Invite::class);
        $id = $this->actingAs($recruiter)->postJson('/desk/campaign', ['space' => $space, 'title' => 'Volunteer', 'status' => 'Published', 'spec' => ['positions' => 'Events', 'stages' => 'New, Final', 'fields' => []]])->assertOk()->json('id');
        $form = ['id' => $id, 'name' => 'Taylor', 'position' => 'Events', 'Skills' => 'Planning', 'consent' => true];
        $this->actingAs($person)->postJson('/desk/apply', $form)->assertOk();
        $eid = $this->getJson('/desk')->json('entries.0.id');
        $key = ['id' => $eid];
        $this->actingAs($recruiter)->postJson('/desk/summary', $key)->assertForbidden();
        $this->postJson('/desk/export', $key)->assertForbidden();
        $this->postJson('/desk/onboard', $key + ['value' => true])->assertOk();
        $this->actingAs($person)->postJson('/desk/apply', $form + ['ai' => true])->assertOk();
        Http::fake(['*' => Http::response(['choices' => [['message' => ['content' => '{"quotes":[{"source":"Skills","quote":"Planning"},{"source":"Skills","quote":"Invented"}]}']]]])]);
        $this->actingAs($recruiter)->postJson('/desk/summary', $key)->assertOk()->assertJsonCount(1, 'quotes')->assertDontSee('Invented');
        $this->actingAs($owner)->postJson('/desk/team', ['space' => $space, 'email' => $recruiter->email, 'role' => 'Remove'])->assertOk();
        $this->actingAs($recruiter)->getJson('/desk')->assertJsonCount(0,'entries');
    }
}
