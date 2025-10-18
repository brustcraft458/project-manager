<?php

namespace App\Http\controllers;

use App\Models\BoardCard;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;

class BoardCardController extends Controller
{
    /**
     * Memperbarui posisi kartu setelah di-drag-and-drop.
     */
    public function move(Request $request, BoardCard $card)
    {
        $validated = $request->validate([
            'column_id' => 'required|in:pending,ongoing,finished',
            'position' => 'required|integer|min:1',
        ]);

        $oldColumn = $card->column_id;
        $oldPosition = $card->position;
        $newColumn = $validated['column_id'];
        $newPosition = $validated['position'];

        try {
            DB::beginTransaction();

            if ($oldColumn === $newColumn) {
                if ($newPosition > $oldPosition) {
                    BoardCard::where('board_id', $card->board_id)
                        ->where('column_id', $oldColumn)
                        ->whereBetween('position', [$oldPosition + 1, $newPosition])
                        ->decrement('position');
                } else {
                    BoardCard::where('board_id', $card->board_id)
                        ->where('column_id', $oldColumn)
                        ->whereBetween('position', [$newPosition, $oldPosition - 1])
                        ->increment('position');
                }
            }
            else {
                BoardCard::where('board_id', $card->board_id)
                    ->where('column_id', $oldColumn)
                    ->where('position', '>', $oldPosition)
                    ->decrement('position');

                BoardCard::where('board_id', $card->board_id)
                    ->where('column_id', $newColumn)
                    ->where('position', '>=', $newPosition)
                    ->increment('position');
            }

            $card->update([
                'column_id' => $newColumn,
                'position' => $newPosition,
            ]);

            DB::commit();

            return redirect()->back();

        } catch (\Exception $e) {
            DB::rollBack();
            return redirect()->back()->withErrors(['message' => $e->getMessage()]);
        }
    }
}
