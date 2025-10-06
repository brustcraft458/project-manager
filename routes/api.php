<?php

use App\Http\Controllers\AuthController;
use App\Http\Controllers\BoardController;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Route;

Route::get('/health', function () {
    return response()->json(['status' => 'OK']);
});

// Public routes
Route::post('/register', [AuthController::class, 'register']);
Route::post('/login', [AuthController::class, 'login']);

// Protected routes
Route::middleware('auth:sanctum')->group(function () {
    // Auth routes
    Route::post('/logout', [AuthController::class, 'logout']);
    Route::post('/refresh', [AuthController::class, 'refresh']); // opsional, tergantung implementasi
    Route::get('/me', [AuthController::class, 'me']);

    // Board routes
    Route::get('/board', [BoardController::class, 'index']);
    Route::post('/board', [BoardController::class, 'store']);
    Route::delete('/board/{board_id}', [BoardController::class, 'destroy']);
    
    // Board data routes
    Route::get('/board/{board_id}/data', [BoardController::class, 'getBoardData']);
    Route::post('/board/{board_id}/card', [BoardController::class, 'updateCard']); // Create
    Route::put('/board/{board_id}/card/{card_id}', [BoardController::class, 'updateCard']); // Update
    Route::delete('/board/{board_id}/card/{card_id}', [BoardController::class, 'deleteCard']);
    Route::patch('/board/{board_id}/card/{card_id}/move', [BoardController::class, 'moveCard']);

    // Individual item operations
    Route::post('/board/{boardId}/card/{cardId}/item', [BoardController::class, 'storeItem']);
    Route::put('/board/{boardId}/card/{cardId}/item/{itemId}', [BoardController::class, 'updateItem']);
    Route::delete('/board/{boardId}/card/{cardId}/item/{itemId}', [BoardController::class, 'deleteItem']);
    Route::patch('/board/{boardId}/card/{cardId}/item/{itemId}/task/{taskId}', [BoardController::class, 'updateChecklistTask']);
    
    // Board access routes
    Route::get('/board/{board_id}/access', [BoardController::class, 'getAccess']);
    Route::post('/board/{board_id}/access', [BoardController::class, 'storeAccess']); // Added POST route
    Route::put('/board/{board_id}/access', [BoardController::class, 'updateAccess']);
    
    // New board access routes
    Route::delete('/board/{board_id}/access/{user_id}', [BoardController::class, 'deleteAccess']);
    Route::post('/board/{board_id}/access/bulk', [BoardController::class, 'storeBulkAccess']);
});