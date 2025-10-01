<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class BoardData extends Model
{
    use HasFactory;

    protected $fillable = [
        'board_id',
        'user_id',
        'data'
    ];

    protected $casts = [
        'data' => 'array',
    ];

    public $timestamps = false;
    protected $dates = ['created_at'];

    public function board(): BelongsTo
    {
        return $this->belongsTo(Board::class);
    }

    public function user(): BelongsTo
    {
        return $this->belongsTo(User::class);
    }
}