<?php

namespace Tests\Feature;

use Illuminate\Support\Facades\Http;
use Tests\TestCase;

class ExampleTest extends TestCase
{
    public function test_private_repository_is_rejected(): void
    {
        Http::fake(['*' => Http::response(['visibility' => 'private', 'private' => true])]);
        $this->getJson('/api/a/b/tree')->assertForbidden();
        Http::assertSentCount(1);
    }

    public function test_language_cache_and_validation(): void
    {
        Http::fake(['*/languages' => Http::response(['PHP' => 42]), '*' => Http::response(['visibility' => 'public', 'private' => false, 'default_branch' => 'main'])]);
        for ($i = 0; $i < 2; $i++) {
            $this->getJson('/api/a/b/languages')->assertJson(['PHP' => 42]);
        }
        $this->getJson('/api/a/b/file?path=../secret')->assertStatus(422);
        Http::assertSentCount(2);
    }

    public function test_empty_repository(): void
    {
        Http::fake(['*/git/*' => Http::response([], 409), '*' => Http::response(['visibility' => 'public', 'private' => false, 'default_branch' => 'main'])]);
        $this->getJson('/api/a/b/tree')->assertStatus(409);
    }
}
