<?php

use Illuminate\Http\Request;
use Illuminate\Support\Facades\Route;
use App\Http\Controllers\AuthController;
use App\Http\Controllers\ProfileController;
use App\Http\Controllers\ContentController;
use App\Http\Controllers\GuidanceController;



Route::get('/user', function (Request $request) {
    return $request->user();
})->middleware('auth:sanctum');

Route::get('/ping', function () {
    return ['status' => 'ok', 'app' => 'MI Marketing Suite'];
});
Route::post('/register', [AuthController::class, 'register'])->middleware('throttle:register');

Route::post('/login', [AuthController::class, 'login'])->middleware('throttle:login');
// for logout 
Route::post('/logout', [AuthController::class, 'logout'])->middleware('auth:sanctum');

Route::middleware('auth:sanctum')->group(function () {

    Route::get('/profiles', [ProfileController::class, 'index']);
    Route::post('/profiles', [ProfileController::class, 'store']);
    Route::put('/profiles/{id}', [ProfileController::class, 'update'])->whereNumber('id');
    Route::post('/generate', [ContentController::class, 'generate'])->middleware('throttle:generate');
    Route::get('/history', [ContentController::class, 'history']);
    Route::get('/guidance', [GuidanceController::class, 'show']);
    Route::put('/content/{id}', [ContentController::class, 'update'])->whereNumber('id');
    Route::delete('/content/{id}', [ContentController::class, 'destroy'])->whereNumber('id');
});