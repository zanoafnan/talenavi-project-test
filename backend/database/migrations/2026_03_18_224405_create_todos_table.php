<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    /**
     * Run the migrations.
     */
    public function up(): void
    {
        Schema::create('todos', function (Blueprint $table) {
            $table->id();
            $table->string('title');
            $table->string('assignee')->nullable();
            $table->date('due_date');
            $table->integer('time_tracked')->default(0);
            $table->string('status')->default('pending'); // pending, open, in_progress, completed, etc.
            $table->string('priority'); // low, medium, high, critical, best effort, etc.
            $table->string('type')->nullable(); // feature enhancements, bug, other
            $table->integer('estimated_sp')->nullable();
            $table->integer('actual_sp')->nullable(); // can map to time tracked
            $table->timestamps();
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('todos');
    }
};
