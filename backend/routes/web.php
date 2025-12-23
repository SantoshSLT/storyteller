<?php

use App\Http\Controllers\Auth\AuthController;
use App\Http\Controllers\StoryController;
use App\Http\Controllers\DrawingController;
use App\Http\Controllers\QuizController;
use App\Http\Controllers\SubscriptionController;
use App\Http\Controllers\Admin\StoryController as AdminStoryController;
use App\Http\Controllers\Admin\QuizController as AdminQuizController;
use App\Http\Controllers\Admin\UserController as AdminUserController;
use App\Http\Controllers\Admin\SubscriptionController as AdminSubscriptionController;
use App\Http\Controllers\Admin\DrawingController as AdminDrawingController;
use App\Http\Controllers\Admin\MediaController as AdminMediaController;
use App\Http\Controllers\Admin\AnalyticsController as AdminAnalyticsController;
use App\Http\Controllers\Admin\ModerationController as AdminModerationController;
use App\Http\Controllers\Admin\SettingsController as AdminSettingsController;
use Illuminate\Support\Facades\Route;
use Illuminate\Support\Facades\Storage;
use Inertia\Inertia;

/*
|--------------------------------------------------------------------------
| Web Routes
|--------------------------------------------------------------------------
*/

// Public pages
Route::get('/', function () {
    return Inertia::render('Home');
})->name('home');

// Auth routes
Route::middleware('guest')->group(function () {
    Route::get('/login', [AuthController::class, 'showLogin'])->name('login');
    Route::post('/login', [AuthController::class, 'login']);
    Route::get('/register', [AuthController::class, 'showRegister'])->name('register');
    Route::post('/register', [AuthController::class, 'register']);
});

Route::post('/logout', [AuthController::class, 'logout'])
    ->middleware('auth')
    ->name('logout');

// Stories
Route::get('/stories', [StoryController::class, 'index'])->name('stories.index');
Route::get('/stories/{slug}', [StoryController::class, 'show'])->name('stories.show');

// Drawing
Route::get('/drawing', [DrawingController::class, 'index'])->name('drawing.index');
Route::post('/drawings', [DrawingController::class, 'store'])->name('drawings.store');
Route::get('/profile/collections', [DrawingController::class, 'collections'])->name('profile.collections');
Route::delete('/drawings/{drawing}', [DrawingController::class, 'destroy'])->name('drawings.destroy');

// Games
Route::get('/games', function () {
    return Inertia::render('Games/Index');
})->name('games.index');

Route::get('/games/sudoku', function () {
    return Inertia::render('Games/Sudoku');
})->name('games.sudoku');

// Quiz routes
Route::get('/games/quiz/{type}', [QuizController::class, 'index'])->name('games.quiz.index');
Route::get('/games/quiz/show/{quiz:slug}', [QuizController::class, 'show'])->name('games.quiz.show');

// Convenience redirects for shorter URLs
Route::get('/games/trivia', fn() => redirect()->route('games.quiz.index', ['type' => 'trivia']));
Route::get('/games/knowledge', fn() => redirect()->route('games.quiz.index', ['type' => 'knowledge']));
Route::get('/games/personality', fn() => redirect()->route('games.quiz.index', ['type' => 'personality']));

// Subscription
Route::get('/subscription', function () {
    return Inertia::render('Subscription/Index');
})->name('subscription.index');

Route::get('/subscription/success', [SubscriptionController::class, 'success'])
    ->middleware('auth')
    ->name('subscription.success');

// User dashboard routes (authenticated)
Route::middleware('auth')->group(function () {
    Route::get('/profile', function () {
        return Inertia::render('Profile/Index');
    })->name('profile');

    Route::get('/settings', function () {
        return Inertia::render('Settings/Index');
    })->name('settings');
});

// Service worker route
Route::get('/sw.js', function () {
    $swPath = public_path('sw.js');
    if (file_exists($swPath)) {
        return response()->file($swPath, ['Content-Type' => 'application/javascript']);
    }
    return response('// Service Worker', 200, ['Content-Type' => 'application/javascript']);
})->name('sw.js');

// Placeholder images route
Route::get('/storage/templates/placeholder.png', function () {
    // Return a simple placeholder image
    $image = imagecreatetruecolor(400, 300);
    $bg = imagecolorallocate($image, 240, 240, 240);
    $text = imagecolorallocate($image, 150, 150, 150);
    imagefill($image, 0, 0, $bg);
    imagestring($image, 5, 120, 140, 'Placeholder', $text);
    header('Content-Type: image/png');
    header('Access-Control-Allow-Origin: *');
    imagepng($image);
    imagedestroy($image);
    exit;
})->name('placeholder.image');

// Storage files with CORS headers
// This route serves storage files with proper CORS headers for canvas operations
// IMPORTANT: This route must come BEFORE the symlink to ensure CORS headers are sent
Route::middleware(['cors'])->group(function () {
    Route::get('/storage/{path}', function ($path) {
        $filePath = storage_path('app/public/' . $path);
        
        if (!file_exists($filePath)) {
            abort(404, 'File not found: ' . $path);
        }
        
        $mimeType = mime_content_type($filePath);
        
        // Return file with CORS headers
        $response = response()->file($filePath);
        
        // Ensure CORS headers are set (middleware should add them, but set explicitly too)
        $response->headers->set('Content-Type', $mimeType);
        $response->headers->set('Access-Control-Allow-Origin', '*');
        $response->headers->set('Access-Control-Allow-Methods', 'GET, OPTIONS, HEAD');
        $response->headers->set('Access-Control-Allow-Headers', 'Content-Type, Authorization, X-Requested-With');
        $response->headers->set('Access-Control-Allow-Credentials', 'false');
        $response->headers->set('Access-Control-Max-Age', '3600');
        $response->headers->set('Cache-Control', 'public, max-age=31536000');
        
        return $response;
    })->where('path', '.*')->name('storage.file');
});

// Handle OPTIONS requests for CORS preflight
Route::options('/storage/{path}', function () {
    return response('', 200)->withHeaders([
        'Access-Control-Allow-Origin' => '*',
        'Access-Control-Allow-Methods' => 'GET, OPTIONS, HEAD',
        'Access-Control-Allow-Headers' => 'Content-Type, Authorization, X-Requested-With',
        'Access-Control-Allow-Credentials' => 'false',
        'Access-Control-Max-Age' => '3600',
    ]);
})->where('path', '.*');

// Admin routes (superadmin only)
Route::middleware(['auth', 'can:admin'])->prefix('admin')->name('admin.')->group(function () {
    Route::get('/', function () {
        return Inertia::render('Admin/Dashboard');
    })->name('dashboard');

    // Stories management
    Route::get('/stories', [AdminStoryController::class, 'index'])->name('stories.index');
    Route::get('/stories/create', [AdminStoryController::class, 'create'])->name('stories.create');
    Route::post('/stories', [AdminStoryController::class, 'store'])->name('stories.store');
    Route::get('/stories/{id}/edit', [AdminStoryController::class, 'edit'])->name('stories.edit');
    Route::put('/stories/{id}', [AdminStoryController::class, 'update'])->name('stories.update');
    Route::delete('/stories/{id}', [AdminStoryController::class, 'destroy'])->name('stories.destroy');
    Route::post('/stories/{id}/toggle-publish', [AdminStoryController::class, 'togglePublish'])->name('stories.toggle-publish');

    // Quizzes management
    Route::get('/quizzes', [AdminQuizController::class, 'index'])->name('quizzes.index');
    Route::get('/quizzes/create', [AdminQuizController::class, 'create'])->name('quizzes.create');
    Route::post('/quizzes', [AdminQuizController::class, 'store'])->name('quizzes.store');

    // Drawing templates
    Route::get('/drawings', [AdminDrawingController::class, 'index'])->name('drawings.index');
    Route::get('/drawings/create', [AdminDrawingController::class, 'create'])->name('drawings.create');
    Route::post('/drawings', [AdminDrawingController::class, 'store'])->name('drawings.store');

    // Media library
    Route::get('/media', [AdminMediaController::class, 'index'])->name('media.index');
    Route::get('/media/download/{path}', [AdminMediaController::class, 'download'])->name('media.download');

    // Other admin routes
    Route::get('/users', [AdminUserController::class, 'index'])->name('users.index');
    Route::get('/users/create', [AdminUserController::class, 'create'])->name('users.create');
    Route::post('/users', [AdminUserController::class, 'store'])->name('users.store');
    Route::get('/users/{id}/edit', [AdminUserController::class, 'edit'])->name('users.edit');
    Route::put('/users/{id}', [AdminUserController::class, 'update'])->name('users.update');

    Route::get('/subscriptions', [AdminSubscriptionController::class, 'index'])->name('subscriptions.index');

    Route::get('/analytics', [AdminAnalyticsController::class, 'index'])->name('analytics.index');

    Route::get('/moderation', [AdminModerationController::class, 'index'])->name('moderation.index');
    Route::post('/moderation/drawings/{id}/approve', [AdminModerationController::class, 'approve'])->name('moderation.approve');
    Route::post('/moderation/drawings/{id}/reject', [AdminModerationController::class, 'reject'])->name('moderation.reject');

    Route::get('/settings', [AdminSettingsController::class, 'index'])->name('settings');
    Route::put('/settings', [AdminSettingsController::class, 'update'])->name('settings.update');
});
