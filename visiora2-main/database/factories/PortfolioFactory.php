<?php

namespace Database\Factories;

use App\Enums\PortfolioCategory;
use App\Models\Portfolio;
use Illuminate\Database\Eloquent\Factories\Factory;

/**
 * @extends Factory<Portfolio>
 */
class PortfolioFactory extends Factory
{
    /**
     * @return array<string, mixed>
     */
    public function definition(): array
    {
        return [
            'title' => fake()->unique()->sentence(3),
            'description' => fake()->sentence(12),
            'category' => fake()->randomElement(PortfolioCategory::cases()),
            'image' => null,
            'tags' => ['Figma', 'Prototyping'],
            'href' => null,
            'sort_order' => fake()->numberBetween(1, 100),
        ];
    }
}