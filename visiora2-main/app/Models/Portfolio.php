<?php

namespace App\Models;

use App\Enums\PortfolioCategory;
use Database\Factories\PortfolioFactory;
use Illuminate\Database\Eloquent\Attributes\Fillable;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

#[Fillable(['title', 'description', 'category', 'image', 'tags', 'href', 'sort_order'])]
class Portfolio extends Model
{
    /** @use HasFactory<PortfolioFactory> */
    use HasFactory;

    /**
     * @return array<string, mixed>
     */
    protected function casts(): array
    {
        return [
            'category' => PortfolioCategory::class,
            'tags' => 'array',
            'sort_order' => 'integer',
        ];
    }
}