import React, { useState, useEffect, useRef, useCallback } from 'react';
import { 
  Play, Pause, Square, SkipBack, SkipForward, 
  Volume2, VolumeX, Volume1, Settings, Download, AlertCircle
} from 'lucide-react';
import VoiceSelector from './VoiceSelector';
import Transcript from './Transcript';
import { PlayButton } from '../Button';

const StoryPlayer = ({ 
  story, 
  onComplete,
  isPremium = false,
  onRequestServerAudio,
}) => {
  // Player state
  const [status, setStatus] = useState('stopped'); // stopped, playing, paused
  const [currentSentenceIndex, setCurrentSentenceIndex] = useState(0);
  const [currentWordIndex, setCurrentWordIndex] = useState(-1);
  const [currentCharIndex, setCurrentCharIndex] = useState(0);
  
  // Voice state
  const [voices, setVoices] = useState([]);
  const [selectedVoice, setSelectedVoice] = useState(null);
  const [rate, setRate] = useState(0.9);
  const [pitch, setPitch] = useState(1.0);
  const [volume, setVolume] = useState(1.0);
  
  // UI state
  const [showSettings, setShowSettings] = useState(false);
  const [error, setError] = useState(null);
  const [voiceLoading, setVoiceLoading] = useState(true);
  
  // Refs
  const utteranceRef = useRef(null);
  const synth = useRef(null);
  
  // Parse story text into sentences
  const sentences = React.useMemo(() => {
    if (!story?.text) return [];
    // Split by sentence-ending punctuation, keeping the punctuation
    return story.text
      .split(/(?<=[.!?])\s+/)
      .filter(s => s.trim().length > 0);
  }, [story?.text]);

  // Initialize speech synthesis
  useEffect(() => {
    if (typeof window === 'undefined' || !window.speechSynthesis) {
      setError('Speech synthesis is not supported in this browser.');
      setVoiceLoading(false);
      return;
    }

    synth.current = window.speechSynthesis;

    const loadVoices = () => {
      const availableVoices = synth.current.getVoices();
      if (availableVoices.length > 0) {
        setVoices(availableVoices);
        
        // Try to find a good default voice
        const defaultVoice = findBestVoice(availableVoices, story?.language_code || 'en');
        setSelectedVoice(defaultVoice);
        setVoiceLoading(false);
      }
    };

    // Chrome loads voices async
    if (synth.current.onvoiceschanged !== undefined) {
      synth.current.onvoiceschanged = loadVoices;
    }
    
    // Also try immediately for Firefox/Safari
    loadVoices();
    
    // Retry a few times if voices aren't loaded
    const retryInterval = setInterval(() => {
      if (synth.current.getVoices().length > 0) {
        loadVoices();
        clearInterval(retryInterval);
      }
    }, 100);

    // Clear after 3 seconds
    setTimeout(() => clearInterval(retryInterval), 3000);

    return () => {
      clearInterval(retryInterval);
      if (synth.current) {
        synth.current.cancel();
      }
    };
  }, [story?.language_code]);

  // Find best voice for language
  const findBestVoice = (voiceList, langCode) => {
    // Language code mapping
    const langMap = {
      'en': ['en-US', 'en-GB', 'en'],
      'ta': ['ta-IN', 'ta'],
      'hi': ['hi-IN', 'hi'],
      'mr': ['mr-IN', 'mr'],
      'kn': ['kn-IN', 'kn'],
      'ml': ['ml-IN', 'ml'],
      'de': ['de-DE', 'de'],
      'fr': ['fr-FR', 'fr'],
      'pl': ['pl-PL', 'pl'],
      'ms': ['ms-MY', 'ms'],
      'zh': ['zh-CN', 'zh-TW', 'zh'],
      'ko': ['ko-KR', 'ko'],
      'ru': ['ru-RU', 'ru'],
      'fil': ['fil-PH', 'tl-PH', 'fil'],
    };

    const preferredLangs = langMap[langCode] || [langCode];
    
    // First try to find a natural/enhanced voice
    for (const lang of preferredLangs) {
      const naturalVoice = voiceList.find(v => 
        v.lang.startsWith(lang) && 
        (v.name.toLowerCase().includes('natural') || 
         v.name.toLowerCase().includes('enhanced') ||
         v.name.toLowerCase().includes('premium'))
      );
      if (naturalVoice) return naturalVoice;
    }

    // Then any matching voice
    for (const lang of preferredLangs) {
      const matchingVoice = voiceList.find(v => v.lang.startsWith(lang));
      if (matchingVoice) return matchingVoice;
    }

    // Fallback to first voice
    return voiceList[0];
  };

  // Speak a sentence
  const speakSentence = useCallback((sentenceIndex) => {
    if (!synth.current || sentenceIndex >= sentences.length) {
      setStatus('stopped');
      setCurrentSentenceIndex(0);
      setCurrentWordIndex(-1);
      setCurrentCharIndex(0);
      onComplete?.();
      return;
    }

    // Cancel any ongoing speech
    synth.current.cancel();

    const text = sentences[sentenceIndex];
    const utterance = new SpeechSynthesisUtterance(text);
    
    // Set voice parameters
    if (selectedVoice) {
      utterance.voice = selectedVoice;
    }
    utterance.rate = rate;
    utterance.pitch = pitch;
    utterance.volume = volume;

    // Event handlers
    utterance.onstart = () => {
      setStatus('playing');
      setCurrentSentenceIndex(sentenceIndex);
      setCurrentWordIndex(-1);
      setCurrentCharIndex(0);
    };

    utterance.onend = () => {
      // Move to next sentence
      speakSentence(sentenceIndex + 1);
    };

    utterance.onerror = (event) => {
      if (event.error !== 'interrupted' && event.error !== 'canceled') {
        console.error('Speech error:', event.error);
        setError(`Speech error: ${event.error}`);
        setStatus('stopped');
      }
    };

    // Word boundary for highlighting (not supported in all browsers)
    utterance.onboundary = (event) => {
      if (event.name === 'word') {
        setCurrentCharIndex(event.charIndex);
        // Estimate word index from char index
        const wordsBeforeChar = text.substring(0, event.charIndex).split(/\s+/).length - 1;
        setCurrentWordIndex(wordsBeforeChar);
      }
    };

    utteranceRef.current = utterance;
    synth.current.speak(utterance);
  }, [sentences, selectedVoice, rate, pitch, volume, onComplete]);

  // Playback controls
  const play = useCallback(() => {
    if (status === 'paused' && synth.current) {
      synth.current.resume();
      setStatus('playing');
    } else {
      speakSentence(currentSentenceIndex);
    }
  }, [status, currentSentenceIndex, speakSentence]);

  const pause = useCallback(() => {
    if (synth.current) {
      synth.current.pause();
      setStatus('paused');
    }
  }, []);

  const stop = useCallback(() => {
    if (synth.current) {
      synth.current.cancel();
      setStatus('stopped');
      setCurrentSentenceIndex(0);
      setCurrentWordIndex(-1);
      setCurrentCharIndex(0);
    }
  }, []);

  const skipForward = useCallback(() => {
    const nextIndex = Math.min(currentSentenceIndex + 1, sentences.length - 1);
    if (status === 'playing') {
      synth.current?.cancel();
      speakSentence(nextIndex);
    } else {
      setCurrentSentenceIndex(nextIndex);
    }
  }, [currentSentenceIndex, sentences.length, status, speakSentence]);

  const skipBackward = useCallback(() => {
    const prevIndex = Math.max(currentSentenceIndex - 1, 0);
    if (status === 'playing') {
      synth.current?.cancel();
      speakSentence(prevIndex);
    } else {
      setCurrentSentenceIndex(prevIndex);
    }
  }, [currentSentenceIndex, status, speakSentence]);

  const seekTo = useCallback((index) => {
    if (status === 'playing') {
      synth.current?.cancel();
      speakSentence(index);
    } else {
      setCurrentSentenceIndex(index);
    }
  }, [status, speakSentence]);

  // Handle voice change
  const handleVoiceChange = useCallback((voice) => {
    setSelectedVoice(voice);
    // If currently playing, restart with new voice
    if (status === 'playing') {
      synth.current?.cancel();
      setTimeout(() => speakSentence(currentSentenceIndex), 100);
    }
  }, [status, currentSentenceIndex, speakSentence]);

  // Progress percentage
  const progress = sentences.length > 0 
    ? (currentSentenceIndex / sentences.length) * 100 
    : 0;

  // Volume icon
  const VolumeIcon = volume === 0 ? VolumeX : volume < 0.5 ? Volume1 : Volume2;

  if (!story) {
    return (
      <div className="panel-controls flex items-center justify-center p-10">
        <p className="text-lavender-600">No story loaded</p>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Error Banner */}
      {error && (
        <div className="bg-coral-100 border-2 border-coral-300 rounded-2xl p-4 flex items-start gap-3">
          <AlertCircle className="w-6 h-6 text-coral-600 flex-shrink-0 mt-0.5" />
          <div>
            <p className="font-semibold text-coral-800">{error}</p>
            {isPremium && (
              <button 
                onClick={() => onRequestServerAudio?.(story.id)}
                className="mt-2 text-sm text-coral-700 underline hover:text-coral-900"
              >
                Request server-generated audio instead
              </button>
            )}
          </div>
        </div>
      )}

      {/* Main Player Panel */}
      <div className="panel-controls">
        {/* Status & Progress */}
        <div className="flex items-center justify-between mb-4">
          <span className={`px-3 py-1 rounded-full text-sm font-semibold
            ${status === 'playing' ? 'bg-mint-100 text-mint-700' : 
              status === 'paused' ? 'bg-sunshine-100 text-sunshine-700' : 
              'bg-gray-100 text-gray-600'}`}
          >
            {status === 'playing' ? '▶ Playing' : 
             status === 'paused' ? '⏸ Paused' : '⏹ Stopped'}
          </span>
          <span className="text-sm text-gray-500">
            Sentence {currentSentenceIndex + 1} of {sentences.length}
          </span>
        </div>

        {/* Progress Bar */}
        <div className="relative mb-6">
          <input
            type="range"
            min="0"
            max={sentences.length - 1}
            value={currentSentenceIndex}
            onChange={(e) => seekTo(parseInt(e.target.value))}
            className="slider-magic w-full"
            aria-label="Seek through story"
          />
          <div 
            className="absolute top-0 left-0 h-3 bg-gradient-to-r from-lavender-500 to-bubblegum-500 rounded-full pointer-events-none"
            style={{ width: `${progress}%` }}
          />
        </div>

        {/* Main Controls */}
        <div className="flex items-center justify-center gap-4 md:gap-6 mb-6">
          {/* Skip Back */}
          <button
            onClick={skipBackward}
            disabled={currentSentenceIndex === 0}
            className="p-3 md:p-4 rounded-full bg-lavender-100 text-lavender-700 hover:bg-lavender-200 
                       disabled:opacity-50 disabled:cursor-not-allowed transition-all touch-target"
            aria-label="Previous sentence"
          >
            <SkipBack className="w-6 h-6 md:w-7 md:h-7" />
          </button>

          {/* Play/Pause */}
          <PlayButton 
            playing={status === 'playing'}
            onClick={() => status === 'playing' ? pause() : play()}
            size="lg"
          />

          {/* Skip Forward */}
          <button
            onClick={skipForward}
            disabled={currentSentenceIndex >= sentences.length - 1}
            className="p-3 md:p-4 rounded-full bg-lavender-100 text-lavender-700 hover:bg-lavender-200 
                       disabled:opacity-50 disabled:cursor-not-allowed transition-all touch-target"
            aria-label="Next sentence"
          >
            <SkipForward className="w-6 h-6 md:w-7 md:h-7" />
          </button>

          {/* Stop */}
          <button
            onClick={stop}
            className="p-3 md:p-4 rounded-full bg-coral-100 text-coral-700 hover:bg-coral-200 
                       transition-all touch-target"
            aria-label="Stop"
          >
            <Square className="w-5 h-5 md:w-6 md:h-6" />
          </button>
        </div>

        {/* Secondary Controls Row */}
        <div className="flex items-center justify-between gap-4 flex-wrap">
          {/* Voice Selector */}
          <div className="flex-1 min-w-[200px]">
            <VoiceSelector
              voices={voices}
              selectedVoice={selectedVoice}
              onChange={handleVoiceChange}
              loading={voiceLoading}
            />
          </div>

          {/* Volume */}
          <div className="flex items-center gap-2">
            <button 
              onClick={() => setVolume(v => v === 0 ? 1 : 0)}
              className="p-2 rounded-lg hover:bg-gray-100 touch-target"
              aria-label={volume === 0 ? 'Unmute' : 'Mute'}
            >
              <VolumeIcon className="w-5 h-5 text-gray-600" />
            </button>
            <input
              type="range"
              min="0"
              max="1"
              step="0.1"
              value={volume}
              onChange={(e) => setVolume(parseFloat(e.target.value))}
              className="w-20 md:w-24 slider-magic"
              aria-label="Volume"
            />
          </div>

          {/* Settings Toggle */}
          <button
            onClick={() => setShowSettings(!showSettings)}
            className={`p-2 rounded-lg transition-colors touch-target
              ${showSettings ? 'bg-lavender-100 text-lavender-700' : 'hover:bg-gray-100 text-gray-600'}`}
            aria-label="Voice settings"
            aria-expanded={showSettings}
          >
            <Settings className="w-5 h-5" />
          </button>

          {/* Download (Premium only) */}
          {isPremium && story.audio_path && (
            <a
              href={story.audio_path}
              download
              className="p-2 rounded-lg hover:bg-gray-100 text-gray-600 touch-target"
              aria-label="Download audio"
            >
              <Download className="w-5 h-5" />
            </a>
          )}
        </div>

        {/* Advanced Settings Panel */}
        {showSettings && (
          <div className="mt-6 pt-6 border-t-2 border-lavender-100 space-y-4 animate-slide-down">
            {/* Rate Slider */}
            <div>
              <div className="flex items-center justify-between mb-2">
                <label className="text-sm font-semibold text-gray-700">
                  Speed
                </label>
                <span className="text-sm text-gray-500">{rate.toFixed(1)}x</span>
              </div>
              <input
                type="range"
                min="0.5"
                max="1.5"
                step="0.1"
                value={rate}
                onChange={(e) => setRate(parseFloat(e.target.value))}
                className="slider-magic w-full"
                aria-label="Speech rate"
              />
              <div className="flex justify-between text-xs text-gray-400 mt-1">
                <span>Slower</span>
                <span>Faster</span>
              </div>
            </div>

            {/* Pitch Slider */}
            <div>
              <div className="flex items-center justify-between mb-2">
                <label className="text-sm font-semibold text-gray-700">
                  Pitch
                </label>
                <span className="text-sm text-gray-500">{pitch.toFixed(1)}</span>
              </div>
              <input
                type="range"
                min="0.6"
                max="1.4"
                step="0.1"
                value={pitch}
                onChange={(e) => setPitch(parseFloat(e.target.value))}
                className="slider-magic w-full"
                aria-label="Speech pitch"
              />
              <div className="flex justify-between text-xs text-gray-400 mt-1">
                <span>Lower</span>
                <span>Higher</span>
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Transcript */}
      <Transcript
        sentences={sentences}
        currentSentenceIndex={currentSentenceIndex}
        currentWordIndex={currentWordIndex}
        currentCharIndex={currentCharIndex}
        onSentenceClick={seekTo}
      />
    </div>
  );
};

export default StoryPlayer;

