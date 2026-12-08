<?php

namespace Database\Seeders;

use App\Models\Expert;
use Illuminate\Database\Seeder;

class ExpertSeeder extends Seeder
{
    public function run(): void
    {
        $experts = [
            ['Alexander Vance', 'DESIGN DIRECTOR', 'Mantan Lead Designer di agensi top Eropa, ahli dalam membangun identitas visual brand', ['Luxury Branding', 'Art Direction'], ['design-directors'], 12, 38, '"Desain bukan sekadar estetika, melainkan instrumen psikologis untuk mendefinisikan otoritas brand."', 'images/Alexander Vance.jpg', 'rcalex.html'],
            ['Nadira Kencana', 'PRINCIPAL UI/UX ARCHITECT', 'Spesialis arsitektur informasi kompleks, design systems skala enterprise, dan produk digital fintech', ['Design Systems', 'Fintech UX'], ['uiux'], 9, 45, '"Kenyamanan tertinggi lahir dari kesederhanaan struktur yang dirancang tanpa kompromi."', 'images/Nadira Kencana.jpg', 'rcnadira.html'],
            ['Julian Rasyid', '3D & MOTION ARTIST', 'Pakar WebGL, Three.js, dan sinematografi digital yang menghidupkan produk fisik ke layar interaktif', ['WebGL & Motion', '3D Interactive'], ['motion'], 10, 29, '"Gerak dan ruang adalah dimensi tambahan yang mengubah interaksi pasif menjadi pengalaman emosional."', 'images/Julian Rasyid.jpg', 'rcjulian.html'],
            ['Clara Santoso', 'BRAND STRATEGIST', 'Membantu brand korporat dan startup unicorn merumuskan positioning unik, narasi, dan arah visual jangka panjang', ['Brand Positioning', 'Market Research'], ['brand'], 14, 52, '"Brand yang hebat tidak hanya didengar, tetapi diyakini sebagai standar industri."', 'images/Clara Santoso.jpg', 'rcclara.html'],
            ['Marcus Wijaya', 'CREATIVE TECHNOLOGIST', 'Menghubungkan batas antara desain visual tingkat lanjut dan rekayasa frontend performa tinggi', ['Creative Dev', 'Interactive UI'], ['motion', 'uiux'], 11, 41, '"Teknologi terbaik adalah yang terasa ajaib namun berfungsi tanpa cela."', 'images/Marcus Wijaya.jpg', 'rcmarcus.html'],
            ['Saskia Putri', 'INTERACTION DESIGNER', 'Ahli dalam desain mikro-interaksi, ergonomi digital, dan riset pengguna mendalam untuk produk skala besar', ['Micro-interactions', 'User Research'], ['uiux'], 8, 34, '"Setiap klik dan transisi harus memberikan kepuasan intuitif kepada pengguna."', 'images/Saskia Putri.jpg', 'rcsaskia.html'],
        ];

        foreach ($experts as $index => [$name, $role, $description, $tags, $categories, $years, $projects, $quote, $image, $roomChat]) {
            Expert::updateOrCreate(
                ['room_chat' => $roomChat],
                [
                    'name' => $name,
                    'role' => $role,
                    'description' => $description,
                    'tags' => $tags,
                    'categories' => $categories,
                    'experience_years' => $years,
                    'completed_projects' => $projects,
                    'quote' => $quote,
                    'image' => $image,
                    'sort_order' => $index + 1,
                ],
            );
        }
    }
}