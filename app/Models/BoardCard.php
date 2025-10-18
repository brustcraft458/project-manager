<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Concerns\HasUuids; 
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class BoardCard extends Model
{
    use HasFactory, HasUuids;

    protected $fillable = [
        'board_id',
        'title',
        'column_id',
        'items',
        'position'
    ];

    protected $casts = [
        'items' => 'array'
    ];

    public function board()
    {
        return $this->belongsTo(Board::class);
    }
}
