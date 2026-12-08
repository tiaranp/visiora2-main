<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Attributes\Fillable;
use Illuminate\Database\Eloquent\Model;

#[Fillable([
    'name', 'role', 'description', 'tags', 'categories', 'experience_years',
    'completed_projects', 'rating_label', 'quote', 'image', 'room_chat', 'sort_order',
])]
class Expert extends Model
{
    /** Kategori filter yang dipakai di halaman Tim Ahli. */
    public const CATEGORIES = ['design-directors', 'uiux', 'brand', 'motion'];

    /**
     * @return array<string, string>
     */
    protected function casts(): array
    {
        return [
            'tags' => 'array',
            'categories' => 'array',
        ];
    }
}