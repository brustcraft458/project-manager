<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\HasMany;

class Board extends Model
{
    protected $fillable = ['name', 'user_id'];

    protected $casts = [
        'columns' => 'array'
    ];

    public function cards(): HasMany
    {
        return $this->hasMany(BoardCard::class);
    }

    public function boardAccesses(): HasMany
    {
        return $this->hasMany(BoardAccess::class);
    }
}