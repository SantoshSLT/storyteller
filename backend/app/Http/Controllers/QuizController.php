<?php

namespace App\Http\Controllers;

use App\Models\Quiz;
use Illuminate\Http\Request;
use Inertia\Inertia;

class QuizController extends Controller
{
    /**
     * Display quizzes by type.
     */
    public function index(Request $request, string $type)
    {
        // Validate quiz type
        $validTypes = ['knowledge', 'trivia', 'personality', 'diagnostic'];
        if (!in_array($type, $validTypes)) {
            abort(404);
        }

        $quizzes = Quiz::published()
            ->type($type)
            ->orderBy('created_at', 'desc')
            ->get()
            ->map(fn ($quiz) => [
                'id' => $quiz->id,
                'title' => $quiz->title,
                'slug' => $quiz->slug,
                'description' => $quiz->description,
                'type' => $quiz->type,
                'category' => $quiz->category,
                'age_min' => $quiz->age_min,
                'age_max' => $quiz->age_max,
                'thumbnail' => $quiz->thumbnail_path,
                'is_premium' => $quiz->is_premium,
                'question_count' => $quiz->question_count,
                'time_limit' => $quiz->time_limit_minutes,
            ]);

        return Inertia::render('Games/Quiz', [
            'type' => $type,
            'quizzes' => $quizzes,
        ]);
    }

    /**
     * Display a single quiz.
     */
    public function show(Request $request, Quiz $quiz)
    {
        // Check if quiz is published (unless admin)
        if (!$quiz->is_published && !$request->user()?->isSuperAdmin()) {
            abort(404);
        }

        // Check if quiz is premium and user doesn't have premium
        $isPremium = $request->user()?->hasPremium() ?? false;
        
        if ($quiz->is_premium && !$isPremium) {
            // Redirect to subscription page
            return redirect()->route('subscription.index')
                ->with('message', 'This quiz is available for premium members only.');
        }

        return Inertia::render('Games/QuizShow', [
            'quiz' => [
                'id' => $quiz->id,
                'title' => $quiz->title,
                'slug' => $quiz->slug,
                'description' => $quiz->description,
                'type' => $quiz->type,
                'category' => $quiz->category,
                'questions' => $quiz->questions,
                'time_limit' => $quiz->time_limit_minutes,
            ],
        ]);
    }
}

