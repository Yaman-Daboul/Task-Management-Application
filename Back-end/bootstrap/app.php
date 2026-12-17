<?php

use App\Http\Middleware\checkUserRole;
use Illuminate\Foundation\Application;
use Illuminate\Foundation\Configuration\Exceptions;
use Illuminate\Foundation\Configuration\Middleware;
use Illuminate\Http\Request;

return Application::configure(basePath: dirname(__DIR__))
    ->withRouting(
        web: __DIR__.'/../routes/web.php',
        api: __DIR__.'/../routes/api.php',
        commands: __DIR__.'/../routes/console.php',
        health: '/up',
    )
    ->withMiddleware(function (Middleware $middleware): void {
        $middleware->alias([
            'checkUser' => checkUserRole::class,
        ]);
    })
    ->withExceptions(function (Exceptions $exceptions): void {
        // API clients (Angular, Postman) always get JSON errors, even without an "Accept: application/json"
        // header. Without this, an unauthenticated request tries to redirect to a non-existent login route.
        $exceptions->shouldRenderJsonWhen(
            fn (Request $request, Throwable $e) => $request->is('api/*') || $request->expectsJson()
        );
    })->create();
