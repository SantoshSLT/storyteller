<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Models\DrawingTemplate;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Storage;
use Illuminate\Support\Str;
use Inertia\Inertia;
use Intervention\Image\ImageManager;
use Intervention\Image\Drivers\Gd\Driver as GdDriver;
use Intervention\Image\Drivers\Imagick\Driver as ImagickDriver;

class DrawingController extends Controller
{
    /**
     * Display admin drawing templates listing.
     */
    public function index(Request $request)
    {
        $query = DrawingTemplate::with('creator:id,email');

        // Filters
        if ($request->filled('search')) {
            $query->where('title', 'LIKE', '%' . $request->search . '%');
        }

        if ($request->filled('category')) {
            $query->category($request->category);
        }

        if ($request->filled('status')) {
            $query->where('is_published', $request->status === 'published');
        }

        $templates = $query->orderBy('created_at', 'desc')
                          ->paginate(20)
                          ->withQueryString();

        // Format templates
        $templates->getCollection()->transform(function ($template) {
            return [
                'id' => $template->id,
                'title' => $template->title,
                'slug' => $template->slug,
                'category' => $template->category,
                'thumbnail_url' => $template->thumbnail_path ? Storage::disk('public')->url($template->thumbnail_path) : null,
                'image_url' => $template->image_path ? Storage::disk('public')->url($template->image_path) : null,
                'use_count' => $template->use_count,
                'is_published' => $template->is_published,
                'is_premium' => $template->is_premium,
                'created_at' => $template->created_at,
                'creator' => $template->creator ? [
                    'id' => $template->creator->id,
                    'email' => $template->creator->email,
                ] : null,
            ];
        });

        return Inertia::render('Admin/Drawings/Index', [
            'templates' => $templates,
            'filters' => $request->only(['search', 'category', 'status']),
        ]);
    }

    /**
     * Show create drawing template form.
     */
    public function create()
    {
        // Get existing categories for suggestions
        $existingCategories = DrawingTemplate::distinct()
            ->whereNotNull('category')
            ->orderBy('category')
            ->pluck('category')
            ->toArray();

        return Inertia::render('Admin/Drawings/Create', [
            'existingCategories' => $existingCategories,
        ]);
    }

    /**
     * Store a new drawing template.
     */
    public function store(Request $request)
    {
        $validated = $request->validate([
            'title' => ['required', 'string', 'max:255'],
            'category' => ['required', 'string', 'max:255'],
            'image' => ['required', 'image', 'max:10240'], // 10MB max
            'thumbnail' => ['nullable', 'image', 'max:5120'], // 5MB max
            'is_published' => ['boolean'],
            'is_premium' => ['boolean'],
        ]);

        // Handle image upload
        $image = $request->file('image');
        $imagePath = $this->uploadImage($image, 'drawing-templates', 1920, 1080);
        $validated['image_path'] = $imagePath;

        // Handle thumbnail upload
        if ($request->hasFile('thumbnail')) {
            $thumbnail = $request->file('thumbnail');
            $thumbnailPath = $this->uploadImage($thumbnail, 'drawing-templates', 400, 300);
            $validated['thumbnail_path'] = $thumbnailPath;
        } else {
            // Generate thumbnail from main image
            $thumbnailPath = $this->generateThumbnail($imagePath, 'drawing-templates', 400, 300);
            $validated['thumbnail_path'] = $thumbnailPath;
        }

        // Set creator
        $validated['created_by'] = $request->user()->id;

        $template = DrawingTemplate::create($validated);

        return redirect()->route('admin.drawings.index')
                        ->with('success', 'Drawing template created successfully!');
    }

    /**
     * Upload and resize image.
     */
    private function uploadImage($file, string $folder, int $maxWidth, int $maxHeight): string
    {
        $filename = Str::uuid() . '.' . $file->getClientOriginalExtension();
        $path = "{$folder}/{$filename}";

        // Create ImageManager instance
        $driver = extension_loaded('imagick') ? new ImagickDriver() : new GdDriver();
        $manager = new ImageManager($driver);
        
        $image = $manager->read($file);
        $image->scaleDown($maxWidth, $maxHeight);
        
        Storage::disk('public')->put($path, $image->toJpeg(85));

        return $path;
    }

    /**
     * Generate thumbnail from existing image.
     */
    private function generateThumbnail(string $imagePath, string $folder, int $maxWidth, int $maxHeight): string
    {
        $fullPath = Storage::disk('public')->path($imagePath);
        $filename = Str::uuid() . '.jpg';
        $thumbnailPath = "{$folder}/{$filename}";

        $driver = extension_loaded('imagick') ? new ImagickDriver() : new GdDriver();
        $manager = new ImageManager($driver);
        
        $image = $manager->read($fullPath);
        $image->scaleDown($maxWidth, $maxHeight);
        
        Storage::disk('public')->put($thumbnailPath, $image->toJpeg(85));

        return $thumbnailPath;
    }
}

