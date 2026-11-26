<?php

namespace Tests\Feature;

use App\Models\Category;
use App\Models\Order;
use App\Models\Product;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class OrderStatusTest extends TestCase
{
    use RefreshDatabase;

    public function test_new_order_starts_confirmed_and_admin_can_set_preparation_status(): void
    {
        $customer = User::factory()->create(['is_active' => true]);
        $admin = User::factory()->create(['is_admin' => true, 'is_active' => true]);
        $category = Category::create(['name' => 'Casa', 'status' => true]);
        $product = Product::create([
            'category_id' => $category->id,
            'name' => 'Almofada',
            'description' => 'Almofada de teste',
            'price' => '50.00',
            'stock' => 4,
            'status' => true,
        ]);

        $response = $this->actingAs($customer, 'sanctum')
            ->postJson('/api/orders', [
                'items' => [['product_id' => $product->id, 'quantity' => 1]],
                'shipping_name' => 'Cliente',
                'shipping_email' => 'cliente@example.com',
                'shipping_phone' => '11999999999',
                'shipping_cep' => '01000-000',
                'shipping_street' => 'Rua das Flores',
                'shipping_city' => 'São Paulo',
                'shipping_state' => 'SP',
                'payment_method' => 'pix',
            ])
            ->assertCreated()
            ->assertJsonPath('status', 'confirmado');

        $orderId = $response->json('id');

        $this->actingAs($admin, 'sanctum')
            ->patchJson("/api/orders/{$orderId}", ['status' => 'preparacao'])
            ->assertOk()
            ->assertJsonPath('status', 'preparacao');

        $this->assertDatabaseHas('orders', ['id' => $orderId, 'status' => 'preparacao']);
    }
}
