<?php

namespace App\Services\TTS;

use App\Models\Story;
use App\Models\StoryAudio;
use Illuminate\Support\Facades\Cache;

class TTSService
{
    protected array $providers = [];
    protected ?TTSProviderInterface $defaultProvider = null;

    public function __construct()
    {
        // Register providers
        $this->registerProvider(new GoogleTTSProvider());
        
        // Set default provider
        $this->defaultProvider = $this->providers['google'] ?? null;
    }

    /**
     * Register a TTS provider.
     */
    public function registerProvider(TTSProviderInterface $provider): void
    {
        $this->providers[$provider->getName()] = $provider;
    }

    /**
     * Get a specific provider.
     */
    public function getProvider(string $name): ?TTSProviderInterface
    {
        return $this->providers[$name] ?? null;
    }

    /**
     * Get all available voices across all providers.
     */
    public function getAllVoices(): array
    {
        $cacheKey = 'tts_all_voices';
        
        return Cache::remember($cacheKey, 3600, function () {
            $allVoices = [];
            foreach ($this->providers as $provider) {
                $allVoices = array_merge($allVoices, $provider->getAvailableVoices());
            }
            return $allVoices;
        });
    }

    /**
     * Get voices for a specific language.
     */
    public function getVoicesForLanguage(string $languageCode): array
    {
        $voices = [];
        foreach ($this->providers as $provider) {
            if ($provider->supportsLanguage($languageCode)) {
                $voices = array_merge($voices, $provider->getVoicesForLanguage($languageCode));
            }
        }
        return $voices;
    }

    /**
     * Get all supported languages.
     */
    public function getSupportedLanguages(): array
    {
        $languages = [];
        foreach ($this->providers as $provider) {
            $languages = array_merge($languages, $provider->getSupportedLanguages());
        }
        return array_unique($languages);
    }

    /**
     * Generate audio for a story.
     */
    public function generateStoryAudio(
        Story $story,
        string $voiceName,
        string $providerName = null,
        array $options = []
    ): StoryAudio {
        // Check if audio already exists
        $existing = StoryAudio::where('story_id', $story->id)
            ->where('voice_name', $voiceName)
            ->where('provider', $providerName ?? $this->defaultProvider->getName())
            ->where('language_code', $story->language_code)
            ->first();

        if ($existing) {
            return $existing;
        }

        // Get provider
        $provider = $providerName 
            ? $this->getProvider($providerName) 
            : $this->defaultProvider;

        if (!$provider) {
            throw new \Exception('TTS provider not found');
        }

        // Generate audio
        $result = $provider->generateAudio($story->text, $voiceName, $options);

        // Save to database
        return StoryAudio::create([
            'story_id' => $story->id,
            'provider' => $provider->getName(),
            'voice_name' => $voiceName,
            'language_code' => $story->language_code,
            'audio_path' => $result['path'],
            'length_seconds' => $result['duration'],
            'file_size' => $result['size'],
            'rate' => $options['rate'] ?? 1.0,
            'pitch' => $options['pitch'] ?? 1.0,
        ]);
    }

    /**
     * Get or generate audio for a story.
     */
    public function getOrGenerateAudio(
        Story $story,
        string $voiceName,
        string $providerName = null,
        array $options = []
    ): StoryAudio {
        // Check cache first
        $cacheKey = "story_audio_{$story->id}_{$voiceName}";
        
        $audioId = Cache::get($cacheKey);
        if ($audioId) {
            $audio = StoryAudio::find($audioId);
            if ($audio) {
                return $audio;
            }
        }

        // Generate new audio
        $audio = $this->generateStoryAudio($story, $voiceName, $providerName, $options);
        
        // Cache the ID
        Cache::put($cacheKey, $audio->id, 86400); // 24 hours
        
        return $audio;
    }
}

