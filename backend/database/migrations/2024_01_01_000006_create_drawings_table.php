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
        // Drawing templates (coloring pages)
        Schema::create('drawing_templates', function (Blueprint $table) {
            $table->id();
            $table->string('title');
            $table->string('slug')->unique();
            $table->string('category')->default('general');
            $table->string('image_path'); // The outline/template image
            $table->string('thumbnail_path')->nullable();
            $table->boolean('is_published')->default(false);
            $table->boolean('is_premium')->default(false);
            $table->integer('use_count')->default(0);
            $table->foreignId('created_by')->nullable()->constrained('users')->nullOnDelete();
            $table->timestamps();

            $table->index(['category', 'is_published']);
        });

        // User drawings
        Schema::create('drawings', function (Blueprint $table) {
            $table->id();
            $table->foreignId('user_id')->constrained()->onDelete('cascade');
            $table->foreignId('child_profile_id')->nullable()->constrained()->onDelete('cascade');
            $table->foreignId('template_id')->nullable()->constrained('drawing_templates')->nullOnDelete();
            $table->string('title')->nullable();
            $table->string('drawing_path'); // Path to the saved drawing PNG
            $table->string('thumbnail_path')->nullable();
            $table->boolean('is_shared')->default(false);
            $table->boolean('is_approved')->default(false); // Admin moderation
            $table->boolean('is_flagged')->default(false);
            $table->timestamp('shared_at')->nullable();
            $table->timestamps();

            $table->index(['user_id', 'child_profile_id']);
            $table->index(['is_shared', 'is_approved']);
        });

        // Share logs
        Schema::create('drawing_shares', function (Blueprint $table) {
            $table->id();
            $table->foreignId('drawing_id')->constrained()->onDelete('cascade');
            $table->foreignId('user_id')->constrained()->onDelete('cascade');
            $table->string('platform')->default('whatsapp'); // whatsapp, download, etc.
            $table->string('ip_address')->nullable();
            $table->timestamp('shared_at');

            $table->index(['drawing_id', 'shared_at']);
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('drawing_shares');
        Schema::dropIfExists('drawings');
        Schema::dropIfExists('drawing_templates');
    }
};

