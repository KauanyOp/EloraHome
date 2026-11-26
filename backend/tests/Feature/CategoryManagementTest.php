<?php

namespace Tests\Feature;

use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class CategoryManagementTest extends TestCase
{
    use RefreshDatabase;

    public function test_admin_can_create_a_category_for_products(): void
    {
        $admin = User::factory()->create([
            'is_admin' => true,
            'is_active' => true,
        ]);

        $this->actingAs($admin, 'sanctum')
            ->postJson('/api/categories', [
                'name' => 'Sala',
                'description' => 'Produtos para sala',
                'status' => true,
            ])
            ->assertCreated()
            ->assertJsonPath('name', 'Sala')
            ->assertJsonPath('status', true);

        $this->assertDatabaseHas('categories', [
            'name' => 'Sala',
            'description' => 'Produtos para sala',
            'status' => true,
        ]);
    }

    public function test_duplicate_category_name_has_a_portuguese_validation_message(): void
    {
        $admin = User::factory()->create([
            'is_admin' => true,
            'is_active' => true,
        ]);
        \App\Models\Category::create([
            'name' => 'Sala',
            'description' => null,
            'status' => true,
        ]);

        $this->actingAs($admin, 'sanctum')
            ->postJson('/api/categories', ['name' => 'Sala'])
            ->assertUnprocessable()
            ->assertJsonPath('errors.name.0', 'Já existe uma categoria com esse nome.');
    }
}
