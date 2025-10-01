<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::table('users', function (Blueprint $table) {
            $table->string('username')->unique();
            $table->enum('role', ['user', 'admin', 'superadmin'])->default('user');
            $table->timestamp('verified_at')->nullable();
            $table->dropColumn('name'); // Remove default name column
        });
    }

    public function down(): void
    {
        Schema::table('users', function (Blueprint $table) {
            $table->dropColumn(['username', 'role', 'verified_at']);
            $table->string('name');
        });
    }
};