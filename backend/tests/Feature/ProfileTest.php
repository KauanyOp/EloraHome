<?php

namespace Tests\Feature;

use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class ProfileTest extends TestCase
{
    use RefreshDatabase;

    public function test_customer_can_update_profile_without_changing_admin_access(): void
    {
        $customer = User::factory()->create([
            'email' => 'customer@example.com',
            'is_admin' => false,
            'is_active' => true,
        ]);

        $this->actingAs($customer, 'sanctum')
            ->patchJson('/api/auth/me', [
                'name' => 'Cliente Atualizada',
                'email' => 'cliente.atualizada@example.com',
                'phone' => '11988887777',
                'birth_date' => '1992-04-15',
                'city' => 'Campinas',
                'state' => 'SP',
                'is_admin' => true,
            ])
            ->assertOk()
            ->assertJsonPath('name', 'Cliente Atualizada')
            ->assertJsonPath('email', 'cliente.atualizada@example.com')
            ->assertJsonPath('is_admin', false);

        $this->assertDatabaseHas('users', [
            'id' => $customer->id,
            'name' => 'Cliente Atualizada',
            'email' => 'cliente.atualizada@example.com',
            'city' => 'Campinas',
            'state' => 'SP',
            'is_admin' => false,
        ]);
    }

    public function test_customer_cannot_change_profile_to_an_email_used_by_another_account(): void
    {
        User::factory()->create([
            'email' => 'taken@example.com',
            'is_active' => true,
        ]);
        $customer = User::factory()->create([
            'email' => 'customer@example.com',
            'is_admin' => false,
            'is_active' => true,
        ]);

        $this->actingAs($customer, 'sanctum')
            ->patchJson('/api/auth/me', [
                'name' => $customer->name,
                'email' => 'taken@example.com',
            ])
            ->assertUnprocessable()
            ->assertJsonValidationErrors('email');
    }
}
