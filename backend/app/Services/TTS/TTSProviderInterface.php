<?php

namespace App\Services\TTS;

interface TTSProviderInterface
{
    /**
     * Get provider name.
     */
    public function getName(): string;

    /**
     * Get available voices for this provider.
     */
    public function getAvailableVoices(): array;

    /**
     * Get voices for a specific language.
     */
    public function getVoicesForLanguage(string $languageCode): array;

    /**
     * Generate audio from text.
     *
     * @param string $text The text to convert
     * @param string $voiceName The voice to use
     * @param array $options Additional options (rate, pitch, etc.)
     * @return array ['path' => string, 'duration' => int, 'size' => int]
     */
    public function generateAudio(string $text, string $voiceName, array $options = []): array;

    /**
     * Check if provider supports a language.
     */
    public function supportsLanguage(string $languageCode): bool;

    /**
     * Get supported languages.
     */
    public function getSupportedLanguages(): array;
}

