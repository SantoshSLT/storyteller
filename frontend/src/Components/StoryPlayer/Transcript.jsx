import React, { useEffect, useRef, useMemo } from 'react';

const Transcript = ({
  sentences,
  currentSentenceIndex,
  currentWordIndex,
  currentCharIndex,
  onSentenceClick,
}) => {
  const containerRef = useRef(null);
  const activeSentenceRef = useRef(null);

  // Auto-scroll to active sentence
  useEffect(() => {
    if (activeSentenceRef.current && containerRef.current) {
      const container = containerRef.current;
      const element = activeSentenceRef.current;
      
      const containerRect = container.getBoundingClientRect();
      const elementRect = element.getBoundingClientRect();
      
      // Check if element is outside visible area
      const isAbove = elementRect.top < containerRect.top;
      const isBelow = elementRect.bottom > containerRect.bottom;
      
      if (isAbove || isBelow) {
        element.scrollIntoView({
          behavior: 'smooth',
          block: 'center',
        });
      }
    }
  }, [currentSentenceIndex]);

  // Split sentences into words for word-level highlighting
  const sentencesWithWords = useMemo(() => {
    return sentences.map(sentence => {
      // Split into words while keeping track of positions
      const words = [];
      let currentPos = 0;
      
      sentence.split(/(\s+)/).forEach(part => {
        if (part.trim()) {
          words.push({
            text: part,
            startIndex: currentPos,
            endIndex: currentPos + part.length,
          });
        }
        currentPos += part.length;
      });
      
      return { text: sentence, words };
    });
  }, [sentences]);

  // Find which word is currently active based on charIndex
  const getActiveWordIndex = (sentenceIdx, charIdx) => {
    if (sentenceIdx !== currentSentenceIndex) return -1;
    
    const sentence = sentencesWithWords[sentenceIdx];
    if (!sentence) return -1;
    
    for (let i = 0; i < sentence.words.length; i++) {
      const word = sentence.words[i];
      if (charIdx >= word.startIndex && charIdx < word.endIndex) {
        return i;
      }
    }
    
    // If charIndex is past all words, highlight last word
    if (charIdx >= sentence.text.length - 1) {
      return sentence.words.length - 1;
    }
    
    return -1;
  };

  if (!sentences || sentences.length === 0) {
    return (
      <div className="panel-controls p-6 text-center">
        <p className="text-gray-500">No story text available</p>
      </div>
    );
  }

  return (
    <div 
      ref={containerRef}
      className="panel-controls max-h-[400px] overflow-y-auto"
      role="region"
      aria-label="Story transcript"
    >
      <h3 className="text-lg font-display font-bold text-lavender-700 mb-4 sticky top-0 bg-white/90 backdrop-blur-sm py-2 -mt-2">
        📖 Story
      </h3>
      
      <div className="space-y-1">
        {sentencesWithWords.map((sentence, sentenceIdx) => {
          const isActive = sentenceIdx === currentSentenceIndex;
          const isPast = sentenceIdx < currentSentenceIndex;
          const activeWordIdx = getActiveWordIndex(sentenceIdx, currentCharIndex);
          
          return (
            <button
              key={sentenceIdx}
              ref={isActive ? activeSentenceRef : null}
              onClick={() => onSentenceClick?.(sentenceIdx)}
              className={`transcript-sentence w-full text-left text-lg leading-relaxed
                ${isActive ? 'active' : ''}
                ${isPast ? 'text-gray-400' : 'text-gray-700'}
                hover:bg-lavender-50 cursor-pointer focus:outline-none focus:ring-2 focus:ring-lavender-300`}
              aria-current={isActive ? 'true' : 'false'}
            >
              {/* Sentence number indicator */}
              <span className={`inline-block w-6 text-xs mr-2 
                ${isActive ? 'text-lavender-500 font-bold' : 'text-gray-300'}`}
              >
                {sentenceIdx + 1}.
              </span>
              
              {/* Words with highlighting */}
              {sentence.words.map((word, wordIdx) => {
                const isActiveWord = isActive && wordIdx === activeWordIdx;
                const isPastWord = isActive && wordIdx < activeWordIdx;
                
                return (
                  <span
                    key={`${sentenceIdx}-${wordIdx}`}
                    className={`transcript-word
                      ${isActiveWord ? 'active' : ''}
                      ${isPastWord ? 'text-lavender-400' : ''}
                    `}
                  >
                    {word.text}{' '}
                  </span>
                );
              })}
            </button>
          );
        })}
      </div>
      
      {/* End of story indicator */}
      <div className="mt-6 pt-4 border-t border-lavender-100 text-center">
        <span className="text-2xl">✨</span>
        <p className="text-sm text-lavender-500 font-medium mt-1">
          The End
        </p>
      </div>
    </div>
  );
};

export default Transcript;

