<?php

use App\Http\Controllers\LoginController;
use App\Http\Controllers\PortfolioController;
use App\Http\Controllers\ProfileController;
use App\Http\Controllers\RegistrationController;
use Illuminate\Http\JsonResponse;
use Illuminate\Support\Facades\Route;
use App\Http\Controllers\ExpertController;

Route::get('/', function () {
    return redirect('/index.html');   // ganti dengan file halaman utamamu
});

Route::get('/csrf-token', function (): JsonResponse {
    return response()->json(['token' => csrf_token()]);
})->name('csrf-token');

Route::post('/register', [RegistrationController::class, 'store'])
    ->middleware('throttle:5,1')
    ->name('register.store');

Route::post('/login', [LoginController::class, 'store'])
    ->middleware('throttle:5,1')
    ->name('login.store');

Route::get('/profile-data', [ProfileController::class, 'show'])
    ->middleware('auth')
    ->name('profile.show');
Route::get('/admin-data', function () {
    return response()->json(['message' => 'Halo admin']);
})
    ->middleware(['auth', 'admin'])
    ->name('admin.data');
    Route::get('/portfolios', [PortfolioController::class, 'index'])
    ->name('portfolios.index');

Route::middleware(['auth', 'admin'])->group(function (): void {
    Route::post('/portfolios', [PortfolioController::class, 'store'])
        ->name('portfolios.store');
    Route::put('/portfolios/{portfolio}', [PortfolioController::class, 'update'])
        ->name('portfolios.update');
    Route::delete('/portfolios/{portfolio}', [PortfolioController::class, 'destroy'])
        ->name('portfolios.destroy');

        
});

Route::get('/experts', [ExpertController::class, 'index'])->name('experts.index');

Route::middleware(['auth', 'admin'])->prefix('admin')->name('admin.')->group(function () {
    Route::post('/experts', [ExpertController::class, 'store'])->name('experts.store');
    Route::post('/experts/{expert}', [ExpertController::class, 'update'])->name('experts.update');
    Route::delete('/experts/{expert}', [ExpertController::class, 'destroy'])->name('experts.destroy');
});