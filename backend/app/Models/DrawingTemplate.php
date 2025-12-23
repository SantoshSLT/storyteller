<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Support\Str;

class DrawingTemplate extends Model
{
    use HasFactory;

    protected $fillable = [
        'title',
        'slug',
        'category',
        'image_path',
        'thumbnail_path',
        'is_published',
        'is_premium',
        'use_count',
        'created_by',
    ];

    protected function casts(): array
    {
        return [
            'is_published' => 'boolean',
            'is_premium' => 'boolean',
        ];
    }

    /**
     * Boot the model.
     */
    protected static function boot()
    {
        parent::boot();

        static::creating(function ($template) {
            if (empty($template->slug)) {
                $template->slug = Str::slug($template->title);
            }
        });
    }

    /**
     * Get the route key name.
     */
    public function getRouteKeyName(): string
    {
        return 'slug';
    }

    /**
     * Get the creator.
     */
    public function creator()
    {
        return $this->belongsTo(User::class, 'created_by');
    }

    /**
     * Get the drawings using this template.
     */
    public function drawings()
    {
        return $this->hasMany(Drawing::class, 'template_id');
    }

    /**
     * Get the full URL for the image.
     */
    public function getUrlAttribute(): string
    {
        if (!$this->image_path) {
            return '';
        }
        return \Illuminate\Support\Facades\Storage::disk('public')->url($this->image_path);
    }

    /**
     * Get the thumbnail URL.
     */
    public function getThumbnailUrlAttribute(): ?string
    {
        if (!$this->thumbnail_path) {
            return $this->url;
        }
        return \Illuminate\Support\Facades\Storage::disk('public')->url($this->thumbnail_path);
    }

    /**
     * Increment use count.
     */
    public function incrementUseCount(): void
    {
        $this->increment('use_count');
    }

    /**
     * Scope for published templates.
     */
    public function scopePublished($query)
    {
        return $query->where('is_published', true);
    }

    /**
     * Scope for category.
     */
    public function scopeCategory($query, string $category)
    {
        return $query->where('category', $category);
    }
}

