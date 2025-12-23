<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class ChildProfile extends Model
{
    use HasFactory;

    protected $fillable = [
        'user_id',
        'name',
        'birth_date',
        'age',
        'avatar',
        'preferences',
        'is_active',
    ];

    protected function casts(): array
    {
        return [
            'birth_date' => 'date',
            'preferences' => 'array',
            'is_active' => 'boolean',
        ];
    }

    /**
     * Get the parent user.
     */
    public function user()
    {
        return $this->belongsTo(User::class);
    }

    /**
     * Get calculated age from birth_date.
     */
    public function getCalculatedAgeAttribute(): ?int
    {
        if ($this->birth_date) {
            return $this->birth_date->age;
        }
        return $this->age;
    }

    /**
     * Get the child's drawings.
     */
    public function drawings()
    {
        return $this->hasMany(Drawing::class);
    }

    /**
     * Get the child's quiz attempts.
     */
    public function quizAttempts()
    {
        return $this->hasMany(QuizAttempt::class);
    }

    /**
     * Get the child's sudoku games.
     */
    public function sudokuGames()
    {
        return $this->hasMany(SudokuGame::class);
    }

    /**
     * Get the child's usage logs.
     */
    public function usageLogs()
    {
        return $this->hasMany(UsageLog::class);
    }

    /**
     * Get preferred language from preferences.
     */
    public function getPreferredLanguageAttribute(): string
    {
        return $this->preferences['preferred_language'] ?? 'en';
    }

    /**
     * Scope for active profiles.
     */
    public function scopeActive($query)
    {
        return $query->where('is_active', true);
    }
}

