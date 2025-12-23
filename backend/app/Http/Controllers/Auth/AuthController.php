<?php

namespace App\Http\Controllers\Auth;

use App\Http\Controllers\Controller;
use App\Models\User;
use App\Models\ChildProfile;
use App\Models\Subscription;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;
use Illuminate\Support\Facades\Hash;
use Illuminate\Validation\Rules\Password;
use Inertia\Inertia;

class AuthController extends Controller
{
    /**
     * Show login page.
     */
    public function showLogin()
    {
        return Inertia::render('Auth/Login');
    }

    /**
     * Handle login request.
     */
    public function login(Request $request)
    {
        $credentials = $request->validate([
            'email' => ['required', 'email'],
            'password' => ['required'],
        ]);

        if (Auth::attempt($credentials, $request->boolean('remember'))) {
            $request->session()->regenerate();

            // If it's an API request, return token
            if ($request->expectsJson()) {
                $user = Auth::user();
                $token = $user->createToken('auth-token')->plainTextToken;
                
                return response()->json([
                    'user' => $user->load('activeChildProfiles', 'activeSubscription'),
                    'token' => $token,
                ]);
            }

            // Redirect based on role
            if (Auth::user()->isSuperAdmin()) {
                return redirect()->intended('/admin');
            }

            return redirect()->intended('/');
        }

        return back()->withErrors([
            'email' => 'The provided credentials do not match our records.',
        ])->onlyInput('email');
    }

    /**
     * Show registration page.
     */
    public function showRegister()
    {
        return Inertia::render('Auth/Register');
    }

    /**
     * Handle registration request.
     */
    public function register(Request $request)
    {
        $validated = $request->validate([
            'email' => ['required', 'email', 'unique:users'],
            'password' => ['required', 'confirmed', Password::min(8)],
            'children' => ['nullable', 'array', 'max:5'],
            'children.*.name' => ['nullable', 'string', 'max:100'],
            'children.*.age' => ['nullable', 'integer', 'min:2', 'max:12'],
        ]);

        // Create user
        $user = User::create([
            'email' => $validated['email'],
            'password' => Hash::make($validated['password']),
            'role' => 'parent',
        ]);

        // Create child profiles if provided
        if (!empty($validated['children'])) {
            foreach ($validated['children'] as $childData) {
                if (!empty($childData['name']) || !empty($childData['age'])) {
                    ChildProfile::create([
                        'user_id' => $user->id,
                        'name' => $childData['name'] ?? 'Child',
                        'age' => $childData['age'] ?? null,
                    ]);
                }
            }
        }

        // Create free subscription
        Subscription::create([
            'user_id' => $user->id,
            'plan' => 'free',
            'status' => 'active',
        ]);

        // Log in the user
        Auth::login($user);

        // If it's an API request, return token
        if ($request->expectsJson()) {
            $token = $user->createToken('auth-token')->plainTextToken;
            
            return response()->json([
                'user' => $user->load('activeChildProfiles', 'activeSubscription'),
                'token' => $token,
            ], 201);
        }

        return redirect('/');
    }

    /**
     * Handle logout request.
     */
    public function logout(Request $request)
    {
        // Revoke API tokens if any (only if table exists)
        if ($request->user()) {
            try {
                $request->user()->tokens()->delete();
            } catch (\Exception $e) {
                // Ignore if tokens table doesn't exist
            }
        }

        Auth::logout();

        $request->session()->invalidate();
        $request->session()->regenerateToken();

        if ($request->expectsJson()) {
            return response()->json(['message' => 'Logged out successfully']);
        }

        return redirect('/');
    }

    /**
     * Get current user.
     */
    public function user(Request $request)
    {
        $user = $request->user();
        
        if (!$user) {
            return response()->json(['message' => 'Unauthenticated'], 401);
        }

        return response()->json([
            'user' => $user->load('activeChildProfiles', 'activeSubscription'),
        ]);
    }
}

