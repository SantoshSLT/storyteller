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
        Schema::create('story_audio', function (Blueprint $table) {
            $table->id();
            $table->foreignId('story_id')->constrained()->onDelete('cascade');
            $table->string('provider')->default('browser'); // browser, polly, google, elevenlabs
            $table->string('voice_name');
            $table->string('language_code', 10);
            $table->string('audio_path');
            $table->integer('length_seconds')->nullable();
            $table->integer('file_size')->nullable(); // In bytes
            $table->decimal('rate', 3, 2)->default(1.0);
            $table->decimal('pitch', 3, 2)->default(1.0);
            $table->timestamps();

            $table->unique(['story_id', 'provider', 'voice_name', 'language_code'], 'story_audio_unique');
            $table->index(['story_id', 'language_code']);
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('story_audio');
    }
};

