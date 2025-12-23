import React, { useMemo, useState } from 'react';
import { ChevronDown, Mic, Globe, Search } from 'lucide-react';

const VoiceSelector = ({ 
  voices, 
  selectedVoice, 
  onChange, 
  loading = false,
}) => {
  const [isOpen, setIsOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');

  // Group voices by language
  const groupedVoices = useMemo(() => {
    const groups = {};
    
    // Language display names
    const languageNames = {
      'en': 'English',
      'ta': 'Tamil (தமிழ்)',
      'hi': 'Hindi (हिन्दी)',
      'mr': 'Marathi (मराठी)',
      'kn': 'Kannada (ಕನ್ನಡ)',
      'ml': 'Malayalam (മലയാളം)',
      'de': 'German (Deutsch)',
      'fr': 'French (Français)',
      'pl': 'Polish (Polski)',
      'ms': 'Malay (Bahasa Melayu)',
      'zh': 'Chinese (中文)',
      'ko': 'Korean (한국어)',
      'ru': 'Russian (Русский)',
      'fil': 'Filipino (Tagalog)',
      'tl': 'Filipino (Tagalog)',
    };

    voices.forEach(voice => {
      const langCode = voice.lang.split('-')[0];
      const langName = languageNames[langCode] || voice.lang;
      
      if (!groups[langName]) {
        groups[langName] = [];
      }
      groups[langName].push(voice);
    });

    // Sort groups alphabetically, but put English first
    const sortedGroups = Object.entries(groups).sort(([a], [b]) => {
      if (a.startsWith('English')) return -1;
      if (b.startsWith('English')) return 1;
      return a.localeCompare(b);
    });

    return sortedGroups;
  }, [voices]);

  // Filter voices by search
  const filteredGroups = useMemo(() => {
    if (!searchQuery.trim()) return groupedVoices;
    
    const query = searchQuery.toLowerCase();
    return groupedVoices
      .map(([lang, voiceList]) => [
        lang,
        voiceList.filter(v => 
          v.name.toLowerCase().includes(query) || 
          v.lang.toLowerCase().includes(query) ||
          lang.toLowerCase().includes(query)
        )
      ])
      .filter(([_, voiceList]) => voiceList.length > 0);
  }, [groupedVoices, searchQuery]);

  // Count total voices
  const totalVoices = voices.length;

  if (loading) {
    return (
      <div className="flex items-center gap-2 px-4 py-3 bg-gray-100 rounded-xl">
        <div className="w-5 h-5 border-2 border-lavender-300 border-t-lavender-600 rounded-full animate-spin" />
        <span className="text-gray-600 text-sm">Loading voices...</span>
      </div>
    );
  }

  if (voices.length === 0) {
    return (
      <div className="flex items-center gap-2 px-4 py-3 bg-coral-50 rounded-xl border border-coral-200">
        <Mic className="w-5 h-5 text-coral-500" />
        <span className="text-coral-700 text-sm">No voices available</span>
      </div>
    );
  }

  return (
    <div className="relative">
      {/* Selected Voice Button */}
      <button
        onClick={() => setIsOpen(!isOpen)}
        className="w-full flex items-center gap-3 px-4 py-3 bg-white border-2 border-lavender-200 
                   rounded-xl hover:border-lavender-400 transition-colors text-left"
        aria-haspopup="listbox"
        aria-expanded={isOpen}
      >
        <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-lavender-400 to-bubblegum-400 
                        flex items-center justify-center flex-shrink-0">
          <Mic className="w-4 h-4 text-white" />
        </div>
        <div className="flex-1 min-w-0">
          <p className="font-semibold text-gray-800 truncate">
            {selectedVoice?.name || 'Select Voice'}
          </p>
          <p className="text-xs text-gray-500 truncate">
            {selectedVoice?.lang || 'Choose a voice'}
          </p>
        </div>
        <ChevronDown className={`w-5 h-5 text-gray-400 transition-transform ${isOpen ? 'rotate-180' : ''}`} />
      </button>

      {/* Dropdown */}
      {isOpen && (
        <>
          {/* Backdrop */}
          <div 
            className="fixed inset-0 z-40"
            onClick={() => setIsOpen(false)}
          />

          {/* Dropdown Panel */}
          <div className="absolute z-50 left-0 right-0 mt-2 bg-white rounded-2xl shadow-float 
                          border border-lavender-100 overflow-hidden animate-slide-down
                          max-h-[60vh] flex flex-col">
            {/* Search */}
            <div className="p-3 border-b border-lavender-100 sticky top-0 bg-white">
              <div className="relative">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                <input
                  type="text"
                  placeholder="Search voices..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="w-full pl-9 pr-4 py-2 bg-gray-50 border border-gray-200 rounded-lg 
                             text-sm focus:outline-none focus:border-lavender-400"
                />
              </div>
              <p className="text-xs text-gray-500 mt-2">
                {totalVoices} voices available
              </p>
            </div>

            {/* Voice List */}
            <div className="overflow-y-auto flex-1">
              {filteredGroups.map(([language, voiceList]) => (
                <div key={language}>
                  {/* Language Header */}
                  <div className="sticky top-0 px-4 py-2 bg-lavender-50 border-b border-lavender-100">
                    <div className="flex items-center gap-2">
                      <Globe className="w-4 h-4 text-lavender-500" />
                      <span className="font-semibold text-lavender-700 text-sm">
                        {language}
                      </span>
                      <span className="text-xs text-lavender-500">
                        ({voiceList.length})
                      </span>
                    </div>
                  </div>

                  {/* Voices in this language */}
                  {voiceList.map((voice, idx) => {
                    const isSelected = selectedVoice?.name === voice.name;
                    const isNatural = voice.name.toLowerCase().includes('natural') || 
                                      voice.name.toLowerCase().includes('enhanced') ||
                                      voice.name.toLowerCase().includes('premium');
                    
                    return (
                      <button
                        key={`${voice.name}-${idx}`}
                        onClick={() => {
                          onChange(voice);
                          setIsOpen(false);
                          setSearchQuery('');
                        }}
                        className={`w-full flex items-center gap-3 px-4 py-3 text-left transition-colors
                          ${isSelected 
                            ? 'bg-lavender-100 border-l-4 border-lavender-500' 
                            : 'hover:bg-gray-50 border-l-4 border-transparent'
                          }`}
                        role="option"
                        aria-selected={isSelected}
                      >
                        <div className={`w-8 h-8 rounded-lg flex items-center justify-center flex-shrink-0
                          ${isSelected 
                            ? 'bg-lavender-500' 
                            : 'bg-gray-100'
                          }`}
                        >
                          <Mic className={`w-4 h-4 ${isSelected ? 'text-white' : 'text-gray-500'}`} />
                        </div>
                        <div className="flex-1 min-w-0">
                          <div className="flex items-center gap-2">
                            <span className={`font-medium truncate ${isSelected ? 'text-lavender-700' : 'text-gray-800'}`}>
                              {voice.name}
                            </span>
                            {isNatural && (
                              <span className="px-1.5 py-0.5 text-[10px] font-bold bg-mint-100 text-mint-700 rounded">
                                NATURAL
                              </span>
                            )}
                            {voice.localService && (
                              <span className="px-1.5 py-0.5 text-[10px] font-bold bg-sunshine-100 text-sunshine-700 rounded">
                                LOCAL
                              </span>
                            )}
                          </div>
                          <span className="text-xs text-gray-500">
                            {voice.lang}
                          </span>
                        </div>
                        {isSelected && (
                          <div className="w-2 h-2 rounded-full bg-lavender-500" />
                        )}
                      </button>
                    );
                  })}
                </div>
              ))}

              {filteredGroups.length === 0 && (
                <div className="px-4 py-8 text-center text-gray-500">
                  <Mic className="w-8 h-8 mx-auto mb-2 text-gray-300" />
                  <p>No voices found for "{searchQuery}"</p>
                </div>
              )}
            </div>
          </div>
        </>
      )}
    </div>
  );
};

export default VoiceSelector;

