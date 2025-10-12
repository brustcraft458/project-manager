<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
public function up()
{
    Schema::create('board_cards', function (Blueprint $table) {
        $table->id();
        $table->foreignId('board_id')->constrained()->onDelete('cascade');
        $table->string('title');
        $table->enum('column_id', ['pending', 'ongoing', 'finished']);
        $table->json('items')->nullable(); // Make sure this is json type
        $table->integer('position')->default(1);
        $table->timestamps();
        
        $table->index(['board_id', 'column_id', 'position']);
    });
}

    public function down()
    {
        Schema::dropIfExists('board_cards');
    }
};