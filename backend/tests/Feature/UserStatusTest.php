<?php

namespace Tests\Feature;

use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class UserStatusTest extends TestCase
{
    use RefreshDatabase;

    public function test_admin_can_change_user_status_without_changing_other_fields(): void
    {
        $admin = User::factory()->create([
            'is_admin' => true,
            'is_active' => true,
        ]);
        $customer = User::factory()->create([
            'is_admin' => false,
            'is_active' => true,
        ]);

        $this->actingAs($admin, 'sanctum')
            ->patchJson("/api/users/{$customer->id}", [
                'is_active' => false,
                'is_admin' => true,
            ])
            ->assertOk()
            ->assertJsonPath('is_active', false)
            ->assertJsonPath('is_admin', false);

        $this->assertDatabaseHas('users', [
            'id' => $customer->id,
            'is_active' => false,
            'is_admin' => false,
        ]);

        $this->actingAs($admin, 'sanctum')
            ->deleteJson("/api/users/{$customer->id}")
            ->assertMethodNotAllowed();
    }
}
