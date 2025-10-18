<?php

namespace App\Http\Controllers;

use App\Models\Board;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;
use Inertia\Inertia;
use Illuminate\Support\Facades\DB;
use App\Models\BoardAccess;
use App\Models\BoardCard;

class BoardController extends Controller
{
    public function index()
    {
        $user = Auth::user();
        $boards = Board::whereHas('accesses', function ($query) use ($user) {
            $query->where('user_id', $user->id);
        })->orderBy('name')->get();

        return Inertia::render('Boards/Index', [
            'boards' => $boards,
        ]);
    }

    public function store(Request $request)
    {
        $validated = $request->validate([
            'name' => 'required|string|max:255',
        ]);

        try {
            DB::beginTransaction();

            $board = Board::create($validated);

            BoardAccess::create([
                'board_id' => $board->id,
                'user_id' => Auth::id(),
                'permission' => 'admin'
            ]);

            DB::commit();

            return redirect()->route('boards.index');

        } catch (\Exception $e) {
            DB::rollBack();
            return redirect()->back()->withErrors(['message' => $e->getMessage()]);
        }
    }

    public function show(Board $board)
    {

        $cards = $board->cards()
                    ->orderBy('position', 'asc')
                    ->get()
                    ->groupBy('column_id');

        $columns = [
            'pending' => $cards->get('pending', []),
            'ongoing' => $cards->get('ongoing', []),
            'finished' => $cards->get('finished', []),
        ];

        return Inertia::render('Boards/Show', [
            'board' => $board,
            'columns' => $columns,
        ]);
    }

    public function storeCard(Request $request)
    {
        $validated = $request->validate([
            'title' => 'required|string|max:255',
            'column_id' => 'required|in:pending,ongoing,finished',
            'board_id' => 'required|exists:boards,id',
        ]);

        $maxPosition = BoardCard::where('board_id', $validated['board_id'])
                            ->where('column_id', $validated['column_id'])
                            ->max('position');

        BoardCard::create([
            'title' => $validated['title'],
            'column_id' => $validated['column_id'],
            'board_id' => $validated['board_id'],
            'position' => $maxPosition + 1,
        ]);

        return redirect()->back();
    }
}
