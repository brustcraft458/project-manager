<?php

namespace App\Http\Controllers;

use App\Models\Board;
use App\Models\BoardAccess;
use App\Models\BoardData;
use App\Models\User;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Validator;
use Illuminate\Support\Facades\Auth;
use Carbon\Carbon;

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

    public function storeData(Request $request, $boardId): JsonResponse
    {
        $validator = Validator::make($request->all(), [
            'data' => 'required|json',
        ]);

        if ($validator->fails()) {
            return response()->json([
                'message' => 'Validation failed',
                'errors' => $validator->errors()
            ], 422);
        }

        // Check board exists and user has access
        $board = Board::find($boardId);
        if (!$board) {
            return response()->json([
                'message' => 'Board not found'
            ], 404);
        }

        $userAccess = BoardAccess::where('board_id', $boardId)
            ->where('user_id', Auth::id())
            ->whereIn('permission', ['edit', 'admin'])
            ->first();

        if (!$userAccess) {
            return response()->json([
                'message' => 'Unauthorized to add data to this board'
            ], 403);
        }

        // Sanitize JSON data
        $rawData = json_decode($request->input('data'), true);
        $sanitizedData = $this->sanitizeData($rawData);

        try {
            DB::beginTransaction();

            // Store new data
            $boardData = BoardData::create([
                'board_id' => $boardId,
                'user_id' => Auth::id(),
                'data' => $sanitizedData,
                'created_at' => now()
            ]);

            // Keep only last 10 records
            $dataCount = BoardData::where('board_id', $boardId)->count();
            if ($dataCount > 10) {
                $oldestRecords = BoardData::where('board_id', $boardId)
                    ->orderBy('created_at', 'asc')
                    ->limit($dataCount - 10)
                    ->pluck('id');
                
                BoardData::whereIn('id', $oldestRecords)->delete();
            }

            DB::commit();

            return response()->json([
                'message' => 'Board data stored successfully',
                'id' => $boardData->id
            ], 201);

        } catch (\Exception $e) {
            DB::rollBack();
            return response()->json([
                'message' => 'Failed to store board data',
                'error' => $e->getMessage()
            ], 500);
        }
    }

    public function getData(Request $request, $boardId): JsonResponse
    {
        $board = Board::find($boardId);
        if (!$board) {
            return response()->json([
                'message' => 'Board not found'
            ], 404);
        }

        // Check if user has access to view board data
        $userAccess = BoardAccess::where('board_id', $boardId)
            ->where('user_id', Auth::id())
            ->first();

        if (!$userAccess) {
            return response()->json([
                'message' => 'Unauthorized to view board data'
            ], 403);
        }

        $query = BoardData::where('board_id', $boardId);

        // Get the latest data
        $boardData = $query->orderBy('created_at', 'desc')->first();

        if (!$boardData) {
            return response()->json([
                'message' => 'No board data found'
            ], 404);
        }

        if ($request->has('current_id') && $request->current_id == $boardData->id) {
            return response()->json([
                'message' => 'No board update'
            ], 304);
        }

        return response()->json([
            'message' => 'Board data retrieved successfully',
            'id' => $boardData->id,
            'board_id' => $boardData->board_id,
            'user_id' => $boardData->user_id,
            'data' => $boardData->data,
            'created_at' => $boardData->created_at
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

    private function sanitizeData($data)
    {
        if (is_array($data)) {
            return array_map([$this, 'sanitizeData'], $data);
        } elseif (is_string($data)) {
            // Allow only A-Z, 0-9, and ://
            return preg_replace('/[^A-Z0-9:\/\/]/i', '', $data);
        } else {
            return $data;
        }
    }
}