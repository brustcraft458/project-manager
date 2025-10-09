<?php

namespace App\Http\Controllers;

use App\Http\Controllers\Controller;
use App\Models\Board;
use App\Models\BoardAccess;
use App\Models\BoardData;
use App\Models\User;
use Illuminate\Http\JsonResponse;
use App\Models\Card;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Validator;
use Illuminate\Support\Facades\Auth;
use Carbon\Carbon;
use Illuminate\Support\Facades\Cache;

class BoardController extends Controller
{
    public function index(Request $request): JsonResponse
    {
        $user = Auth::user();
        
        $boards = Board::whereHas('boardAccesses', function ($query) use ($user) {
            $query->where('user_id', $user->id);
        })->get();

        return response()->json([
            'message' => 'Boards retrieved successfully',
            'boards' => $boards
        ]);
    }

    public function store(Request $request): JsonResponse
    {
        $validator = Validator::make($request->all(), [
            'name' => 'required|string|max:255',
        ]);

        if ($validator->fails()) {
            return response()->json([
                'message' => 'Validation failed',
                'errors' => $validator->errors()
            ], 422);
        }

        try {
            DB::beginTransaction();

            $board = Board::create($request->only('name'));

            // Give the creator admin access
            BoardAccess::create([
                'board_id' => $board->id,
                'user_id' => Auth::id(),
                'permission' => 'admin'
            ]);

            // Create initial board data with status timestamp
            /*BoardData::create([
                'board_id' => $board->id,
                'status_timestamp' => now()
            ]);*/

            DB::commit();

            return response()->json([
                'message' => 'Board created successfully',
                'id' => $board->id,
                'name' => $board->name,
                'created_at' => $board->created_at,
                'updated_at' => $board->updated_at
            ], 201);

        } catch (\Exception $e) {
            DB::rollBack();
            return response()->json([
                'message' => 'Failed to create board',
                'error' => $e->getMessage()
            ], 500);
        }
    }

    public function destroy($boardId): JsonResponse
    {
        $board = Board::find($boardId);

        if (!$board) {
            return response()->json([
                'message' => 'Board not found'
            ], 404);
        }

        // Check if user has admin access to this board
        $userAccess = BoardAccess::where('board_id', $boardId)
            ->where('user_id', Auth::id())
            ->where('permission', 'admin')
            ->first();

        if (!$userAccess && !Auth::user()->isSuperAdmin()) {
            return response()->json([
                'message' => 'Unauthorized to delete this board'
            ], 403);
        }

        $board->delete();

        return response()->json([
            'message' => 'Board deleted successfully'
        ]);
    }

    public function getAccess(Request $request, $boardId): JsonResponse
    {
        $board = Board::find($boardId);
        if (!$board) {
            return response()->json([
                'message' => 'Board not found'
            ], 404);
        }

        // Check if user has access to view board access
        $userAccess = BoardAccess::where('board_id', $boardId)
            ->where('user_id', Auth::id())
            ->whereIn('permission', ['admin'])
            ->first();

        if (!$userAccess && !Auth::user()->isSuperAdmin()) {
            return response()->json([
                'message' => 'Unauthorized to view board access'
            ], 403);
        }

        // Check if invert parameter is set to get users without access
        if ($request->has('invert') && $request->invert == 1) {
            $usersWithoutAccess = User::whereDoesntHave('boardAccesses', function ($query) use ($boardId) {
                $query->where('board_id', $boardId);
            })->select('id', 'username', 'email')->get();

            return response()->json([
                'message' => 'Users without board access retrieved successfully',
                'noaccess' => $usersWithoutAccess
            ]);
        }

        $accessList = BoardAccess::with('user')
            ->where('board_id', $boardId)
            ->get()
            ->map(function ($access) {
                return [
                    'id' => $access->id,
                    'user' => [
                        'id' => $access->user->id,
                        'username' => $access->user->username,
                        'email' => $access->user->email
                    ],
                    'permission' => $access->permission,
                    'created_at' => $access->created_at
                ];
            });

        return response()->json([
            'message' => 'Board access retrieved successfully',
            'access' => $accessList
        ]);
    }

    public function storeAccess(Request $request, $boardId): JsonResponse
    {
        $validator = Validator::make($request->all(), [
            'user_id' => 'required|exists:users,id',
            'permission' => 'required|in:read,edit,admin'
        ]);

        if ($validator->fails()) {
            return response()->json([
                'message' => 'Validation failed',
                'errors' => $validator->errors()
            ], 422);
        }

        $board = Board::find($boardId);
        if (!$board) {
            return response()->json([
                'message' => 'Board not found'
            ], 404);
        }

        // Check if current user has admin access to this board
        $currentUserAccess = BoardAccess::where('board_id', $boardId)
            ->where('user_id', Auth::id())
            ->whereIn('permission', ['admin'])
            ->first();

        if (!$currentUserAccess && !Auth::user()->isSuperAdmin()) {
            return response()->json([
                'message' => 'Unauthorized to add board access'
            ], 403);
        }

        // Check if target user exists
        $targetUser = User::find($request->user_id);
        if (!$targetUser) {
            return response()->json([
                'message' => 'Target user not found'
            ], 404);
        }

        // Check if access already exists
        $existingAccess = BoardAccess::where('board_id', $boardId)
            ->where('user_id', $request->user_id)
            ->first();

        if ($existingAccess) {
            return response()->json([
                'message' => 'Board access already exists for this user'
            ], 409);
        }

        try {
            BoardAccess::create([
                'board_id' => $boardId,
                'user_id' => $request->user_id,
                'permission' => $request->permission
            ]);

            return response()->json([
                'message' => 'Board access added successfully'
            ], 201);

        } catch (\Exception $e) {
            return response()->json([
                'message' => 'Failed to add board access',
                'error' => $e->getMessage()
            ], 500);
        }
    }

    public function updateAccess(Request $request, $boardId): JsonResponse
    {
        $validator = Validator::make($request->all(), [
            'user_id' => 'required|exists:users,id',
            'permission' => 'required|in:read,edit,admin'
        ]);

        if ($validator->fails()) {
            return response()->json([
                'message' => 'Validation failed',
                'errors' => $validator->errors()
            ], 422);
        }

        $board = Board::find($boardId);
        if (!$board) {
            return response()->json([
                'message' => 'Board not found'
            ], 404);
        }

        // Check if current user has admin access to this board
        $currentUserAccess = BoardAccess::where('board_id', $boardId)
            ->where('user_id', Auth::id())
            ->whereIn('permission', ['admin'])
            ->first();

        if (!$currentUserAccess && !Auth::user()->isSuperAdmin()) {
            return response()->json([
                'message' => 'Unauthorized to update board access'
            ], 403);
        }

        // Check if target user exists
        $targetUser = User::find($request->user_id);
        if (!$targetUser) {
            return response()->json([
                'message' => 'Target user not found'
            ], 404);
        }

        try {
            BoardAccess::updateOrCreate(
                [
                    'board_id' => $boardId,
                    'user_id' => $request->user_id
                ],
                [
                    'permission' => $request->permission
                ]
            );

            return response()->json([
                'message' => 'Board access updated successfully'
            ]);

        } catch (\Exception $e) {
            return response()->json([
                'message' => 'Failed to update board access',
                'error' => $e->getMessage()
            ], 500);
        }
    }

    public function deleteAccess(Request $request, $boardId, $userId): JsonResponse
    {
        $board = Board::find($boardId);
        if (!$board) {
            return response()->json([
                'message' => 'Board not found'
            ], 404);
        }
    
        // Check if current user has admin access to this board
        $currentUserAccess = BoardAccess::where('board_id', $boardId)
            ->where('user_id', Auth::id())
            ->whereIn('permission', ['admin'])
            ->first();
    
        if (!$currentUserAccess && !Auth::user()->isSuperAdmin()) {
            return response()->json([
                'message' => 'Unauthorized to delete board access'
            ], 403);
        }
    
        // Check if target user exists
        $targetUser = User::find($userId);
        if (!$targetUser) {
            return response()->json([
                'message' => 'Target user not found'
            ], 404);
        }
    
        // Prevent users from removing their own admin access if they're the only admin
        if ((int) $userId === Auth::id()) {
            $adminCount = BoardAccess::where('board_id', $boardId)
                ->where('permission', 'admin')
                ->count();
        
            if ($adminCount <= 1) {
                return response()->json([
                    'message' => 'Cannot remove your own admin access when you are the only admin'
                ], 422);
            }
        }
    
        try {
            $deleted = BoardAccess::where('board_id', $boardId)
                ->where('user_id', $userId)
                ->delete();
        
            if (!$deleted) {
                return response()->json([
                    'message' => 'Board access not found for this user'
                ], 404);
            }
        
            return response()->json([
                'message' => 'Board access deleted successfully'
            ]);
        
        } catch (\Exception $e) {
            return response()->json([
                'message' => 'Failed to delete board access',
                'error' => $e->getMessage()
            ], 500);
        }
    }
    
    public function storeBulkAccess(Request $request, $boardId): JsonResponse
    {
        $validator = Validator::make($request->all(), [
            'users' => 'required|array|min:1',
            'users.*.user_id' => 'required|exists:users,id',
            'users.*.permission' => 'required|in:read,edit,admin'
        ]);
    
        if ($validator->fails()) {
            return response()->json([
                'message' => 'Validation failed',
                'errors' => $validator->errors()
            ], 422);
        }
    
        $board = Board::find($boardId);
        if (!$board) {
            return response()->json([
                'message' => 'Board not found'
            ], 404);
        }
    
        // Check if current user has admin access to this board
        $currentUserAccess = BoardAccess::where('board_id', $boardId)
            ->where('user_id', Auth::id())
            ->whereIn('permission', ['admin'])
            ->first();
    
        if (!$currentUserAccess && !Auth::user()->isSuperAdmin()) {
            return response()->json([
                'message' => 'Unauthorized to add bulk board access'
            ], 403);
        }
    
        try {
            DB::beginTransaction();
        
            $results = [
                'successful' => [],
                'failed' => []
            ];
        
            foreach ($request->users as $userAccess) {
                $userId = $userAccess['user_id'];
                $permission = $userAccess['permission'];
            
                // Check if target user exists
                $targetUser = User::find($userId);
                if (!$targetUser) {
                    $results['failed'][] = [
                        'user_id' => $userId,
                        'reason' => 'User not found'
                    ];
                    continue;
                }
            
                // Check if access already exists
                $existingAccess = BoardAccess::where('board_id', $boardId)
                    ->where('user_id', $userId)
                    ->first();
            
                if ($existingAccess) {
                    $results['failed'][] = [
                        'user_id' => $userId,
                        'reason' => 'Board access already exists for this user'
                    ];
                    continue;
                }
            
                // Create new access
                BoardAccess::create([
                    'board_id' => $boardId,
                    'user_id' => $userId,
                    'permission' => $permission
                ]);
            
                $results['successful'][] = [
                    'user_id' => $userId,
                    'permission' => $permission
                ];
            }
        
            DB::commit();
        
            return response()->json([
                'message' => 'Bulk board access operation completed',
                'results' => $results
            ], 201);
        
        } catch (\Exception $e) {
            DB::rollBack();
            return response()->json([
                'message' => 'Failed to process bulk board access',
                'error' => $e->getMessage()
            ], 500);
        }
    }

    private function updateBoardStatusTimestamp($boardId)
    {
        Cache::put("board_{$boardId}_update_timestamp", now(), now()->addHours(24));
    }

    private function getBoardStatusUpdated($boardId, $userId) {
        $currentTimestamp = Cache::get("board_{$boardId}_update_timestamp");
        $lastUpdate = Cache::get("board_last_updated_{$boardId}_user_{$userId}");

        if (strcasecmp($currentTimestamp, $lastUpdate) === 0) {
            return false;
        } else {
            Cache::put("board_last_updated_{$boardId}_user_{$userId}", $currentTimestamp, now()->addHours(24));
            return true;
        }   
    }
    
    public function getBoardData(Request $request, $boardId)
    {
        $isLastMode = $request->query('last');

        // Last mode: Check if anything changed using the status timestamp
        if ($isLastMode) {
            if (!$this->getBoardStatusUpdated($boardId, $request->user()->id)) {
                return response()->json(['updated' => false], 204);
            }
        }

        $board = Board::with('cards')->findOrFail($boardId);

        // Build columns
        $columns = [
            'pending' => [],
            'ongoing' => [],
            'finished' => []
        ];

        foreach ($board->cards as $card) {
            if (isset($columns[$card->column_id])) {
                $columns[$card->column_id][] = [
                    'id' => $card->id,
                    'title' => $card->title,
                    'items' => $card->items ?? [],
                    'position' => $card->position
                ];
            }
        }

        // Log and return response
        $logData = [
            'mode' => $isLastMode ? 'last' : 'full',
            'columns_count' => [
                'pending' => count($columns['pending']),
                'ongoing' => count($columns['ongoing']),
                'finished' => count($columns['finished'])
            ]
        ];

        return response()->json($columns);
    }
    
    public function updateCard(Request $request, $boardId, $cardId = null)
    {    
        DB::transaction(function () use ($request, $boardId, $cardId) {
            $board = Board::findOrFail($boardId);
            
            if ($cardId) {
                // Update existing card
                $card = Card::where('board_id', $boardId)
                    ->where('id', $cardId)
                    ->lockForUpdate()
                    ->firstOrFail();
                
                $updateData = [
                    'title' => $request->title,
                    'column_id' => $request->column_id,
                ];
                
                // Always include items, default to empty array if not provided
                $updateData['items'] = $request->has('items') ? $request->items : [];
                
                $card->update($updateData);
            } else {
                // Create new card
                $maxPosition = Card::where('board_id', $boardId)
                    ->where('column_id', $request->column_id)
                    ->max('position');
                    
                $position = $maxPosition ? $maxPosition + 1 : 1;
                
                $cardData = [
                    'board_id' => $boardId,
                    'title' => $request->title,
                    'column_id' => $request->column_id,
                    'items' => $request->has('items') ? $request->items : [],
                    'position' => $position
                ];
                
                Card::create($cardData);
            }

            // Update board status timestamp
            $this->updateBoardStatusTimestamp($boardId);
        });
    
        return response()->json(['success' => true]);
    }
    
    public function deleteCard($boardId, $cardId)
    {
        DB::transaction(function () use ($boardId, $cardId) {
            Card::where('board_id', $boardId)
                ->where('id', $cardId)
                ->delete();

            // Update board status timestamp
            $this->updateBoardStatusTimestamp($boardId);
        });
    
        return response()->json(['success' => true]);
    }
    
    public function moveCard(Request $request, $boardId, $cardId)
    {
        DB::transaction(function () use ($request, $boardId, $cardId) {
            $card = Card::where('board_id', $boardId)
                ->where('id', $cardId)
                ->lockForUpdate()
                ->firstOrFail();
        
            $oldColumn = $card->column_id;
            $newColumn = $request->new_column;
        
            // If moving to the same column, just update position if provided
            if ($oldColumn === $newColumn) {
                if ($request->has('position')) {
                    $card->update(['position' => $request->position]);
                }
            } else {
                // Update positions in source column (decrement positions of cards after the moved card)
                Card::where('board_id', $boardId)
                    ->where('column_id', $oldColumn)
                    ->where('position', '>', $card->position)
                    ->decrement('position');
            
                // Get new position in target column (append to the end)
                $newPosition = Card::where('board_id', $boardId)
                    ->where('column_id', $newColumn)
                    ->max('position');
            
                $newPosition = $newPosition ? $newPosition + 1 : 1;
            
                $card->update([
                    'column_id' => $newColumn,
                    'position' => $newPosition
                ]);
            }

            // Update board status timestamp
            $this->updateBoardStatusTimestamp($boardId);
        });
    
        return response()->json(['success' => true]);
    }

    public function storeItem(Request $request, $boardId, $cardId)
    {
        $validator = Validator::make($request->all(), [
            'type' => 'required|string|in:text,description,attachment,checklist',
            'data' => 'required|array'
        ]);
    
        if ($validator->fails()) {
            return response()->json([
                'message' => 'Validation failed',
                'errors' => $validator->errors()
            ], 422);
        }
    
        // Check board and card exist and user has access
        $card = Card::where('board_id', $boardId)
            ->where('id', $cardId)
            ->first();
    
        if (!$card) {
            return response()->json([
                'message' => 'Card not found'
            ], 404);
        }
    
        $userAccess = BoardAccess::where('board_id', $boardId)
            ->where('user_id', Auth::id())
            ->whereIn('permission', ['edit', 'admin'])
            ->first();
    
        if (!$userAccess) {
            return response()->json([
                'message' => 'Unauthorized to add items to this card'
            ], 403);
        }
    
        try {
            DB::transaction(function () use ($request, $card, $boardId) {
                $items = $card->items ?? [];
            
                // Process the data based on type to ensure proper structure
                $processedData = $this->processItemData($request->type, $request->data);
            
                $newItem = [
                    'id' => (string) \Illuminate\Support\Str::uuid(),
                    'type' => $request->type,
                    'data' => $processedData,
                    'created_at' => now()->toISOString(),
                    'updated_at' => now()->toISOString()
                ];
            
                $items[] = $newItem;
                $card->items = $items;
                $card->save();

                // Update board status timestamp
                $this->updateBoardStatusTimestamp($boardId);
            });
        
            return response()->json([
                'success' => true,
                'message' => 'Item added successfully'
            ]);
        
        } catch (\Exception $e) {
            return response()->json([
                'message' => 'Failed to add item',
                'error' => $e->getMessage()
            ], 500);
        }
    }
    
    // Add this new method to process item data
    private function processItemData($type, $data)
    {
        switch ($type) {
            case 'text':
                return ['text' => $data['text'] ?? ''];
            
            case 'description':
                return ['description' => $data['description'] ?? ''];
            
            case 'attachment':
                $urls = [];

                // Handle multiple URLs
                if (isset($data['urls']) && is_array($data['urls'])) {
                    // If urls is an array of strings (from frontend form)
                    foreach ($data['urls'] as $url) {
                        if (is_string($url)) {
                            $urls[] = $url;
                        } else if (is_array($url)) {
                            // If url is an array with proper structure (for compatibility)
                            $urls[] = $url['url'] ?? $url;
                        }
                    }
                }

                return [
                    'title' => $data['title'] ?? '',
                    'urls' => $urls
                ];
            
            case 'checklist':
                $tasks = [];

                // Preserve task IDs if they exist, otherwise generate new ones
                if (isset($data['tasks']) && is_array($data['tasks'])) {
                    foreach ($data['tasks'] as $task) {
                        if (is_string($task)) {
                            // If task is just a string (from frontend form)
                            $tasks[] = [
                                'id' => (string) \Illuminate\Support\Str::uuid(),
                                'text' => $task,
                                'completed' => false
                            ];
                        } else if (is_array($task)) {
                            // If task is an array with proper structure
                            $tasks[] = [
                                'id' => $task['id'] ?? (string) \Illuminate\Support\Str::uuid(),
                                'text' => $task['text'] ?? '',
                                'completed' => $task['completed'] ?? false
                            ];
                        }
                    }
                }

                return [
                    'title' => $data['title'] ?? 'Checklist',
                    'tasks' => $tasks
                ];
            
            default:
                return $data;
        }
    }
    
    public function updateItem(Request $request, $boardId, $cardId, $itemId)
    {
        $validator = Validator::make($request->all(), [
            'type' => 'required|string|in:text,description,attachment,checklist',
            'data' => 'required|array'
        ]);
    
        if ($validator->fails()) {
            return response()->json([
                'message' => 'Validation failed',
                'errors' => $validator->errors()
            ], 422);
        }
    
        $card = Card::where('board_id', $boardId)
            ->where('id', $cardId)
            ->first();
    
        if (!$card) {
            return response()->json([
                'message' => 'Card not found'
            ], 404);
        }
    
        $userAccess = BoardAccess::where('board_id', $boardId)
            ->where('user_id', Auth::id())
            ->whereIn('permission', ['edit', 'admin'])
            ->first();
    
        if (!$userAccess) {
            return response()->json([
                'message' => 'Unauthorized to update items in this card'
            ], 403);
        }
    
        try {
            DB::transaction(function () use ($request, $card, $itemId, $boardId) {
                $items = $card->items ?? [];
            
                $itemIndex = collect($items)->search(function ($item) use ($itemId) {
                    return ($item['id'] ?? '') === $itemId;
                });
            
                if ($itemIndex === false) {
                    throw new \Exception('Item not found');
                }
            
                // Process the data based on type to ensure proper structure
                $processedData = $this->processItemData($request->type, $request->data);
            
                $items[$itemIndex] = [
                    'id' => $itemId,
                    'type' => $request->type,
                    'data' => $processedData,
                    'created_at' => $items[$itemIndex]['created_at'] ?? now()->toISOString(),
                    'updated_at' => now()->toISOString()
                ];
            
                $card->items = $items;
                $card->save();

                // Update board status timestamp
                $this->updateBoardStatusTimestamp($boardId);
            });
        
            return response()->json([
                'success' => true,
                'message' => 'Item updated successfully'
            ]);
        
        } catch (\Exception $e) {
            return response()->json([
                'message' => 'Failed to update item',
                'error' => $e->getMessage()
            ], 500);
        }
    }

    public function deleteItem($boardId, $cardId, $itemId)
    {
        $card = Card::where('board_id', $boardId)
            ->where('id', $cardId)
            ->first();

        if (!$card) {
            return response()->json([
                'message' => 'Card not found'
            ], 404);
        }

        $userAccess = BoardAccess::where('board_id', $boardId)
            ->where('user_id', Auth::id())
            ->whereIn('permission', ['edit', 'admin'])
            ->first();

        if (!$userAccess) {
            return response()->json([
                'message' => 'Unauthorized to delete items from this card'
            ], 403);
        }

        try {
            DB::transaction(function () use ($card, $itemId, $boardId) {
                $items = $card->items ?? [];

                $updatedItems = array_filter($items, function ($item) use ($itemId) {
                    return ($item['id'] ?? '') !== $itemId;
                });

                $card->items = array_values($updatedItems);
                $card->save();

                // Update board status timestamp
                $this->updateBoardStatusTimestamp($boardId);
            });

            return response()->json([
                'success' => true,
                'message' => 'Item deleted successfully'
            ]);

        } catch (\Exception $e) {
            return response()->json([
                'message' => 'Failed to delete item',
                'error' => $e->getMessage()
            ], 500);
        }
    }

    public function updateChecklistTask(Request $request, $boardId, $cardId, $itemId, $taskId)
    {
        $validator = Validator::make($request->all(), [
            'completed' => 'required|boolean'
        ]);

        if ($validator->fails()) {
            return response()->json([
                'message' => 'Validation failed',
                'errors' => $validator->errors()
            ], 422);
        }

        $card = Card::where('board_id', $boardId)
            ->where('id', $cardId)
            ->first();

        if (!$card) {
            return response()->json([
                'message' => 'Card not found'
            ], 404);
        }

        $userAccess = BoardAccess::where('board_id', $boardId)
            ->where('user_id', Auth::id())
            ->whereIn('permission', ['edit', 'admin'])
            ->first();

        if (!$userAccess) {
            return response()->json([
                'message' => 'Unauthorized to update checklist tasks'
            ], 403);
        }

        try {
            DB::transaction(function () use ($request, $card, $itemId, $taskId, $boardId) {
                $items = $card->items ?? [];

                $itemIndex = collect($items)->search(function ($item) use ($itemId) {
                    return ($item['id'] ?? '') === $itemId;
                });

                if ($itemIndex === false || $items[$itemIndex]['type'] !== 'checklist') {
                    throw new \Exception('Checklist item not found');
                }

                // Update the specific task
                $tasks = $items[$itemIndex]['data']['tasks'] ?? [];
                $taskIndex = collect($tasks)->search(function ($task) use ($taskId) {
                    return ($task['id'] ?? '') == $taskId;
                });

                if ($taskIndex !== false) {
                    $tasks[$taskIndex]['completed'] = $request->completed;
                    $items[$itemIndex]['data']['tasks'] = $tasks;
                    $items[$itemIndex]['updated_at'] = now()->toISOString();

                    $card->items = $items;
                    $card->save();

                    // Update board status timestamp
                    $this->updateBoardStatusTimestamp($boardId);
                }
            });

            return response()->json([
                'success' => true,
                'message' => 'Checklist task updated successfully'
            ]);

        } catch (\Exception $e) {
            return response()->json([
                'message' => 'Failed to update checklist task',
                'error' => $e->getMessage()
            ], 500);
        }
    }
}