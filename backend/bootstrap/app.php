<?php

use Illuminate\Foundation\Application;
use Illuminate\Foundation\Configuration\Exceptions;
use Illuminate\Foundation\Configuration\Middleware;

return Application::configure(basePath: dirname(__DIR__))
    ->withRouting(
        web: __DIR__.'/../routes/web.php',
        commands: __DIR__.'/../routes/console.php',
        health: '/up',
    )
    ->withMiddleware(function (Middleware $middleware): void {
        $middleware->web(append: [
            \App\Http\Middleware\HandleInertiaRequests::class,
        ]);
        
        // Add CORS middleware for storage routes
        $middleware->alias([
            'cors' => \App\Http\Middleware\HandleCors::class,
        ]);
        
        // Configure guest middleware redirect (only for routes that explicitly use 'guest' middleware)
        // Don't redirect guests globally - let routes handle their own authentication
        $middleware->redirectUsersTo(fn () => '/');
        
        // Add CORS headers for storage routes
        $middleware->validateCsrfTokens(except: [
            'storage/*',
        ]);
    })
    ->withExceptions(function (Exceptions $exceptions): void {
        //
    })->create();
