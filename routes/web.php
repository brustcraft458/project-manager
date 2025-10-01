<?php

use Illuminate\Support\Facades\Route;

Route::get('/board/{id}', function () {
    return view('cardboard');
});


Route::get('/boards', function () {
    return view('cardboard-list');
});
