<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Models\Story;
use App\Models\User;
use App\Models\Subscription;
use App\Models\UsageLog;
use Illuminate\Http\Request;
use Inertia\Inertia;

class AnalyticsController extends Controller
{
    /**
     * Display admin analytics dashboard.
     */
    public function index(Request $request)
    {
        // Basic stats
        $stats = [
            'total_users' => User::count(),
            'total_stories' => Story::count(),
            'published_stories' => Story::where('is_published', true)->count(),
            'total_subscriptions' => Subscription::count(),
            'active_subscriptions' => Subscription::where('status', 'active')->count(),
            'premium_subscriptions' => Subscription::where('plan', 'premium')->where('status', 'active')->count(),
        ];

        // Recent activity
        $recentStories = Story::latest()->take(5)->get()->map(fn($s) => [
            'id' => $s->id,
            'title' => $s->title,
            'created_at' => $s->created_at,
            'is_published' => $s->is_published,
        ]);

        $recentUsers = User::latest()->take(5)->get()->map(fn($u) => [
            'id' => $u->id,
            'name' => $u->name,
            'email' => $u->email,
            'created_at' => $u->created_at,
        ]);

        return Inertia::render('Admin/Analytics/Index', [
            'stats' => $stats,
            'recentStories' => $recentStories,
            'recentUsers' => $recentUsers,
            'googleAnalyticsId' => env('GOOGLE_ANALYTICS_ID', ''),
        ]);
    }
}

