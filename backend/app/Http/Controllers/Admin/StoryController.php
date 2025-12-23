<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Models\Story;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Storage;
use Illuminate\Support\Str;
use Inertia\Inertia;
use Intervention\Image\ImageManager;
use Intervention\Image\Drivers\Gd\Driver as GdDriver;
use Intervention\Image\Drivers\Imagick\Driver as ImagickDriver;

class StoryController extends Controller
{
    /**
     * Display admin story listing.
     */
    public function index(Request $request)
    {
        $query = Story::with('creator:id,email');

        // Filters
        if ($request->filled('search')) {
            $query->where('title', 'LIKE', '%' . $request->search . '%');
        }

        if ($request->filled('category')) {
            $query->where('category', $request->category);
        }

        if ($request->filled('language')) {
            $query->where('language_code', $request->language);
        }

        if ($request->filled('status')) {
            $query->where('is_published', $request->status === 'published');
        }

        $stories = $query->orderBy('created_at', 'desc')
                        ->paginate(20)
                        ->withQueryString();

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
                'thumbnail_path' => $story->thumbnail_url, // This is actually the URL
                'thumbnail_url' => $story->thumbnail_url, // Add explicit URL
                'view_count' => $story->view_count,
                'is_published' => $story->is_published,
                'is_premium' => $story->is_premium,
                'created_at' => $story->created_at,
                'creator' => $story->creator ? [
                    'id' => $story->creator->id,
                    'email' => $story->creator->email,
                ] : null,
            ];
        });

        return Inertia::render('Admin/Stories/Index', [
            'stories' => $stories,
            'filters' => $request->only(['search', 'category', 'language', 'status']),
        ]);
    }

    /**
     * Show create story form.
     */
    public function create()
    {
        return Inertia::render('Admin/Stories/Create');
    }

    /**
     * Store a new story.
     */
    public function store(Request $request)
    {
        $validated = $request->validate([
            'title' => ['required', 'string', 'max:255'],
            'description' => ['nullable', 'string', 'max:1000'],
            'text' => ['required', 'string'],
            'language_code' => ['required', 'string', 'max:10'],
            'age_min' => ['required', 'integer', 'min:2', 'max:10'],
            'age_max' => ['required', 'integer', 'min:2', 'max:12', 'gte:age_min'],
            'category' => ['required', 'string', 'in:bedtime,moral,fairy,myth,motivational,fable,grandma'],
            'tags' => ['nullable', 'array'],
            'author' => ['nullable', 'string', 'max:255'],
            'is_published' => ['boolean'],
            'is_premium' => ['boolean'],
            'thumbnail' => ['nullable', 'image', 'max:5120'], // 5MB max
            'images' => ['nullable', 'array', 'max:3'],
            'images.*' => ['image', 'max:5120'],
        ]);

        // Handle thumbnail upload
        if ($request->hasFile('thumbnail')) {
            $thumbnail = $request->file('thumbnail');
            $thumbnailPath = $this->uploadImage($thumbnail, 'thumbnails', 400, 300);
            $validated['thumbnail_path'] = $thumbnailPath;
        }

        // Handle images upload
        if ($request->hasFile('images')) {
            $imagePaths = [];
            foreach ($request->file('images') as $image) {
                $imagePaths[] = $this->uploadImage($image, 'story-images', 1920, 1080);
            }
            $validated['images'] = $imagePaths;
        }

        // Calculate duration estimate
        $wordCount = str_word_count($validated['text']);
        $validated['duration_estimate'] = (int) ceil($wordCount / 100);

        // Set creator
        $validated['created_by'] = $request->user()->id;

        $story = Story::create($validated);

        return redirect()->route('admin.stories.index')
                        ->with('success', 'Story created successfully!');
    }

    /**
     * Show edit story form.
     */
    public function edit($id)
    {
        $story = Story::findOrFail($id);
        
        return Inertia::render('Admin/Stories/Edit', [
            'story' => [
                'id' => $story->id,
                'title' => $story->title,
                'slug' => $story->slug,
                'description' => $story->description,
                'text' => $story->text,
                'language_code' => $story->language_code,
                'age_min' => $story->age_min,
                'age_max' => $story->age_max,
                'category' => $story->category,
                'tags' => $story->tags ?? [],
                'author' => $story->author,
                'is_published' => $story->is_published,
                'is_premium' => $story->is_premium,
                'thumbnail_path' => $story->thumbnail_url,
                'thumbnail_url' => $story->thumbnail_url,
                'images' => $story->image_urls ?? [], // Ensure it's always an array
                'existing_images' => $story->image_urls ?? [], // Explicit existing images
            ],
        ]);
    }

    /**
     * Update a story.
     */
    public function update(Request $request, $id)
    {
        $story = Story::findOrFail($id);
        
        $validated = $request->validate([
            'title' => ['required', 'string', 'max:255'],
            'description' => ['nullable', 'string', 'max:1000'],
            'text' => ['required', 'string'],
            'language_code' => ['required', 'string', 'max:10'],
            'age_min' => ['required', 'integer', 'min:2', 'max:10'],
            'age_max' => ['required', 'integer', 'min:2', 'max:12', 'gte:age_min'],
            'category' => ['required', 'string', 'in:bedtime,moral,fairy,myth,motivational,fable,grandma'],
            'tags' => ['nullable', 'array'],
            'author' => ['nullable', 'string', 'max:255'],
            'is_published' => ['boolean'],
            'is_premium' => ['boolean'],
            'thumbnail' => ['nullable', 'image', 'max:5120'],
            'images' => ['nullable', 'array', 'max:3'],
            'images.*' => ['image', 'max:5120'],
        ]);

        // Handle thumbnail upload
        if ($request->hasFile('thumbnail')) {
            // Delete old thumbnail
            if ($story->thumbnail_path) {
                Storage::disk('public')->delete($story->thumbnail_path);
            }
            
            $thumbnail = $request->file('thumbnail');
            $thumbnailPath = $this->uploadImage($thumbnail, 'thumbnails', 400, 300);
            $validated['thumbnail_path'] = $thumbnailPath;
        }

        // Handle images upload
        if ($request->hasFile('images')) {
            // Delete old images
            if ($story->images) {
                foreach ($story->images as $oldImage) {
                    Storage::disk('public')->delete($oldImage);
                }
            }
            
            $imagePaths = [];
            foreach ($request->file('images') as $image) {
                $imagePaths[] = $this->uploadImage($image, 'story-images', 1920, 1080);
            }
            $validated['images'] = $imagePaths;
        }

        // Recalculate duration
        $wordCount = str_word_count($validated['text']);
        $validated['duration_estimate'] = (int) ceil($wordCount / 100);

        $story->update($validated);

        return redirect()->route('admin.stories.index')
                        ->with('success', 'Story updated successfully!');
    }

    /**
     * Delete a story.
     */
    public function destroy($id)
    {
        $story = Story::findOrFail($id);
        
        // Delete associated files
        if ($story->thumbnail_path) {
            Storage::disk('public')->delete($story->thumbnail_path);
        }
        
        if ($story->images) {
            foreach ($story->images as $image) {
                Storage::disk('public')->delete($image);
            }
        }

        $story->delete();

        return redirect()->route('admin.stories.index')
                        ->with('success', 'Story deleted successfully!');
    }

    /**
     * Toggle published status.
     */
    public function togglePublish($id)
    {
        $story = Story::findOrFail($id);
        
        $story->is_published = !$story->is_published;
        $story->save();

        return response()->json([
            'is_published' => $story->is_published,
            'message' => $story->is_published ? 'Story published!' : 'Story unpublished!',
        ]);
    }

    /**
     * Upload and resize image.
     */
    private function uploadImage($file, string $folder, int $maxWidth, int $maxHeight): string
    {
        $filename = Str::uuid() . '.' . $file->getClientOriginalExtension();
        $path = "{$folder}/{$filename}";

        // Create ImageManager instance with appropriate driver
        $driver = extension_loaded('imagick') ? new ImagickDriver() : new GdDriver();
        $manager = new ImageManager($driver);
        
        // Read and process image
        $image = $manager->read($file);
        
        // Resize while maintaining aspect ratio
        $image->scaleDown($maxWidth, $maxHeight);
        
        // Save to storage
        Storage::disk('public')->put($path, $image->toJpeg(85));

        return $path;
    }
}

