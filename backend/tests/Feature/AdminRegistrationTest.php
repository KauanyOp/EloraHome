<?php

namespace Tests\Feature;

use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class AdminRegistrationTest extends TestCase
{
    use RefreshDatabase;

    public function test_registration_without_an_address_does_not_grant_admin_access(): void
    {
        $this->postJson('/api/auth/register', [
            'name' => 'Admin Applicant',
            'email' => 'admin-applicant@example.com',
            'password' => 'password123',
            'phone' => '11999999999',
            'birth_date' => '1990-01-01',
            'is_admin' => true,
        ])->assertCreated()
            ->assertJsonPath('user.is_admin', false)
            ->assertJsonPath('user.cep', null);

        $this->assertDatabaseHas('users', [
            'email' => 'admin-applicant@example.com',
            'is_admin' => false,
            'cep' => null,
        ]);
    }
}
