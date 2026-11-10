<?php

namespace Tests\Feature;

use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Laravel\Sanctum\Sanctum;
use Tests\TestCase;

class LearnTest extends TestCase
{
    // Rebuild the test database before each test, so every test starts empty
    use RefreshDatabase;

    // The first Basic lesson in config/learn.php
    private const LESSON = 'marketing-basics';

    // "done" for one lesson in the GET /api/learn list
    private function isDone(string $slug): bool
    {
        $lesson = collect($this->getJson('/api/learn')->json())->firstWhere('slug', $slug);

        return $lesson['done'];
    }

    public function test_guest_cannot_see_lessons(): void
    {
        $this->getJson('/api/learn')->assertStatus(401);
    }

    public function test_every_lesson_starts_not_done(): void
    {
        Sanctum::actingAs(User::factory()->create());

        $response = $this->getJson('/api/learn');

        // Every lesson in the config is listed, and none is finished yet
        $response->assertOk()->assertJsonCount(count(config('learn')));
        $this->assertNotContains(true, array_column($response->json(), 'done'));
    }

    public function test_finished_lesson_is_saved_for_that_user_only(): void
    {
        $maham = User::factory()->create();
        $other = User::factory()->create();

        Sanctum::actingAs($maham);
        $this->postJson('/api/learn/' . self::LESSON . '/complete')
            ->assertOk()
            ->assertJson(['slug' => self::LESSON, 'done' => true]);

        $this->assertDatabaseHas('lesson_progress', ['user_id' => $maham->id, 'lesson_slug' => self::LESSON]);
        $this->assertTrue($this->isDone(self::LESSON));

        // Someone else on the same app still sees it as not done
        Sanctum::actingAs($other);
        $this->assertFalse($this->isDone(self::LESSON));
    }

    public function test_finishing_a_lesson_twice_keeps_one_record(): void
    {
        $user = User::factory()->create();
        Sanctum::actingAs($user);

        $this->postJson('/api/learn/' . self::LESSON . '/complete')->assertOk();
        $this->postJson('/api/learn/' . self::LESSON . '/complete')->assertOk();

        $this->assertDatabaseCount('lesson_progress', 1);
    }

    public function test_lesson_can_be_marked_as_not_done(): void
    {
        $user = User::factory()->create();
        Sanctum::actingAs($user);

        $this->postJson('/api/learn/' . self::LESSON . '/complete')->assertOk();
        $this->deleteJson('/api/learn/' . self::LESSON . '/complete')
            ->assertOk()
            ->assertJson(['slug' => self::LESSON, 'done' => false]);

        $this->assertDatabaseMissing('lesson_progress', ['user_id' => $user->id]);
        $this->assertFalse($this->isDone(self::LESSON));
    }

    public function test_unknown_lesson_returns_404(): void
    {
        Sanctum::actingAs(User::factory()->create());

        $this->postJson('/api/learn/not-a-real-lesson/complete')
            ->assertStatus(404)
            ->assertJsonPath('message', 'Lesson not found.');

        // Nothing was saved for a lesson that does not exist
        $this->assertDatabaseCount('lesson_progress', 0);
    }
}