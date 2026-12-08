<?php

namespace Database\Seeders;

use App\Models\User;
use Illuminate\Database\Console\Seeds\WithoutModelEvents;
use Illuminate\Database\Seeder;

class DatabaseSeeder extends Seeder
{
    use WithoutModelEvents;

    /**
     * Seed the application's database.
     */
    public function run(): void
    {
                // User::factory(10)->create();

        $this->call(ExpertSeeder::class);

        // Akun admin: set ADMIN_EMAIL & ADMIN_PASSWORD di .env sebelum seeding.
        $adminEmail = env('ADMIN_EMAIL');
        $adminPassword = env('ADMIN_PASSWORD');

        if ($adminEmail && $adminPassword) {
            $admin = User::firstOrNew(['email' => $adminEmail]);
            $admin->fill(['name' => env('ADMIN_NAME', 'Admin VISIORA'), 'password' => $adminPassword]);
            $admin->is_admin = true;
            $admin->save();
        }

        User::factory()->create([
        'name' => 'Test User',
        'email' => 'test@example.com',
        ]);
        $this->call([
            AdminSeeder::class,
            PortfolioSeeder::class,
        ]);
    }
}
