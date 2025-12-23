<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Models\Drawing;
use Illuminate\Http\Request;
use Inertia\Inertia;

class ModerationController extends Controller
{
    /**
     * Display admin moderation dashboard.
     */
    public function index(Request $request)
    {
        // Get flagged content
        $flaggedDrawings = Drawing::where('is_flagged', true)
                                 ->orWhere('is_approved', false)
                                 ->with('user:id,name,email')
                                 ->latest()
                                 ->paginate(20);

        $flaggedDrawings->getCollection()->transform(function ($drawing) {
            return [
                'id' => $drawing->id,
                'title' => $drawing->title,
                'user' => $drawing->user ? [
                    'id' => $drawing->user->id,
                    'name' => $drawing->user->name,
                    'email' => $drawing->user->email,
                ] : null,
                'drawing_url' => asset('storage/' . $drawing->drawing_path),
                'is_flagged' => $drawing->is_flagged,
                'is_approved' => $drawing->is_approved,
                'is_shared' => $drawing->is_shared,
                'created_at' => $drawing->created_at,
            ];
        });

        // Stats
        $stats = [
            'pending_approval' => Drawing::where('is_approved', false)->where('is_shared', true)->count(),
            'flagged_content' => Drawing::where('is_flagged', true)->count(),
            'total_shared' => Drawing::where('is_shared', true)->count(),
        ];

        return Inertia::render('Admin/Moderation/Index', [
            'drawings' => $flaggedDrawings,
            'stats' => $stats,
            'filters' => $request->only(['status']),
        ]);
    }

    /**
     * Approve a drawing.
     */
    public function approve($id)
    {
        $drawing = Drawing::findOrFail($id);
        $drawing->is_approved = true;
        $drawing->is_flagged = false;
        $drawing->save();

        return redirect()->back()->with('success', 'Drawing approved successfully!');
    }

    /**
     * Reject/Flag a drawing.
     */
    public function reject($id)
    {
        $drawing = Drawing::findOrFail($id);
        $drawing->is_approved = false;
        $drawing->is_flagged = true;
        $drawing->is_shared = false;
        $drawing->save();

        return redirect()->back()->with('success', 'Drawing rejected and flagged!');
    }
}

