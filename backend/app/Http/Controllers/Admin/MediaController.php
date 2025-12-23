<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Storage;
use Inertia\Inertia;

class MediaController extends Controller
{
    /**
     * Display admin media library.
     */
    public function index(Request $request)
    {
        // Get all files from storage
        $directories = ['thumbnails', 'story-images', 'drawing-templates'];
        $files = [];

        foreach ($directories as $dir) {
            if (Storage::disk('public')->exists($dir)) {
                $dirFiles = Storage::disk('public')->files($dir);
                foreach ($dirFiles as $file) {
                    // Ensure the file actually exists before adding
                    if (Storage::disk('public')->exists($file)) {
                        $files[] = [
                            'path' => $file,
                            'url' => Storage::disk('public')->url($file), // Use Storage::url() for proper URLs
                            'download_url' => route('admin.media.download', ['path' => base64_encode($file)]), // Download route
                            'name' => basename($file),
                            'size' => Storage::disk('public')->size($file),
                            'directory' => $dir,
                            'modified' => Storage::disk('public')->lastModified($file),
                        ];
                    }
                }
            }
        }

        // Sort by modified date
        usort($files, function ($a, $b) {
            return $b['modified'] <=> $a['modified'];
        });

        // Paginate manually
        $page = $request->get('page', 1);
        $perPage = 20;
        $offset = ($page - 1) * $perPage;
        $paginated = array_slice($files, $offset, $perPage);

        return Inertia::render('Admin/Media/Index', [
            'files' => $paginated,
            'total' => count($files),
            'per_page' => $perPage,
            'current_page' => $page,
            'last_page' => ceil(count($files) / $perPage),
        ]);
    }

    /**
     * Download a media file.
     */
    public function download(Request $request, string $path)
    {
        $decodedPath = base64_decode($path);
        
        if (!Storage::disk('public')->exists($decodedPath)) {
            abort(404, 'File not found');
        }

        return Storage::disk('public')->download($decodedPath);
    }
}

