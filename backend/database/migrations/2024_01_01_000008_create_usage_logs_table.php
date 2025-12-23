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
        Schema::create('usage_logs', function (Blueprint $table) {
            $table->id();
            $table->foreignId('user_id')->constrained()->onDelete('cascade');
            $table->foreignId('child_profile_id')->nullable()->constrained()->onDelete('cascade');
            $table->string('feature'); // stories, sudoku, quiz, drawing
            $table->integer('count')->default(0);
            $table->date('period_start');
            $table->date('period_end');
            $table->timestamps();

            $table->unique(['user_id', 'child_profile_id', 'feature', 'period_start'], 'usage_log_unique');
            $table->index(['user_id', 'feature', 'period_start']);
        });

        // Activity logs (for analytics)
        Schema::create('activity_logs', function (Blueprint $table) {
            $table->id();
            $table->foreignId('user_id')->nullable()->constrained()->onDelete('cascade');
            $table->foreignId('child_profile_id')->nullable()->constrained()->onDelete('cascade');
            $table->string('action'); // view_story, play_game, complete_quiz, etc.
            $table->string('subject_type')->nullable(); // Story, Quiz, etc.
            $table->unsignedBigInteger('subject_id')->nullable();
            $table->json('metadata')->nullable();
            $table->string('ip_address')->nullable();
            $table->string('user_agent')->nullable();
            $table->timestamp('created_at');

            $table->index(['user_id', 'action', 'created_at']);
            $table->index(['subject_type', 'subject_id']);
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('activity_logs');
        Schema::dropIfExists('usage_logs');
    }
};

