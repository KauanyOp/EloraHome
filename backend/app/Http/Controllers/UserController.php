<?php

namespace App\Http\Controllers;

use App\Models\User;
use Illuminate\Http\Request;

class UserController extends Controller
{
    // Lista usuários sem expor senhas
    public function index()
    {
        return response()->json(User::all());
    }

    public function update(Request $request, User $user)
    {
        $validated = $request->validate([
            'is_active' => ['required', 'boolean'],
        ]);

        $user->update($validated);

        return response()->json($user);
    }
}
