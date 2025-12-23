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
        Schema::create('stories', function (Blueprint $table) {
            $table->id();
            $table->string('title');
            $table->string('slug')->unique();
            $table->text('description')->nullable();
            $table->longText('text'); // Full story text
            $table->string('language_code', 10)->default('en');
            $table->tinyInteger('age_min')->default(2);
            $table->tinyInteger('age_max')->default(10);
            $table->enum('category', [
                'bedtime',
                'moral',
                'fairy',
                'myth',
                'motivational',
                'fable',
                'grandma'
            ])->default('moral');
            $table->json('tags')->nullable(); // Additional tags
            $table->string('thumbnail_path')->nullable();
            $table->json('images')->nullable(); // Array of image paths (1-3)
            $table->smallInteger('duration_estimate')->nullable(); // Estimated reading time in minutes
            $table->string('author')->nullable();
            $table->boolean('is_published')->default(false);
            $table->boolean('is_premium')->default(false);
            $table->integer('view_count')->default(0);
            $table->decimal('rating', 3, 2)->nullable();
            $table->integer('rating_count')->default(0);
            $table->foreignId('created_by')->nullable()->constrained('users')->nullOnDelete();
            $table->timestamps();

            $table->index(['language_code', 'is_published']);
            $table->index(['category', 'is_published']);
            $table->index(['age_min', 'age_max', 'is_published']);
            
            // Fulltext index only supported on MySQL/MariaDB
            if (config('database.default') !== 'sqlite') {
                $table->fullText(['title', 'description', 'text']);
            }
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('stories');
    }
};

