<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class SudokuGame extends Model
{
    use HasFactory;

    protected $fillable = [
        'user_id',
        'child_profile_id',
        'difficulty',
        'puzzle',
        'solution',
        'current_state',
        'hints_used',
        'time_seconds',
        'is_completed',
        'completed_at',
    ];

    protected function casts(): array
    {
        return [
            'puzzle' => 'array',
            'solution' => 'array',
            'current_state' => 'array',
            'is_completed' => 'boolean',
            'completed_at' => 'datetime',
        ];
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
     * Get formatted time.
     */
    public function getFormattedTimeAttribute(): string
    {
        $minutes = floor($this->time_seconds / 60);
        $seconds = $this->time_seconds % 60;
        
        return sprintf('%d:%02d', $minutes, $seconds);
    }

    /**
     * Check if solution is correct.
     */
    public function checkSolution(): bool
    {
        return $this->current_state === $this->solution;
    }

    /**
     * Scope for completed games.
     */
    public function scopeCompleted($query)
    {
        return $query->where('is_completed', true);
    }

    /**
     * Scope for difficulty.
     */
    public function scopeDifficulty($query, string $difficulty)
    {
        return $query->where('difficulty', $difficulty);
    }
}

