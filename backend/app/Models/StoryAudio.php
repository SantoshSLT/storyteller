<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class StoryAudio extends Model
{
    use HasFactory;

    protected $table = 'story_audio';

    protected $fillable = [
        'story_id',
        'provider',
        'voice_name',
        'language_code',
        'audio_path',
        'length_seconds',
        'file_size',
        'rate',
        'pitch',
    ];

    protected function casts(): array
    {
        return [
            'rate' => 'float',
            'pitch' => 'float',
        ];
    }

    /**
     * Get the story that owns the audio.
     */
    public function story()
    {
        return $this->belongsTo(Story::class);
    }

    /**
     * Get the full URL for the audio file.
     */
    public function getUrlAttribute(): string
    {
        return asset('storage/' . $this->audio_path);
    }

    /**
     * Get formatted duration.
     */
    public function getFormattedDurationAttribute(): string
    {
        if (!$this->length_seconds) {
            return '0:00';
        }

        $minutes = floor($this->length_seconds / 60);
        $seconds = $this->length_seconds % 60;
        
        return sprintf('%d:%02d', $minutes, $seconds);
    }

    /**
     * Scope for specific provider.
     */
    public function scopeProvider($query, string $provider)
    {
        return $query->where('provider', $provider);
    }

    /**
     * Scope for specific language.
     */
    public function scopeLanguage($query, string $languageCode)
    {
        return $query->where('language_code', $languageCode);
    }
}

