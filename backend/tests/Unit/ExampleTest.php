<?php

namespace Tests\Unit;

use App\Models\User;
use Illuminate\Support\Facades\Hash;
use Tests\TestCase;

class ExampleTest extends TestCase
{
    public function test_password_is_hashed()
    {
        $u = new User(['password' => 'example-test-phrase']);
        $this->assertTrue(Hash::check('example-test-phrase', $u->password));
        $this->assertArrayNotHasKey('password', $u->toArray());
    }
}
