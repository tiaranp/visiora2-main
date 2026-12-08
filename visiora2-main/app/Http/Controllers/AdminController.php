<?php

namespace App\Http\Controllers;

use App\Models\User;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class AdminController extends Controller
{
    public function data(Request $request): JsonResponse
    {
        $users = User::where('is_admin', false)->latest()->take(100)->get();

        return response()->json([
            'admin_email' => $request->user()->email,
            'total_users' => User::where('is_admin', false)->count(),
            'users' => $users->map(fn (User $user) => [
                'name' => $user->name,
                'email' => $user->email,
                'phone' => $user->phone,
                'preferred_bank' => $user->preferred_bank,
                'created_at' => $user->created_at->format('d M Y'),
            ]),
        ]);
    }
}
