<?php

use App\Http\Controllers\AuthController;
use App\Http\Controllers\BoardController;
use Illuminate\Support\Facades\Route;

Route::controller(AuthController::class)->group(function () {
    Route::post('/register', 'register');
    Route::post('/login', 'login');
});

Route::middleware('auth:sanctum')->group(function () {

    Route::controller(AuthController::class)->group(function () {
        Route::post('/logout', 'logout');
        Route::get('/me', 'me');
    });

    // Rute Manajemen Papan Proyek (Boards)
    Route::controller(BoardController::class)->prefix('boards')->name('boards.')->group(function() {
        Route::get('/', 'index')->name('index');
        Route::post('/', 'store')->name('store');
        Route::delete('/{board}', 'destroy')->name('destroy');

        // Rute untuk data & kartu di dalam sebuah papan
        Route::prefix('{board}')->group(function() {
            Route::get('/data', 'getBoardData')->name('data');

            // Manajemen Kartu (Cards)
            Route::post('/cards', 'updateCard')->name('cards.store');
            Route::put('/cards/{card}', 'updateCard')->name('cards.update');
            Route::delete('/cards/{card}', 'deleteCard')->name('cards.destroy');
            Route::patch('/cards/{card}/move', 'moveCard')->name('cards.move');

            // Manajemen Item di dalam Kartu
            Route::prefix('cards/{card}/items')->name('items.')->group(function() {
                Route::post('/', 'storeItem')->name('store');
                Route::put('/{item}', 'updateItem')->name('update');
                Route::delete('/{item}', 'deleteItem')->name('destroy');
                Route::patch('/{item}/tasks/{task}', 'updateChecklistTask')->name('tasks.update');
            });

            // Manajemen Akses Pengguna ke Papan
            Route::prefix('access')->name('access.')->group(function() {
                Route::get('/', 'getAccess')->name('index');
                Route::post('/', 'storeAccess')->name('store');
                Route::put('/', 'updateAccess')->name('update');
                Route::post('/bulk', 'storeBulkAccess')->name('store.bulk');
                Route::delete('/{user}', 'deleteAccess')->name('destroy');
            });
        });
    });
});
