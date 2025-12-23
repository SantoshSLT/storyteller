<?php

namespace App\Http\Controllers;

use App\Models\Story;
use App\Models\ActivityLog;
use App\Models\UsageLog;
use Illuminate\Http\Request;
use Inertia\Inertia;

class StoryController extends Controller
{
    /**
     * Display story listing page.
     */
    public function index(Request $request)
    {
        $query = Story::published();

        // Filters
        if ($request->filled('category')) {
            $query->category($request->category);
        }

        if ($request->filled('language')) {
            $query->language($request->language);
        }

        if ($request->filled('age')) {
            $query->forAge((int) $request->age);
        }

        if ($request->filled('search')) {
            $query->search($request->search);
        }

        // Sorting
        $sortBy = $request->get('sort', 'created_at');
        $sortDir = $request->get('dir', 'desc');
        $query->orderBy($sortBy, $sortDir);

        $stories = $query->paginate(12)->withQueryString();

        // Format stories with URLs
        $stories->getCollection()->transform(function ($story) {
            return [
                'id' => $story->id,
                'title' => $story->title,
                'slug' => $story->slug,
                'description' => $story->description,
                'category' => $story->category,
                'language_code' => $story->language_code,
                'age_min' => $story->age_min,
                'age_max' => $story->age_max,
                'thumbnail' => $story->thumbnail_url,
                'images' => $story->image_urls,
                'duration_estimate' => $story->duration_estimate,
                'is_premium' => $story->is_premium,
                'rating' => $story->rating,
                'rating_count' => $story->rating_count,
                'tags' => $story->tags,
                'author' => $story->author,
                'created_at' => $story->created_at,
            ];
        });

        return Inertia::render('Stories/Index', [
            'stories' => $stories,
            'filters' => $request->only(['category', 'language', 'age', 'search', 'sort', 'dir']),
        ]);
    }

    /**
     * Display a single story.
     */
    public function show(Request $request, $slug)
    {
        // Try to find story by slug, with fallback patterns
        $story = Story::where('slug', $slug)
            ->orWhere('slug', 'the-' . $slug)
            ->orWhere('slug', str_replace('the-', '', $slug))
            ->first();
        
        if (!$story) {
            abort(404, 'Story not found');
        }
        
        // Check if story is published (unless admin)
        if (!$story->is_published && !$request->user()?->isSuperAdmin()) {
            abort(404);
        }

        // Check if story is premium and user doesn't have premium
        $isPremium = $request->user()?->hasPremium() ?? false;
        
        if ($story->is_premium && !$isPremium) {
            // Still show the story but mark as locked
            $story->text = substr($story->text, 0, 500) . '...';
        }

        // Load audio files
        $story->load('audioFiles');

        // Increment view count
        $story->incrementViews();

        // Log activity
        if ($request->user()) {
            ActivityLog::log(
                'view_story',
                $request->user()->id,
                session('active_child_profile_id'),
                Story::class,
                $story->id
            );

            // Track usage for free users
            if (!$isPremium) {
                $usageLog = UsageLog::getCurrentWeekLog(
                    $request->user()->id,
                    'stories',
                    session('active_child_profile_id')
                );
                $usageLog->incrementCount();
            }
        }

        return Inertia::render('Stories/Show', [
            'story' => [
                'id' => $story->id,
                'title' => $story->title,
                'slug' => $story->slug,
                'description' => $story->description,
                'text' => $story->text,
                'category' => $story->category,
                'language_code' => $story->language_code,
                'age_min' => $story->age_min,
                'age_max' => $story->age_max,
                'thumbnail' => $story->thumbnail_url,
                'images' => $story->image_urls,
                'duration_estimate' => $story->duration_estimate,
                'is_premium' => $story->is_premium,
                'rating' => $story->rating,
                'rating_count' => $story->rating_count,
                'tags' => $story->tags,
                'author' => $story->author,
                'view_count' => $story->view_count,
                'created_at' => $story->created_at,
            ],
            'isPremium' => $isPremium,
            'isLocked' => $story->is_premium && !$isPremium,
        ]);
    }

    /**
     * API: Get stories list.
     */
    public function apiIndex(Request $request)
    {
        $query = Story::published()
            ->select(['id', 'title', 'slug', 'description', 'language_code', 
                     'age_min', 'age_max', 'category', 'thumbnail_path', 
                     'duration_estimate', 'is_premium', 'rating', 'rating_count']);

        // Filters
        if ($request->filled('category')) {
            $query->category($request->category);
        }

        if ($request->filled('language')) {
            $query->language($request->language);
        }

        if ($request->filled('age')) {
            $query->forAge((int) $request->age);
        }

        if ($request->filled('search')) {
            $query->search($request->search);
        }

        $stories = $query->orderBy('created_at', 'desc')
                        ->paginate($request->get('per_page', 20));

        return response()->json($stories);
    }

    /**
     * API: Get single story.
     */
    public function apiShow(Request $request, Story $story)
    {
        if (!$story->is_published) {
            return response()->json(['message' => 'Story not found'], 404);
        }

        $isPremium = $request->user()?->hasPremium() ?? false;

        // Load audio files
        $story->load('audioFiles');

        // Check premium access
        if ($story->is_premium && !$isPremium) {
            return response()->json([
                'story' => $story->only(['id', 'title', 'slug', 'description', 
                                        'language_code', 'age_min', 'age_max', 
                                        'category', 'thumbnail_path', 'images',
                                        'duration_estimate', 'is_premium']),
                'is_locked' => true,
                'message' => 'Premium subscription required for full access',
            ]);
        }

        // Log activity and track usage
        if ($request->user()) {
            ActivityLog::log(
                'view_story',
                $request->user()->id,
                session('active_child_profile_id'),
                Story::class,
                $story->id
            );
        }

        $story->incrementViews();

        return response()->json([
            'story' => $story,
            'is_locked' => false,
        ]);
    }

    /**
     * API: Rate a story.
     */
    public function rate(Request $request, Story $story)
    {
        $validated = $request->validate([
            'rating' => ['required', 'integer', 'min:1', 'max:5'],
        ]);

        $story->updateRating($validated['rating']);

        return response()->json([
            'message' => 'Rating submitted successfully',
            'rating' => $story->rating,
            'rating_count' => $story->rating_count,
        ]);
    }
}

