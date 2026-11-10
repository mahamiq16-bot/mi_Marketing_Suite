<?php

use Illuminate\Http\Request;
use Illuminate\Support\Facades\Route;
use App\Http\Controllers\AuthController;
use App\Http\Controllers\ProfileController;
use App\Http\Controllers\ContentController;
use App\Http\Controllers\GuidanceController;
use App\Http\Controllers\ImageController;
use App\Http\Controllers\LearnController;
use App\Http\Controllers\PasswordResetController;

Route::get('/user', function (Request $request) {
    return $request->user();
})->middleware('auth:sanctum');

Route::get('/ping', function () {
    return ['status' => 'ok', 'app' => 'MI Marketing Suite'];
});

Route::post('/register', [AuthController::class, 'register'])->middleware('throttle:register');
Route::post('/login', [AuthController::class, 'login'])->middleware('throttle:login');

// Forgot password: ask for a reset link, then choose a new password
Route::post('/forgot-password', [PasswordResetController::class, 'forgot'])->middleware('throttle:password');
Route::post('/reset-password', [PasswordResetController::class, 'reset'])->middleware('throttle:password');

Route::post('/logout', [AuthController::class, 'logout'])->middleware('auth:sanctum');

Route::middleware('auth:sanctum')->group(function () {

    // Edit account name (Settings page)
    Route::put('/user', [AuthController::class, 'updateName']);

    Route::get('/profiles', [ProfileController::class, 'index']);
    Route::post('/profiles', [ProfileController::class, 'store']);
    Route::put('/profiles/{id}', [ProfileController::class, 'update'])->whereNumber('id');

    Route::post('/generate', [ContentController::class, 'generate'])->middleware('throttle:generate');
    Route::get('/history', [ContentController::class, 'history']);
    Route::get('/guidance', [GuidanceController::class, 'show']);
    Route::put('/content/{id}', [ContentController::class, 'update'])->whereNumber('id');
    Route::delete('/content/{id}', [ContentController::class, 'destroy'])->whereNumber('id');

    // Image generation
    Route::post('/images', [ImageController::class, 'generate'])->middleware('throttle:images');

    // Learn section: lessons, and each user's finished lessons
    Route::get('/learn', [LearnController::class, 'index']);
    Route::get('/learn/{slug}', [LearnController::class, 'show']);
    Route::post('/learn/{slug}/complete', [LearnController::class, 'complete']);
    Route::delete('/learn/{slug}/complete', [LearnController::class, 'undo']);
});