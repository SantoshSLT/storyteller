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
        Schema::table('drawings', function (Blueprint $table) {
            $table->timestamp('expires_at')->nullable()->after('shared_at');
            $table->string('session_id')->nullable()->after('user_id'); // For non-logged-in users
            $table->index('expires_at');
            $table->index('session_id');
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::table('drawings', function (Blueprint $table) {
            $table->dropIndex(['expires_at']);
            $table->dropIndex(['session_id']);
            $table->dropColumn(['expires_at', 'session_id']);
        });
    }
};
