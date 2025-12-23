<?php

namespace App\Http\Controllers\Auth;

use App\Http\Controllers\Controller;
use App\Models\ChildProfile;
use Illuminate\Http\Request;

class ChildProfileController extends Controller
{
    /**
     * Get all child profiles for the current user.
     */
    public function index(Request $request)
    {
        $profiles = $request->user()
            ->childProfiles()
            ->orderBy('name')
            ->get();

        return response()->json(['profiles' => $profiles]);
    }

    /**
     * Create a new child profile.
     */
    public function store(Request $request)
    {
        $validated = $request->validate([
            'name' => ['required', 'string', 'max:100'],
            'birth_date' => ['nullable', 'date', 'before:today'],
            'age' => ['nullable', 'integer', 'min:2', 'max:12'],
            'avatar' => ['nullable', 'string'],
            'preferences' => ['nullable', 'array'],
        ]);

        // Check max profiles limit
        $profileCount = $request->user()->childProfiles()->count();
        if ($profileCount >= 5) {
            return response()->json([
                'message' => 'Maximum number of child profiles reached (5)',
            ], 422);
        }

        $validated['user_id'] = $request->user()->id;
        $profile = ChildProfile::create($validated);

        return response()->json([
            'profile' => $profile,
            'message' => 'Child profile created successfully',
        ], 201);
    }

    /**
     * Get a specific child profile.
     */
    public function show(Request $request, ChildProfile $profile)
    {
        // Ensure the profile belongs to the current user
        if ($profile->user_id !== $request->user()->id) {
            return response()->json(['message' => 'Unauthorized'], 403);
        }

        return response()->json(['profile' => $profile]);
    }

    /**
     * Update a child profile.
     */
    public function update(Request $request, ChildProfile $profile)
    {
        // Ensure the profile belongs to the current user
        if ($profile->user_id !== $request->user()->id) {
            return response()->json(['message' => 'Unauthorized'], 403);
        }

        $validated = $request->validate([
            'name' => ['sometimes', 'string', 'max:100'],
            'birth_date' => ['nullable', 'date', 'before:today'],
            'age' => ['nullable', 'integer', 'min:2', 'max:12'],
            'avatar' => ['nullable', 'string'],
            'preferences' => ['nullable', 'array'],
            'is_active' => ['sometimes', 'boolean'],
        ]);

        $profile->update($validated);

        return response()->json([
            'profile' => $profile,
            'message' => 'Child profile updated successfully',
        ]);
    }

    /**
     * Delete a child profile.
     */
    public function destroy(Request $request, ChildProfile $profile)
    {
        // Ensure the profile belongs to the current user
        if ($profile->user_id !== $request->user()->id) {
            return response()->json(['message' => 'Unauthorized'], 403);
        }

        $profile->delete();

        return response()->json([
            'message' => 'Child profile deleted successfully',
        ]);
    }

    /**
     * Set active child profile for session.
     */
    public function setActive(Request $request, ChildProfile $profile)
    {
        // Ensure the profile belongs to the current user
        if ($profile->user_id !== $request->user()->id) {
            return response()->json(['message' => 'Unauthorized'], 403);
        }

        // Store in session
        session(['active_child_profile_id' => $profile->id]);

        return response()->json([
            'profile' => $profile,
            'message' => 'Active profile set successfully',
        ]);
    }
}

