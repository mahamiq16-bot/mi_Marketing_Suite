<?php

use Illuminate\Http\Request;
use Illuminate\Support\Facades\Route;
use App\Http\Controllers\AuthController;
use App\Http\Controllers\ProfileController;
use App\Http\Controllers\ContentController;



Route::get('/user', function (Request $request) {
    return $request->user();
})->middleware('auth:sanctum');

Route::get('/ping', function () {
    return ['status' => 'ok', 'app' => 'MI Marketing Suite'];
});
Route::post('/register', [AuthController::class, 'register']);

Route::post('/login', [AuthController::class, 'login']);
// for logout 
Route::post('/logout', [AuthController::class, 'logout'])->middleware('auth:sanctum');

// All profile routes need a valid token
Route::middleware('auth:sanctum')->group(function () {
    Route::get('/profiles', [ProfileController::class, 'index']);
    Route::post('/profiles', [ProfileController::class, 'store']);
    Route::put('/profiles/{id}', [ProfileController::class, 'update']);
    Route::post('/generate', [ContentController::class, 'generate']);    
    Route::get('/history', [ContentController::class, 'history']);
    Route::put('/content/{id}', [ContentController::class, 'update']);
});