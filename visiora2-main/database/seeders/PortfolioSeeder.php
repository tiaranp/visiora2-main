<?php

namespace Database\Seeders;

use App\Models\Portfolio;
use Illuminate\Database\Seeder;

class PortfolioSeeder extends Seeder
{
    public function run(): void
    {
        $projects = [
            [
                'title' => 'Aurora Finance App',
                'description' => 'Desain ulang dashboard fintech dengan alur transaksi yang lebih singkat.',
                'category' => 'uiux',
                'image' => 'images/aurora-finance.webp',
                'tags' => ['Figma', 'Prototyping', 'Design System'],
                'href' => 'p.aurora.html',
            ],
            [
                'title' => 'Kopi Senja Rebrand',
                'description' => 'Identitas visual baru untuk jaringan kedai kopi lokal, dari logo sampai kemasan.',
                'category' => 'branding',
                'image' => 'images/kopi-senja.webp',
                'tags' => ['Illustrator', 'Packaging', 'Brand Guide'],
                'href' => 'p.kopisenja.html',
            ],
            [
                'title' => 'NusaTravel Booking',
                'description' => 'Website pemesanan paket wisata dengan pencarian cepat dan pembayaran terintegrasi.',
                'category' => 'web',
                'image' => 'images/NusaTravel.webp',
                'tags' => ['Laravel', 'Tailwind', 'MySQL'],
                'href' => 'p.nusa.html',
            ],
            [
                'title' => 'MediCare+ Mobile',
                'description' => 'Aplikasi janji temu dokter dengan alur pendaftaran tiga langkah.',
                'category' => 'uiux',
                'image' => 'images/MediCare+.webp',
                'tags' => ['Figma', 'User Research', 'Flutter'],
                'href' => 'p.medicare.html',
            ],
            [
                'title' => 'Tenun Studio Identity',
                'description' => 'Sistem identitas untuk label fesyen yang mengangkat motif tenun tradisional.',
                'category' => 'branding',
                'image' => 'images/Tenun-Studio.webp',
                'tags' => ['Logo', 'Typography', 'Motion'],
                'href' => 'p.tenun.html',
            ],
            [
                'title' => 'Konstruksi Prima Company Profile',
                'description' => 'Website profil perusahaan dengan galeri proyek dan formulir penawaran.',
                'category' => 'web',
                'image' => 'images/Konstruksi-Prima.webp',
                'tags' => ['HTML', 'Tailwind', 'JavaScript'],
                'href' => 'p.konstruksi.html',
            ],
        ];

        foreach ($projects as $index => $project) {
            Portfolio::firstOrCreate(
                ['title' => $project['title']],
                [...$project, 'sort_order' => $index + 1],
            );
        }
    }
}