<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Support\Str;

class Story extends Model
{
    use HasFactory;

    protected $fillable = [
        'title',
        'slug',
        'description',
        'text',
        'language_code',
        'age_min',
        'age_max',
        'category',
        'tags',
        'thumbnail_path',
        'images',
        'duration_estimate',
        'author',
        'is_published',
        'is_premium',
        'view_count',
        'rating',
        'rating_count',
        'created_by',
    ];

    protected function casts(): array
    {
        return [
            'tags' => 'array',
            'images' => 'array',
            'is_published' => 'boolean',
            'is_premium' => 'boolean',
            'rating' => 'float',
        ];
    }

    /**
     * Boot the model.
     */
    protected static function boot()
    {
        parent::boot();

        static::creating(function ($story) {
            if (empty($story->slug)) {
                $story->slug = Str::slug($story->title);
            }
            
            // Ensure unique slug
            $originalSlug = $story->slug;
            $count = 1;
            while (static::where('slug', $story->slug)->exists()) {
                $story->slug = $originalSlug . '-' . $count++;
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
     * Get the creator of the story.
     */
    public function creator()
    {
        return $this->belongsTo(User::class, 'created_by');
    }

    /**
     * Get the audio files for the story.
     */
    public function audioFiles()
    {
        return $this->hasMany(StoryAudio::class);
    }

    /**
     * Get the sentences from the story text.
     */
    public function getSentencesAttribute(): array
    {
        return preg_split('/(?<=[.!?])\s+/', $this->text, -1, PREG_SPLIT_NO_EMPTY);
    }

    /**
     * Estimate reading duration based on text length.
     */
    public function getEstimatedDurationAttribute(): int
    {
        // Average reading speed for children: ~100-150 words per minute
        $wordCount = str_word_count($this->text);
        return (int) ceil($wordCount / 100);
    }

    /**
     * Increment view count.
     */
    public function incrementViews(): void
    {
        $this->increment('view_count');
    }

    /**
     * Update rating.
     */
    public function updateRating(int $newRating): void
    {
        $totalRating = ($this->rating * $this->rating_count) + $newRating;
        $this->rating_count++;
        $this->rating = $totalRating / $this->rating_count;
        $this->save();
    }

    /**
     * Scope for published stories.
     */
    public function scopePublished($query)
    {
        return $query->where('is_published', true);
    }

    /**
     * Scope for free stories.
     */
    public function scopeFree($query)
    {
        return $query->where('is_premium', false);
    }

    /**
     * Scope for stories in age range.
     */
    public function scopeForAge($query, int $age)
    {
        return $query->where('age_min', '<=', $age)
                     ->where('age_max', '>=', $age);
    }

    /**
     * Scope for stories by language.
     */
    public function scopeLanguage($query, string $languageCode)
    {
        return $query->where('language_code', $languageCode);
    }

    /**
     * Scope for stories by category.
     */
    public function scopeCategory($query, string $category)
    {
        return $query->where('category', $category);
    }

    /**
     * Search stories.
     */
    public function scopeSearch($query, string $term)
    {
        return $query->where(function ($q) use ($term) {
            $q->where('title', 'LIKE', "%{$term}%")
              ->orWhere('description', 'LIKE', "%{$term}%");
        });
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
     * Get the image URLs.
     */
    public function getImageUrlsAttribute(): array
    {
        if (!$this->images || !is_array($this->images)) {
            return [];
        }

        return array_map(function ($path) {
            return asset('storage/' . $path);
        }, $this->images);
    }
}

