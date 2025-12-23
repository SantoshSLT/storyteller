<?php

use App\Http\Controllers\Auth\AuthController;
use App\Http\Controllers\Auth\ChildProfileController;
use App\Http\Controllers\StoryController;
use App\Http\Controllers\TTSController;
use App\Http\Controllers\DrawingController;
use App\Http\Controllers\SubscriptionController;
use App\Http\Controllers\UsageController;
use Illuminate\Support\Facades\Route;

/*
|--------------------------------------------------------------------------
| API Routes
|--------------------------------------------------------------------------
*/

// Public routes
Route::post('/login', [AuthController::class, 'login']);
Route::post('/register', [AuthController::class, 'register']);

// Stories - public
Route::get('/stories', [StoryController::class, 'apiIndex']);
Route::get('/stories/{story:slug}', [StoryController::class, 'apiShow']);

// TTS - voices list (public)
Route::get('/tts/voices', [TTSController::class, 'voices']);

// Drawing templates (public)
Route::get('/drawing/templates', [DrawingController::class, 'templates']);

// Stripe webhooks (no auth)
Route::post('/stripe/webhook', [SubscriptionController::class, 'webhook'])
    ->withoutMiddleware([\Illuminate\Foundation\Http\Middleware\VerifyCsrfToken::class]);

// Authenticated routes
Route::middleware('auth:sanctum')->group(function () {
    // Auth
    Route::get('/user', [AuthController::class, 'user']);
    Route::post('/logout', [AuthController::class, 'logout']);

    // Child profiles
    Route::apiResource('child-profiles', ChildProfileController::class);
    Route::post('/child-profiles/{profile}/set-active', [ChildProfileController::class, 'setActive']);

    // Stories - authenticated features
    Route::post('/stories/{story}/rate', [StoryController::class, 'rate']);

    // TTS - audio generation (premium)
    Route::post('/tts/stories/{story}/generate', [TTSController::class, 'generate']);
    Route::get('/tts/stories/{story}/audio', [TTSController::class, 'storyAudio']);

    // Drawings
    Route::get('/drawings', [DrawingController::class, 'myDrawings']);
    Route::post('/drawings', [DrawingController::class, 'store']);
    Route::delete('/drawings/{drawing}', [DrawingController::class, 'destroy']);
    Route::post('/drawings/{drawing}/share', [DrawingController::class, 'share']);

    // Usage tracking
    Route::get('/usage/status', [UsageController::class, 'status']);
    Route::post('/usage/check', [UsageController::class, 'check']);
    Route::post('/usage/track', [UsageController::class, 'track']);

    // Subscription
    Route::get('/subscription/status', [SubscriptionController::class, 'status']);
    Route::post('/subscription/checkout', [SubscriptionController::class, 'checkout']);
    Route::post('/subscription/cancel', [SubscriptionController::class, 'cancel']);
});

