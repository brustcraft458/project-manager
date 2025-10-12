<?php

use Illuminate\Support\Facades\Route;

Route::get('/', function () {
    return redirect('/boards');
});

Route::get('/board/{id}', function ($id) {
    //return "" . $id;
    return view('cardboard', ['board_id' => $id]);
});


Route::get('/boards', function () {
    return view('cardboard-list');
});
