<?php

use Illuminate\Http\Request;
use Illuminate\Support\Facades\Route;
use App\Http\Controllers\AuthController;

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