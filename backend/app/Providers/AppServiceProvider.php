<?php

namespace App\Providers;

use App\Services\TTS\TTSService;
use Illuminate\Support\Facades\Gate;
use Illuminate\Support\ServiceProvider;

class AppServiceProvider extends ServiceProvider
{
    /**
     * Register any application services.
     */
    public function register(): void
    {
        // Register TTS service as singleton
        $this->app->singleton(TTSService::class, function ($app) {
            return new TTSService();
        });
    }

    /**
     * Bootstrap any application services.
     */
    public function boot(): void
    {
        // Define admin gate
        Gate::define('admin', function ($user) {
            return $user->isSuperAdmin();
        });
    }
}
