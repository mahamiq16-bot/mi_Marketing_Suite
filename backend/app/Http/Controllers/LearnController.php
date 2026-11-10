<?php

namespace App\Http\Controllers;

use App\Models\LessonProgress;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

// The Learn section (FR-9): lessons come from config/learn.php,
// and each user's finished lessons are saved in the lesson_progress table
class LearnController extends Controller
{
    // All lessons, each with "done" for the logged-in user
    public function index(Request $request): JsonResponse
    {
        $doneSlugs = LessonProgress::where('user_id', $request->user()->id)
            ->pluck('lesson_slug')
            ->all();

        $lessons = collect(config('learn'))->map(fn ($lesson) => [
            'slug' => $lesson['slug'],
            'title' => $lesson['title'],
            'emoji' => $lesson['emoji'],
            'level' => $lesson['level'],
            'done' => in_array($lesson['slug'], $doneSlugs),
        ]);

        return response()->json($lessons);
    }

    // One lesson in full: its text and tip
    public function show(string $slug): JsonResponse
    {
        $lesson = $this->findLesson($slug);

        if (! $lesson) {
            return response()->json(['message' => 'Lesson not found.'], 404);
        }

        return response()->json($lesson);
    }

    // Mark a lesson as finished. Doing it twice is harmless: there is still one row.
    public function complete(Request $request, string $slug): JsonResponse
    {
        if (! $this->findLesson($slug)) {
            return response()->json(['message' => 'Lesson not found.'], 404);
        }

        LessonProgress::firstOrCreate([
            'user_id' => $request->user()->id,
            'lesson_slug' => $slug,
        ]);

        return response()->json(['slug' => $slug, 'done' => true]);
    }

    // Mark a lesson as not finished again
    public function undo(Request $request, string $slug): JsonResponse
    {
        if (! $this->findLesson($slug)) {
            return response()->json(['message' => 'Lesson not found.'], 404);
        }

        LessonProgress::where('user_id', $request->user()->id)
            ->where('lesson_slug', $slug)
            ->delete();

        return response()->json(['slug' => $slug, 'done' => false]);
    }

    // The lesson with this slug, or null if there is none
    private function findLesson(string $slug): ?array
    {
        return collect(config('learn'))->firstWhere('slug', $slug);
    }
}