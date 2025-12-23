<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class Drawing extends Model
{
    use HasFactory;

    protected $fillable = [
        'user_id',
        'session_id',
        'child_profile_id',
        'template_id',
        'title',
        'drawing_path',
        'thumbnail_path',
        'is_shared',
        'is_approved',
        'is_flagged',
        'shared_at',
        'expires_at',
    ];

    protected function casts(): array
    {
        return [
            'is_shared' => 'boolean',
            'is_approved' => 'boolean',
            'is_flagged' => 'boolean',
            'shared_at' => 'datetime',
            'expires_at' => 'datetime',
        ];
    }

    /**
     * Get the user.
     */
    public function user()
    {
        return $this->belongsTo(User::class);
    }

    /**
     * Get the child profile.
     */
    public function childProfile()
    {
        return $this->belongsTo(ChildProfile::class);
    }

    /**
     * Get the template.
     */
    public function template()
    {
        return $this->belongsTo(DrawingTemplate::class, 'template_id');
    }

    /**
     * Get the share logs.
     */
    public function shares()
    {
        return $this->hasMany(DrawingShare::class);
    }

    /**
     * Get the full URL for the drawing.
     */
    public function getUrlAttribute(): string
    {
        return asset('storage/' . $this->drawing_path);
    }

    /**
     * Get the thumbnail URL.
     */
    public function getThumbnailUrlAttribute(): ?string
    {
        if (!$this->thumbnail_path) {
            return null;
        }
        return asset('storage/' . $this->thumbnail_path);
    }

    /**
     * Scope for shared drawings.
     */
    public function scopeShared($query)
    {
        return $query->where('is_shared', true);
    }

    /**
     * Scope for approved drawings.
     */
    public function scopeApproved($query)
    {
        return $query->where('is_approved', true);
    }

    /**
     * Scope for flagged drawings.
     */
    public function scopeFlagged($query)
    {
        return $query->where('is_flagged', true);
    }

    /**
     * Scope for pending moderation.
     */
    public function scopePendingModeration($query)
    {
        return $query->where('is_shared', true)
                     ->where('is_approved', false)
                     ->where('is_flagged', false);
    }

    /**
     * Scope for non-expired drawings.
     */
    public function scopeNotExpired($query)
    {
        return $query->where(function ($q) {
            $q->whereNull('expires_at')
              ->orWhere('expires_at', '>', now());
        });
    }

    /**
     * Check if drawing is expired.
     */
    public function isExpired(): bool
    {
        return $this->expires_at && $this->expires_at->isPast();
    }
}

