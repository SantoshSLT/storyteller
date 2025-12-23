<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Models\Quiz;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Storage;
use Illuminate\Support\Str;
use Inertia\Inertia;
use Intervention\Image\ImageManager;
use Intervention\Image\Drivers\Gd\Driver as GdDriver;
use Intervention\Image\Drivers\Imagick\Driver as ImagickDriver;

class QuizController extends Controller
{
    /**
     * Display admin quiz listing.
     */
    public function index(Request $request)
    {
        $query = Quiz::with('creator:id,email');

        // Filters
        if ($request->filled('search')) {
            $query->where('title', 'LIKE', '%' . $request->search . '%');
        }

        if ($request->filled('type')) {
            $query->type($request->type);
        }

        if ($request->filled('category')) {
            $query->where('category', $request->category);
        }

        if ($request->filled('status')) {
            $query->where('is_published', $request->status === 'published');
        }

        $quizzes = $query->orderBy('created_at', 'desc')
                        ->paginate(20)
                        ->withQueryString();

        // Format quizzes with URLs
        $quizzes->getCollection()->transform(function ($quiz) {
            return [
                'id' => $quiz->id,
                'title' => $quiz->title,
                'slug' => $quiz->slug,
                'description' => $quiz->description,
                'type' => $quiz->type,
                'category' => $quiz->category,
                'age_min' => $quiz->age_min,
                'age_max' => $quiz->age_max,
                'thumbnail_path' => $quiz->thumbnail_url ?? null,
                'thumbnail_url' => $quiz->thumbnail_url ?? null,
                'question_count' => $quiz->question_count,
                'is_published' => $quiz->is_published,
                'is_premium' => $quiz->is_premium,
                'time_limit_minutes' => $quiz->time_limit_minutes,
                'created_at' => $quiz->created_at,
                'creator' => $quiz->creator ? [
                    'id' => $quiz->creator->id,
                    'email' => $quiz->creator->email,
                ] : null,
            ];
        });

        return Inertia::render('Admin/Quizzes/Index', [
            'quizzes' => $quizzes,
            'filters' => $request->only(['search', 'type', 'category', 'status']),
        ]);
    }

    /**
     * Show create quiz form.
     */
    public function create()
    {
        return Inertia::render('Admin/Quizzes/Create');
    }

    /**
     * Store a new quiz.
     */
    public function store(Request $request)
    {
        $validated = $request->validate([
            'title' => ['required', 'string', 'max:255'],
            'description' => ['nullable', 'string', 'max:1000'],
            'type' => ['required', 'string', 'in:knowledge,trivia,personality,diagnostic'],
            'category' => ['nullable', 'string', 'max:255'],
            'age_min' => ['required', 'integer', 'min:2', 'max:10'],
            'age_max' => ['required', 'integer', 'min:2', 'max:12', 'gte:age_min'],
            'questions' => ['required', 'array', 'min:1'],
            'questions.*.question' => ['required', 'string'],
            'questions.*.options' => ['required', 'array', 'min:2'],
            'questions.*.options.*' => ['required', 'string'],
            'questions.*.correct' => ['required', 'integer', 'min:0'],
            'is_published' => ['boolean'],
            'is_premium' => ['boolean'],
            'time_limit_minutes' => ['nullable', 'integer', 'min:1'],
            'thumbnail' => ['nullable', 'image', 'max:5120'], // 5MB max
        ]);

        // Handle thumbnail upload
        if ($request->hasFile('thumbnail')) {
            $thumbnail = $request->file('thumbnail');
            $thumbnailPath = $this->uploadImage($thumbnail, 'thumbnails', 400, 300);
            $validated['thumbnail_path'] = $thumbnailPath;
        }

        // Set creator
        $validated['created_by'] = $request->user()->id;

        $quiz = Quiz::create($validated);

        return redirect()->route('admin.quizzes.index')
                        ->with('success', 'Quiz created successfully!');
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

