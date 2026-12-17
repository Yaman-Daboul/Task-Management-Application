<?php

use App\Http\Controllers\CategoryController;
use App\Http\Controllers\ProfileController;
use App\Http\Controllers\TaskController;
use App\Http\Controllers\UserController;
use Illuminate\Support\Facades\Route;

// ---------- Public routes (rate limited against brute force) ----------
Route::post('register', [UserController::class, 'register'])->middleware('throttle:6,1');
Route::post('login', [UserController::class, 'login'])->middleware('throttle:10,1');

// ---------- Protected routes (Sanctum token required) ----------
Route::middleware('auth:sanctum')->group(function () {

    // Auth / users
    Route::get('/user', [UserController::class, 'getUser']);
    Route::get('/allusers', [UserController::class, 'getAllUsers'])->middleware('checkUser'); // admin only
    Route::post('logout', [UserController::class, 'logout']);
    Route::get('/user/{id}/profile', [UserController::class, 'getProfileUser']); // self or admin
    Route::get('/user/{id}/tasks', [UserController::class, 'getUserTasks']); // self or admin

    // Profile ({id} = the owner's user id; self or admin)
    Route::post('profile/image', [ProfileController::class, 'updateImage']);
    Route::apiResource('profile', ProfileController::class)->only(['store', 'show', 'update']);

    // Categories (shared by all users; only admins can rename or delete)
    Route::get('categories', [CategoryController::class, 'index']);
    Route::post('categories', [CategoryController::class, 'store']);
    Route::get('categories/{category}', [CategoryController::class, 'show']);
    Route::middleware('checkUser')->group(function () {
        Route::match(['put', 'patch'], 'categories/{category}', [CategoryController::class, 'update']);
        Route::delete('categories/{category}', [CategoryController::class, 'destroy']);
    });
    Route::get('categories/{categoryId}/tasks', [TaskController::class, 'getCategoryTasks']);

    // Tasks: specific routes must be declared before the tasks/{task} resource routes
    Route::prefix('tasks')->group(function () {
        Route::get('/all', [TaskController::class, 'getTasksAll'])->middleware('checkUser'); // admin only
        Route::get('/ordered', [TaskController::class, 'getTasksOrdered']);
        Route::get('/favorites', [TaskController::class, 'getFavoriteTasks']);

        Route::get('/{id}/user', [TaskController::class, 'getTaskUser']);
        Route::get('/{taskId}/categories', [TaskController::class, 'getTaskCategories']);
        Route::post('/{taskId}/categories', [TaskController::class, 'addCategoriesToTask']);
        Route::delete('/{taskId}/categories/{categoryId}', [TaskController::class, 'removeCategoryFromTask']);

        Route::post('/{taskId}/favorite', [TaskController::class, 'addToFavorites']);
        Route::delete('/{taskId}/favorite', [TaskController::class, 'removeFromFavorites']);
    });

    Route::apiResource('tasks', TaskController::class);
});
