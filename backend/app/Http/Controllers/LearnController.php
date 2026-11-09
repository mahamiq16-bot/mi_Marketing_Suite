<?php
namespace App\Http\Controllers;
use Illuminate\Http\JsonResponse;
class LearnController extends Controller
{
    public function index(): JsonResponse
    {
        $lessons = collect(config('learn'))->map(fn($l) => [
            'slug'  => $l['slug'],
            'title' => $l['title'],
            'emoji' => $l['emoji'],
            'level' => $l['level'],
        ]);
        return response()->json($lessons);
    }

    public function show(string $slug): JsonResponse
    {
        $lesson = collect(config('learn'))->firstWhere('slug', $slug);
        if (! $lesson) {
            return response()->json(['message' => 'Lesson not found.'], 404);
        }
        return response()->json($lesson);
    }
}