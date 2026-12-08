<?php

namespace Database\Seeders;

use App\Models\User;
use Illuminate\Database\Seeder;

class AdminUserSeeder extends Seeder
{
    public function run(): void
    {
        $email = config('admin.email');
        $password = config('admin.password');

        if (! $email || ! $password) {
            $this->command?->warn('ADMIN_EMAIL / ADMIN_PASSWORD belum diisi di .env');

            return;
        }

        $admin = User::firstOrNew(['email' => $email]);
        $admin->name = config('admin.name');
        $admin->password = $password;
        $admin->is_admin = true;
        $admin->email_verified_at ??= now();
        $admin->save();
    }
}