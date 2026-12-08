<?php

namespace Database\Seeders;

use App\Models\User;
use Illuminate\Database\Seeder;

class AdminSeeder extends Seeder
{
    public function run(): void
    {
        $email = config('visiora.admin.email');
        $password = config('visiora.admin.password');

        if (blank($email) || blank($password)) {
            $this->command?->warn('ADMIN_EMAIL dan ADMIN_PASSWORD belum diisi di .env, akun admin dilewati.');

            return;
        }

        $admin = User::firstOrNew(['email' => $email]);

        $admin->forceFill([
            'name' => $admin->name ?? 'Admin VISIORA',
            'password' => $password,
            'is_admin' => true,
        ])->save();
    }
}