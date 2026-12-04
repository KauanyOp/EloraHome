<?php

use Illuminate\Support\Facades\Route;
use App\Http\Controllers\CategoryController;
use App\Http\Controllers\ProductController;
use App\Http\Controllers\UserController;
use App\Http\Controllers\OrderController;
use App\Http\Controllers\ApiAuthController;
use App\Http\Controllers\CartController;

Route::post('auth/register', [ApiAuthController::class, 'register'])->middleware('throttle:6,1');
Route::post('auth/login', [ApiAuthController::class, 'login'])->middleware('throttle:6,1');
Route::post('auth/forgot-password', [ApiAuthController::class, 'forgotPassword'])->middleware('throttle:3,1');
Route::post('support/contact', [ApiAuthController::class, 'contact'])->middleware('throttle:5,1');

Route::get('categories', [CategoryController::class, 'index']);
Route::get('products', [ProductController::class, 'index']);
Route::get('products/{product}', [ProductController::class, 'show']);

Route::middleware(['auth:sanctum', 'active', 'admin'])->get('admin/products', [ProductController::class, 'indexAdmin']);

Route::middleware(['auth:sanctum', 'active'])->group(function () {
    Route::get('auth/me', [ApiAuthController::class, 'me']);
    Route::patch('auth/me', [ApiAuthController::class, 'updateMe']);
    Route::post('auth/logout', [ApiAuthController::class, 'logout']);
    Route::get('cart', [CartController::class, 'show']);
    Route::post('cart/items', [CartController::class, 'addItem']);
    Route::patch('cart/items/{product}', [CartController::class, 'updateItem']);
    Route::delete('cart/items/{product}', [CartController::class, 'removeItem']);
    Route::delete('cart', [CartController::class, 'clear']);
    Route::get('orders/mine', [OrderController::class, 'mine']);
    Route::post('orders', [OrderController::class, 'store']);
    Route::get('orders/{order}', [OrderController::class, 'show']);
});

Route::middleware(['auth:sanctum', 'active', 'admin'])->group(function () {
    Route::apiResource('categories', CategoryController::class)->except(['index']);
    Route::apiResource('products', ProductController::class)->except(['index', 'show']);
    Route::get('users', [UserController::class, 'index']);
    Route::patch('users/{user}', [UserController::class, 'update']);
    Route::get('orders', [OrderController::class, 'index']);
    Route::patch('orders/{order}', [OrderController::class, 'update']);
    Route::delete('orders/{order}', [OrderController::class, 'destroy']);
});
