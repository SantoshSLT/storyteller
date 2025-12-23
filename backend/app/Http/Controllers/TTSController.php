<?php

namespace App\Http\Controllers;

use App\Models\Story;
use App\Services\TTS\TTSService;
use Illuminate\Http\Request;

class TTSController extends Controller
{
    protected TTSService $ttsService;

    public function __construct(TTSService $ttsService)
    {
        $this->ttsService = $ttsService;
    }

    /**
     * Get all available voices.
     */
    public function voices(Request $request)
    {
        $language = $request->get('language');
        
        if ($language) {
            $voices = $this->ttsService->getVoicesForLanguage($language);
        } else {
            $voices = $this->ttsService->getAllVoices();
        }

        return response()->json([
            'voices' => $voices,
            'languages' => $this->ttsService->getSupportedLanguages(),
        ]);
    }

    /**
     * Generate audio for a story.
     */
    public function generate(Request $request, Story $story)
    {
        // Check if user has premium for server TTS
        if (!$request->user()?->hasPremium()) {
            return response()->json([
                'message' => 'Premium subscription required for server-generated audio',
            ], 403);
        }

        $validated = $request->validate([
            'voice_name' => ['required', 'string'],
            'provider' => ['nullable', 'string'],
            'rate' => ['nullable', 'numeric', 'min:0.5', 'max:2.0'],
            'pitch' => ['nullable', 'numeric', 'min:0.5', 'max:2.0'],
        ]);

        try {
            $audio = $this->ttsService->getOrGenerateAudio(
                $story,
                $validated['voice_name'],
                $validated['provider'] ?? null,
                [
                    'rate' => $validated['rate'] ?? 1.0,
                    'pitch' => $validated['pitch'] ?? 1.0,
                ]
            );

            return response()->json([
                'audio' => [
                    'id' => $audio->id,
                    'url' => $audio->url,
                    'duration' => $audio->length_seconds,
                    'formatted_duration' => $audio->formatted_duration,
                    'voice_name' => $audio->voice_name,
                    'provider' => $audio->provider,
                ],
            ]);
        } catch (\Exception $e) {
            return response()->json([
                'message' => 'Failed to generate audio: ' . $e->getMessage(),
            ], 500);
        }
    }

    /**
     * Get existing audio files for a story.
     */
    public function storyAudio(Story $story)
    {
        $audioFiles = $story->audioFiles()
            ->select(['id', 'provider', 'voice_name', 'language_code', 
                     'audio_path', 'length_seconds', 'rate', 'pitch'])
            ->get()
            ->map(function ($audio) {
                return [
                    'id' => $audio->id,
                    'url' => $audio->url,
                    'duration' => $audio->length_seconds,
                    'formatted_duration' => $audio->formatted_duration,
                    'voice_name' => $audio->voice_name,
                    'provider' => $audio->provider,
                    'language' => $audio->language_code,
                    'rate' => $audio->rate,
                    'pitch' => $audio->pitch,
                ];
            });

        return response()->json([
            'audio_files' => $audioFiles,
        ]);
    }
}

