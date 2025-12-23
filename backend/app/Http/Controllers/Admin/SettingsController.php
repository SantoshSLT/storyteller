<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Storage;
use Inertia\Inertia;

class SettingsController extends Controller
{
    /**
     * Display admin settings.
     */
    public function index()
    {
        return Inertia::render('Admin/Settings/Index', [
            'settings' => [
                'site_name' => config('app.name', 'StoryTeller'),
                'site_url' => config('app.url', 'http://localhost:7000'),
                'maintenance_mode' => app()->isDownForMaintenance(),
                'google_analytics_id' => env('GOOGLE_ANALYTICS_ID', ''),
                'stripe_key' => env('STRIPE_KEY', ''),
                'stripe_secret' => env('STRIPE_SECRET', '') ? '***' : '',
            ],
        ]);
    }

    /**
     * Update settings.
     */
    public function update(Request $request)
    {
        // This would typically update a settings table or .env file
        // For now, just return success
        return redirect()->back()->with('success', 'Settings updated successfully!');
    }
}

