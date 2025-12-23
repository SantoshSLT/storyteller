<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class QuizAttempt extends Model
{
    use HasFactory;

    protected $fillable = [
        'quiz_id',
        'user_id',
        'child_profile_id',
        'answers',
        'score',
        'total_questions',
        'time_taken_seconds',
        'is_completed',
    ];

    protected function casts(): array
    {
        return [
            'answers' => 'array',
            'is_completed' => 'boolean',
        ];
    }

    /**
     * Get the quiz.
     */
    public function quiz()
    {
        return $this->belongsTo(Quiz::class);
    }

    /**
     * Get the user.
     */
    public function user()
    {
        return $this->belongsTo(User::class);
    }

    /**
     * Get the child profile.
     */
    public function childProfile()
    {
        return $this->belongsTo(ChildProfile::class);
    }

    /**
     * Get the score percentage.
     */
    public function getScorePercentageAttribute(): float
    {
        if ($this->total_questions === 0) {
            return 0;
        }
        return round(($this->score / $this->total_questions) * 100, 1);
    }

    /**
     * Get formatted time.
     */
    public function getFormattedTimeAttribute(): string
    {
        if (!$this->time_taken_seconds) {
            return '0:00';
        }

        $minutes = floor($this->time_taken_seconds / 60);
        $seconds = $this->time_taken_seconds % 60;
        
        return sprintf('%d:%02d', $minutes, $seconds);
    }

    /**
     * Scope for completed attempts.
     */
    public function scopeCompleted($query)
    {
        return $query->where('is_completed', true);
    }
}

