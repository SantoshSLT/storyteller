<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Carbon\Carbon;

class UsageLog extends Model
{
    use HasFactory;

    protected $fillable = [
        'user_id',
        'child_profile_id',
        'feature',
        'count',
        'period_start',
        'period_end',
    ];

    protected function casts(): array
    {
        return [
            'period_start' => 'date',
            'period_end' => 'date',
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
     * Get or create usage log for current week.
     */
    public static function getCurrentWeekLog(int $userId, string $feature, ?int $childProfileId = null): self
    {
        $periodStart = Carbon::now()->startOfWeek();
        $periodEnd = Carbon::now()->endOfWeek();

        return static::firstOrCreate(
            [
                'user_id' => $userId,
                'child_profile_id' => $childProfileId,
                'feature' => $feature,
                'period_start' => $periodStart,
            ],
            [
                'period_end' => $periodEnd,
                'count' => 0,
            ]
        );
    }

    /**
     * Increment usage count.
     */
    public function incrementCount(): void
    {
        $this->increment('count');
    }

    /**
     * Check if limit is reached.
     */
    public function isLimitReached(int $limit): bool
    {
        return $this->count >= $limit;
    }

    /**
     * Get remaining count.
     */
    public function getRemainingCount(int $limit): int
    {
        return max(0, $limit - $this->count);
    }

    /**
     * Scope for current week.
     */
    public function scopeCurrentWeek($query)
    {
        $periodStart = Carbon::now()->startOfWeek();
        return $query->where('period_start', $periodStart);
    }

    /**
     * Scope for feature.
     */
    public function scopeFeature($query, string $feature)
    {
        return $query->where('feature', $feature);
    }
}

