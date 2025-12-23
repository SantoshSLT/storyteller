<?php

namespace App\Http\Controllers;

use App\Models\Drawing;
use App\Models\DrawingTemplate;
use App\Models\DrawingShare;
use App\Models\UsageLog;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Storage;
use Illuminate\Support\Str;
use Inertia\Inertia;

class DrawingController extends Controller
{
    protected int $weeklyLimit = 20;

    /**
     * Display drawing page.
     */
    public function index(Request $request)
    {
        $templates = DrawingTemplate::published()
            ->orderBy('category')
            ->orderBy('title')
            ->get()
            ->map(function ($t) use ($request) {
                // Use the same origin as the request to avoid CORS issues
                $baseUrl = $request->getSchemeAndHttpHost();
                
                return [
                    'id' => $t->id,
                    'title' => $t->title,
                    'slug' => $t->slug,
                    'category' => $t->category,
                    'thumbnail' => $t->thumbnail_path ? $baseUrl . '/storage/' . $t->thumbnail_path : null,
                    'image' => $t->image_path ? $baseUrl . '/storage/' . $t->image_path : null,
                    'is_premium' => $t->is_premium,
                ];
            });

        // Get user's drawings
        $myDrawings = [];
        if ($request->user()) {
            $myDrawings = $request->user()
                ->drawings()
                ->with('template:id,title')
                ->latest()
                ->take(12)
                ->get()
                ->map(function ($d) {
                    return [
                        'id' => $d->id,
                        'title' => $d->title ?? $d->template?->title ?? 'Untitled',
                        'thumbnail' => $d->drawing_path ? Storage::disk('public')->url($d->drawing_path) : null,
                        'created_at' => $d->created_at->diffForHumans(),
                    ];
                });
        }

        return Inertia::render('Drawing/Index', [
            'templates' => $templates,
            'myDrawings' => $myDrawings,
        ]);
    }

    /**
     * Get available templates.
     */
    public function templates(Request $request)
    {
        $query = DrawingTemplate::published();

        if ($request->filled('category')) {
            $query->category($request->category);
        }

        $templates = $query->orderBy('title')->get();

        return response()->json([
            'templates' => $templates->map(function ($t) use ($request) {
                // Use the same origin as the request to avoid CORS issues
                $baseUrl = $request->getSchemeAndHttpHost();
                
                return [
                    'id' => $t->id,
                    'title' => $t->title,
                    'slug' => $t->slug,
                    'category' => $t->category,
                    'thumbnail' => $t->thumbnail_path ? $baseUrl . '/storage/' . $t->thumbnail_path : null,
                    'image' => $t->image_path ? $baseUrl . '/storage/' . $t->image_path : null,
                    'is_premium' => $t->is_premium,
                ];
            }),
        ]);
    }

    /**
     * Save a drawing.
     */
    public function store(Request $request)
    {
        $validated = $request->validate([
            'image' => ['required', 'string'], // Base64 encoded image
            'template_id' => ['nullable', 'exists:drawing_templates,id'],
            'title' => ['nullable', 'string', 'max:255'],
            'child_profile_id' => ['nullable', 'exists:child_profiles,id'],
        ]);

        $user = $request->user();
        $sessionId = $request->session()->getId();

        // Calculate expiration date based on subscription
        $expiresAt = null;
        if ($user) {
            // Check usage limit for free users
            if (!$user->hasPremium()) {
                $usageLog = UsageLog::getCurrentWeekLog(
                    $user->id,
                    'drawing',
                    session('active_child_profile_id')
                );

                if ($usageLog->isLimitReached($this->weeklyLimit)) {
                    return response()->json([
                        'message' => 'Weekly drawing limit reached. Upgrade to Premium for unlimited access!',
                        'limit_reached' => true,
                        'remaining' => 0,
                    ], 403);
                }
            }

            // Set expiration: 15 days for free users, 365 days for premium
            $expiresAt = $user->hasPremium() 
                ? now()->addDays(365) 
                : now()->addDays(15);
        } else {
            // Non-logged-in users: 15 days
            $expiresAt = now()->addDays(15);
        }

        // Decode base64 image
        $imageData = $validated['image'];
        if (strpos($imageData, 'data:image') === 0) {
            $imageData = substr($imageData, strpos($imageData, ',') + 1);
        }
        $imageData = base64_decode($imageData);

        if (!$imageData) {
            return response()->json(['message' => 'Invalid image data'], 400);
        }

        // Save to storage
        $filename = Str::uuid() . '.png';
        $storagePath = $user 
            ? "drawings/{$user->id}/{$filename}"
            : "drawings/session/{$sessionId}/{$filename}";
        Storage::disk('public')->put($storagePath, $imageData);

        // Create thumbnail (simplified - in production use image manipulation)
        $thumbnailPath = null;

        // Create drawing record
        $drawing = Drawing::create([
            'user_id' => $user?->id,
            'session_id' => $user ? null : $sessionId,
            'child_profile_id' => $user ? ($validated['child_profile_id'] ?? session('active_child_profile_id')) : null,
            'template_id' => $validated['template_id'] ?? null,
            'title' => $validated['title'] ?? null,
            'drawing_path' => $storagePath,
            'thumbnail_path' => $thumbnailPath,
            'expires_at' => $expiresAt,
        ]);

        // Increment template usage
        if ($drawing->template_id) {
            DrawingTemplate::find($drawing->template_id)?->incrementUseCount();
        }

        // Track usage for free users
        if ($user && !$user->hasPremium()) {
            $usageLog = UsageLog::getCurrentWeekLog(
                $user->id,
                'drawing',
                session('active_child_profile_id')
            );
            $usageLog->incrementCount();
        }

        return response()->json([
            'drawing' => [
                'id' => $drawing->id,
                'url' => Storage::disk('public')->url($storagePath),
                'title' => $drawing->title,
                'expires_at' => $drawing->expires_at?->toIso8601String(),
            ],
            'message' => 'Drawing saved successfully!',
        ], 201);
    }

    /**
     * Get user's drawings (collections).
     */
    public function collections(Request $request)
    {
        $user = $request->user();
        $sessionId = $request->session()->getId();

        $query = Drawing::notExpired()
            ->with('template:id,title')
            ->when($user, function ($q) use ($user) {
                $q->where('user_id', $user->id);
            }, function ($q) use ($sessionId) {
                $q->where('session_id', $sessionId);
            })
            ->when($request->filled('child_profile_id'), function ($q) use ($request) {
                $q->where('child_profile_id', $request->child_profile_id);
            })
            ->latest();

        $drawings = $query->paginate(20);

        return Inertia::render('Profile/Collections', [
            'drawings' => $drawings->through(function ($drawing) use ($request) {
                $baseUrl = $request->getSchemeAndHttpHost();
                return [
                    'id' => $drawing->id,
                    'title' => $drawing->title ?? $drawing->template?->title ?? 'Untitled',
                    'thumbnail' => $drawing->drawing_path 
                        ? $baseUrl . '/storage/' . $drawing->drawing_path 
                        : null,
                    'url' => $drawing->drawing_path 
                        ? $baseUrl . '/storage/' . $drawing->drawing_path 
                        : null,
                    'template_title' => $drawing->template?->title,
                    'created_at' => $drawing->created_at->diffForHumans(),
                    'expires_at' => $drawing->expires_at?->toIso8601String(),
                    'days_remaining' => $drawing->expires_at 
                        ? max(0, now()->diffInDays($drawing->expires_at, false)) 
                        : null,
                ];
            }),
        ]);
    }

    /**
     * Get user's drawings (API endpoint).
     */
    public function myDrawings(Request $request)
    {
        $user = $request->user();
        $sessionId = $request->session()->getId();

        $drawings = Drawing::notExpired()
            ->with('template:id,title')
            ->when($user, function ($q) use ($user) {
                $q->where('user_id', $user->id);
            }, function ($q) use ($sessionId) {
                $q->where('session_id', $sessionId);
            })
            ->when($request->filled('child_profile_id'), function ($q) use ($request) {
                $q->where('child_profile_id', $request->child_profile_id);
            })
            ->latest()
            ->paginate(20);

        return response()->json($drawings);
    }

    /**
     * Delete a drawing.
     */
    public function destroy(Request $request, Drawing $drawing)
    {
        $user = $request->user();
        $sessionId = $request->session()->getId();

        // Check ownership (user or session)
        if ($user && $drawing->user_id !== $user->id) {
            return response()->json(['message' => 'Unauthorized'], 403);
        }
        if (!$user && $drawing->session_id !== $sessionId) {
            return response()->json(['message' => 'Unauthorized'], 403);
        }

        // Delete files
        Storage::disk('public')->delete($drawing->drawing_path);
        if ($drawing->thumbnail_path) {
            Storage::disk('public')->delete($drawing->thumbnail_path);
        }

        $drawing->delete();

        return redirect()->back()->with('success', 'Drawing deleted successfully');
    }

    /**
     * Share a drawing.
     */
    public function share(Request $request, Drawing $drawing)
    {
        // Check ownership
        if ($drawing->user_id !== $request->user()->id) {
            return response()->json(['message' => 'Unauthorized'], 403);
        }

        $validated = $request->validate([
            'platform' => ['required', 'string', 'in:whatsapp,download,gallery'],
        ]);

        // Log the share
        DrawingShare::create([
            'drawing_id' => $drawing->id,
            'user_id' => $request->user()->id,
            'platform' => $validated['platform'],
            'ip_address' => $request->ip(),
            'shared_at' => now(),
        ]);

        // If sharing to gallery, mark as shared (requires approval)
        if ($validated['platform'] === 'gallery') {
            $drawing->update([
                'is_shared' => true,
                'shared_at' => now(),
            ]);
        }

        return response()->json([
            'message' => 'Drawing shared successfully',
            'download_url' => $drawing->url,
        ]);
    }
}

