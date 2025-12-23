<?php

namespace App\Http\Controllers;

use App\Models\UsageLog;
use Illuminate\Http\Request;

class UsageController extends Controller
{
    protected array $limits = [
        'stories' => 10,
        'sudoku' => 20,
        'quiz' => 20,
        'drawing' => 20,
    ];

    /**
     * Get usage status for current user.
     */
    public function status(Request $request)
    {
        $user = $request->user();
        $childProfileId = session('active_child_profile_id');

        // Premium users have unlimited access
        if ($user->hasPremium()) {
            return response()->json([
                'is_premium' => true,
                'usage' => [],
            ]);
        }

        $usage = [];
        foreach ($this->limits as $feature => $limit) {
            $log = UsageLog::getCurrentWeekLog($user->id, $feature, $childProfileId);
            $usage[$feature] = [
                'count' => $log->count,
                'limit' => $limit,
                'remaining' => $log->getRemainingCount($limit),
                'is_limited' => $log->isLimitReached($limit),
            ];
        }

        return response()->json([
            'is_premium' => false,
            'usage' => $usage,
            'period_end' => now()->endOfWeek()->toIso8601String(),
        ]);
    }

    /**
     * Check if feature is available.
     */
    public function check(Request $request)
    {
        $validated = $request->validate([
            'feature' => ['required', 'string', 'in:stories,sudoku,quiz,drawing'],
        ]);

        $user = $request->user();
        $feature = $validated['feature'];

        // Premium users have unlimited access
        if ($user->hasPremium()) {
            return response()->json([
                'allowed' => true,
                'is_premium' => true,
            ]);
        }

        $limit = $this->limits[$feature] ?? 20;
        $log = UsageLog::getCurrentWeekLog(
            $user->id,
            $feature,
            session('active_child_profile_id')
        );

        if ($log->isLimitReached($limit)) {
            return response()->json([
                'allowed' => false,
                'is_premium' => false,
                'remaining' => 0,
                'message' => "You've reached your weekly limit for {$feature}. Upgrade to Premium for unlimited access!",
            ]);
        }

        return response()->json([
            'allowed' => true,
            'is_premium' => false,
            'remaining' => $log->getRemainingCount($limit),
        ]);
    }

    /**
     * Track feature usage.
     */
    public function track(Request $request)
    {
        $validated = $request->validate([
            'feature' => ['required', 'string', 'in:stories,sudoku,quiz,drawing'],
        ]);

        $user = $request->user();

        // Don't track for premium users
        if ($user->hasPremium()) {
            return response()->json(['tracked' => false, 'is_premium' => true]);
        }

        $log = UsageLog::getCurrentWeekLog(
            $user->id,
            $validated['feature'],
            session('active_child_profile_id')
        );
        $log->incrementCount();

        $limit = $this->limits[$validated['feature']] ?? 20;

        return response()->json([
            'tracked' => true,
            'count' => $log->count,
            'remaining' => $log->getRemainingCount($limit),
        ]);
    }
}

