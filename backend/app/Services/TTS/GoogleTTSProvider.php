<?php

namespace App\Services\TTS;

use Illuminate\Support\Facades\Http;
use Illuminate\Support\Facades\Storage;
use Illuminate\Support\Str;

class GoogleTTSProvider implements TTSProviderInterface
{
    protected string $apiKey;
    protected string $baseUrl = 'https://texttospeech.googleapis.com/v1';

    // Supported languages with voice options
    protected array $voices = [
        'en' => [
            ['name' => 'en-US-Standard-A', 'gender' => 'male', 'label' => 'English (US) - Male'],
            ['name' => 'en-US-Standard-C', 'gender' => 'female', 'label' => 'English (US) - Female'],
            ['name' => 'en-US-Standard-D', 'gender' => 'male', 'label' => 'English (US) - Male 2'],
            ['name' => 'en-US-Standard-E', 'gender' => 'female', 'label' => 'English (US) - Female 2'],
            ['name' => 'en-GB-Standard-A', 'gender' => 'female', 'label' => 'English (UK) - Female'],
            ['name' => 'en-GB-Standard-B', 'gender' => 'male', 'label' => 'English (UK) - Male'],
        ],
        'ta' => [
            ['name' => 'ta-IN-Standard-A', 'gender' => 'female', 'label' => 'Tamil - Female'],
            ['name' => 'ta-IN-Standard-B', 'gender' => 'male', 'label' => 'Tamil - Male'],
        ],
        'hi' => [
            ['name' => 'hi-IN-Standard-A', 'gender' => 'female', 'label' => 'Hindi - Female'],
            ['name' => 'hi-IN-Standard-B', 'gender' => 'male', 'label' => 'Hindi - Male'],
            ['name' => 'hi-IN-Standard-C', 'gender' => 'male', 'label' => 'Hindi - Male 2'],
            ['name' => 'hi-IN-Standard-D', 'gender' => 'female', 'label' => 'Hindi - Female 2'],
        ],
        'de' => [
            ['name' => 'de-DE-Standard-A', 'gender' => 'female', 'label' => 'German - Female'],
            ['name' => 'de-DE-Standard-B', 'gender' => 'male', 'label' => 'German - Male'],
        ],
        'fr' => [
            ['name' => 'fr-FR-Standard-A', 'gender' => 'female', 'label' => 'French - Female'],
            ['name' => 'fr-FR-Standard-B', 'gender' => 'male', 'label' => 'French - Male'],
        ],
        'zh' => [
            ['name' => 'cmn-CN-Standard-A', 'gender' => 'female', 'label' => 'Chinese - Female'],
            ['name' => 'cmn-CN-Standard-B', 'gender' => 'male', 'label' => 'Chinese - Male'],
        ],
        'ko' => [
            ['name' => 'ko-KR-Standard-A', 'gender' => 'female', 'label' => 'Korean - Female'],
            ['name' => 'ko-KR-Standard-B', 'gender' => 'female', 'label' => 'Korean - Female 2'],
        ],
        'ru' => [
            ['name' => 'ru-RU-Standard-A', 'gender' => 'female', 'label' => 'Russian - Female'],
            ['name' => 'ru-RU-Standard-B', 'gender' => 'male', 'label' => 'Russian - Male'],
        ],
        'fil' => [
            ['name' => 'fil-PH-Standard-A', 'gender' => 'female', 'label' => 'Filipino - Female'],
            ['name' => 'fil-PH-Standard-B', 'gender' => 'female', 'label' => 'Filipino - Female 2'],
        ],
    ];

    public function __construct()
    {
        $this->apiKey = config('services.google_tts.api_key', '');
    }

    public function getName(): string
    {
        return 'google';
    }

    public function getAvailableVoices(): array
    {
        $allVoices = [];
        foreach ($this->voices as $lang => $voices) {
            foreach ($voices as $voice) {
                $allVoices[] = array_merge($voice, ['language' => $lang, 'provider' => 'google']);
            }
        }
        return $allVoices;
    }

    public function getVoicesForLanguage(string $languageCode): array
    {
        $langPrefix = substr($languageCode, 0, 2);
        $voices = $this->voices[$langPrefix] ?? [];
        
        return array_map(function ($voice) use ($langPrefix) {
            return array_merge($voice, ['language' => $langPrefix, 'provider' => 'google']);
        }, $voices);
    }

    public function generateAudio(string $text, string $voiceName, array $options = []): array
    {
        if (empty($this->apiKey)) {
            throw new \Exception('Google TTS API key not configured');
        }

        // Determine language from voice name
        $languageCode = $this->getLanguageFromVoice($voiceName);
        
        $response = Http::withHeaders([
            'Content-Type' => 'application/json',
        ])->post("{$this->baseUrl}/text:synthesize?key={$this->apiKey}", [
            'input' => ['text' => $text],
            'voice' => [
                'languageCode' => $languageCode,
                'name' => $voiceName,
            ],
            'audioConfig' => [
                'audioEncoding' => 'MP3',
                'speakingRate' => $options['rate'] ?? 1.0,
                'pitch' => $options['pitch'] ?? 0.0,
            ],
        ]);

        if (!$response->successful()) {
            throw new \Exception('Failed to generate audio: ' . $response->body());
        }

        $audioContent = base64_decode($response->json('audioContent'));
        
        // Save to storage
        $filename = Str::uuid() . '.mp3';
        $path = "audio/stories/{$filename}";
        
        Storage::disk('public')->put($path, $audioContent);

        // Estimate duration (rough: ~150 words per minute)
        $wordCount = str_word_count($text);
        $duration = (int) ceil(($wordCount / 150) * 60);

        return [
            'path' => $path,
            'duration' => $duration,
            'size' => strlen($audioContent),
        ];
    }

    public function supportsLanguage(string $languageCode): bool
    {
        $langPrefix = substr($languageCode, 0, 2);
        return isset($this->voices[$langPrefix]);
    }

    public function getSupportedLanguages(): array
    {
        return array_keys($this->voices);
    }

    protected function getLanguageFromVoice(string $voiceName): string
    {
        // Extract language code from voice name (e.g., "en-US-Standard-A" -> "en-US")
        $parts = explode('-', $voiceName);
        if (count($parts) >= 2) {
            return $parts[0] . '-' . $parts[1];
        }
        return 'en-US';
    }
}

