<?php

namespace App\Http\Controllers;

use App\Enums\PortfolioCategory;
use App\Http\Resources\PortfolioResource;
use App\Models\Portfolio;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\AnonymousResourceCollection;
use Illuminate\Http\Response;
use Illuminate\Support\Facades\Storage;
use Illuminate\Support\Str;
use Illuminate\Validation\Rule;

class PortfolioController extends Controller
{
    private const UPLOAD_DIRECTORY = 'portfolio';

    private const UPLOAD_URL_PREFIX = 'storage/portfolio/';

    public function index(): AnonymousResourceCollection
    {
        return PortfolioResource::collection(
            Portfolio::query()->orderBy('sort_order')->orderBy('id')->get(),
        );
    }

    public function store(Request $request): JsonResponse
    {
        $validated = $this->validatePortfolio($request);

        $portfolio = Portfolio::create([
            ...$this->attributesFrom($validated),
            'image' => $request->hasFile('image') ? $this->storeImage($request) : null,
            'sort_order' => ((int) Portfolio::query()->max('sort_order')) + 1,
        ]);

        return (new PortfolioResource($portfolio))
            ->response()
            ->setStatusCode(201);
    }

    public function update(Request $request, Portfolio $portfolio): PortfolioResource
    {
        $validated = $this->validatePortfolio($request);

        $attributes = $this->attributesFrom($validated);

        if ($request->hasFile('image')) {
            $this->deleteUploadedImage($portfolio->image);
            $attributes['image'] = $this->storeImage($request);
        }

        $portfolio->update($attributes);

        return new PortfolioResource($portfolio);
    }

    public function destroy(Portfolio $portfolio): Response
    {
        $this->deleteUploadedImage($portfolio->image);
        $portfolio->delete();

        return response()->noContent();
    }

    /**
     * @return array<string, mixed>
     */
    private function validatePortfolio(Request $request): array
    {
        return $request->validate([
            'title' => ['required', 'string', 'max:120'],
            'description' => ['required', 'string', 'max:500'],
            'category' => ['required', Rule::enum(PortfolioCategory::class)],
            'tags' => ['nullable', 'array', 'max:6'],
            'tags.*' => ['required', 'string', 'max:30'],
            'href' => ['nullable', 'string', 'max:255', 'regex:/^(https?:\/\/\S+|[\w.\-\/]+(\?\S*)?(#\S*)?)$/'],
            'image' => ['nullable', 'image', 'mimes:jpg,jpeg,png,webp', 'max:2048'],
        ]);
    }

    /**
     * @param  array<string, mixed>  $validated
     * @return array<string, mixed>
     */
    private function attributesFrom(array $validated): array
    {
        return [
            'title' => $validated['title'],
            'description' => $validated['description'],
            'category' => $validated['category'],
            'tags' => array_values($validated['tags'] ?? []),
            'href' => $validated['href'] ?? null,
        ];
    }

    private function storeImage(Request $request): string
    {
        $path = $request->file('image')->store(self::UPLOAD_DIRECTORY, 'public');

        return 'storage/'.$path;
    }

    private function deleteUploadedImage(?string $image): void
    {
        if ($image !== null && Str::startsWith($image, self::UPLOAD_URL_PREFIX)) {
            Storage::disk('public')->delete(Str::after($image, 'storage/'));
        }
    }
}