<?php

namespace App\Http\Controllers;

use App\Models\Expert;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Http\UploadedFile;
use Illuminate\Support\Str;
use Illuminate\Validation\Rule;

class ExpertController extends Controller
{
    private const IMAGE_DIRECTORY = 'images/experts';

    public function index(): JsonResponse
    {
        $experts = Expert::query()->orderBy('sort_order')->orderBy('id')->get();

        return response()->json(['data' => $experts]);
    }

    public function store(Request $request): JsonResponse
    {
        $validated = $request->validate($this->rules());
        $attributes = $this->attributesFrom($validated);

        if ($request->hasFile('image')) {
            $attributes['image'] = $this->storeImage($request->file('image'));
        }

        $attributes['sort_order'] ??= ((int) Expert::max('sort_order')) + 1;

        $expert = Expert::create($attributes);

        return response()->json(['data' => $expert], 201);
    }

    public function update(Request $request, Expert $expert): JsonResponse
    {
        $validated = $request->validate($this->rules($expert));
        $attributes = $this->attributesFrom($validated);

        if ($request->hasFile('image')) {
            $this->deleteManagedImage($expert->image);
            $attributes['image'] = $this->storeImage($request->file('image'));
        }

        $expert->update($attributes);

        return response()->json(['data' => $expert->fresh()]);
    }

    public function destroy(Expert $expert): JsonResponse
    {
        $this->deleteManagedImage($expert->image);
        $expert->delete();

        return response()->json(['message' => 'Ahli berhasil dihapus.']);
    }

    /**
     * @return array<string, mixed>
     */
    private function rules(?Expert $expert = null): array
    {
        return [
            'name' => ['required', 'string', 'max:120'],
            'role' => ['required', 'string', 'max:120'],
            'description' => ['required', 'string', 'max:500'],
            'tags' => ['required', 'array', 'min:1', 'max:4'],
            'tags.*' => ['required', 'string', 'max:40'],
            'categories' => ['required', 'array', 'min:1'],
            'categories.*' => ['required', Rule::in(Expert::CATEGORIES)],
            'experience_years' => ['required', 'integer', 'min:0', 'max:80'],
            'completed_projects' => ['required', 'integer', 'min:0', 'max:9999'],
            'rating_label' => ['nullable', 'string', 'max:40'],
            'quote' => ['required', 'string', 'max:300'],
            'room_chat' => [
                'nullable',
                'regex:/^rc[a-z]+\.html$/',
                Rule::unique('experts', 'room_chat')->ignore($expert?->id),
            ],
            'sort_order' => ['nullable', 'integer', 'min:0', 'max:65535'],
            'image' => ['nullable', 'file', 'mimes:jpg,jpeg,png,webp', 'max:2048'],
        ];
    }

    /**
     * Hanya kolom yang diizinkan yang diteruskan ke model.
     *
     * @param  array<string, mixed>  $validated
     * @return array<string, mixed>
     */
    private function attributesFrom(array $validated): array
    {
        $attributes = collect($validated)->except('image')->all();

        if (array_key_exists('rating_label', $attributes) && blank($attributes['rating_label'])) {
            unset($attributes['rating_label']);
        }

        return $attributes;
    }

    private function storeImage(UploadedFile $file): string
    {
        $filename = Str::uuid().'.'.$file->extension();
        $file->move(public_path(self::IMAGE_DIRECTORY), $filename);

        return self::IMAGE_DIRECTORY.'/'.$filename;
    }

    /** Hanya hapus foto hasil upload admin, bukan aset bawaan situs. */
    private function deleteManagedImage(?string $path): void
    {
        if ($path && Str::startsWith($path, self::IMAGE_DIRECTORY.'/') && ! Str::contains($path, '..')) {
            @unlink(public_path($path));
        }
    }
}
