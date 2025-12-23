import React, { useState, useEffect, useCallback } from 'react';
import { Head, Link, usePage } from '@inertiajs/react';
import { ArrowLeft, RotateCcw, Lightbulb, Trophy, Clock, Play, Pause } from 'lucide-react';
import AppLayout from '../../Layouts/AppLayout';
import Button from '../../Components/Button';
import { gameComplete, celebration } from '../../utils/confetti';

// Generate a valid Sudoku puzzle
const generateSudoku = (difficulty = 'easy') => {
  // Start with a solved puzzle
  const solved = [
    [5, 3, 4, 6, 7, 8, 9, 1, 2],
    [6, 7, 2, 1, 9, 5, 3, 4, 8],
    [1, 9, 8, 3, 4, 2, 5, 6, 7],
    [8, 5, 9, 7, 6, 1, 4, 2, 3],
    [4, 2, 6, 8, 5, 3, 7, 9, 1],
    [7, 1, 3, 9, 2, 4, 8, 5, 6],
    [9, 6, 1, 5, 3, 7, 2, 8, 4],
    [2, 8, 7, 4, 1, 9, 6, 3, 5],
    [3, 4, 5, 2, 8, 6, 1, 7, 9],
  ];

  // Shuffle the puzzle while maintaining validity
  const shuffled = solved.map(row => [...row]);
  
  // Number of cells to remove based on difficulty
  const cellsToRemove = {
    easy: 30,
    medium: 40,
    hard: 50,
  };

  const puzzle = shuffled.map(row => [...row]);
  let removed = 0;
  const target = cellsToRemove[difficulty] || 30;

  while (removed < target) {
    const row = Math.floor(Math.random() * 9);
    const col = Math.floor(Math.random() * 9);
    if (puzzle[row][col] !== 0) {
      puzzle[row][col] = 0;
      removed++;
    }
  }

  return { puzzle, solution: shuffled };
};

const SudokuCell = ({ 
  value, 
  isOriginal, 
  isSelected, 
  isError, 
  isHighlighted,
  isSameValue,
  onClick 
}) => (
  <button
    onClick={onClick}
    className={`w-10 h-10 md:w-12 md:h-12 flex items-center justify-center text-xl md:text-2xl font-bold
                border border-lavender-200 transition-all duration-200
                ${isOriginal ? 'text-gray-800 bg-lavender-50' : 'text-lavender-600'}
                ${isSelected ? 'bg-lavender-300 ring-2 ring-lavender-500 z-10' : ''}
                ${isError ? 'bg-coral-100 text-coral-600' : ''}
                ${isHighlighted && !isSelected ? 'bg-lavender-100' : ''}
                ${isSameValue && !isSelected ? 'bg-mint-100' : ''}
                ${!isOriginal && !isSelected && !isError && !isHighlighted && !isSameValue ? 'hover:bg-lavender-50' : ''}
                focus:outline-none touch-target`}
  >
    {value || ''}
  </button>
);

const NumberButton = ({ number, onClick, count, isDisabled }) => (
  <button
    onClick={() => onClick(number)}
    disabled={isDisabled}
    className={`w-12 h-12 md:w-14 md:h-14 flex flex-col items-center justify-center rounded-xl
                font-bold text-xl transition-all touch-target
                ${isDisabled 
                  ? 'bg-gray-100 text-gray-400 cursor-not-allowed' 
                  : 'bg-lavender-100 text-lavender-700 hover:bg-lavender-200 active:scale-95'
                }`}
  >
    <span>{number}</span>
    <span className="text-[10px] font-normal">{9 - count}</span>
  </button>
);

export default function Sudoku() {
  const { auth } = usePage().props;
  
  const [difficulty, setDifficulty] = useState(null);
  const [puzzle, setPuzzle] = useState(null);
  const [solution, setSolution] = useState(null);
  const [userInput, setUserInput] = useState(Array(9).fill().map(() => Array(9).fill(0)));
  const [selectedCell, setSelectedCell] = useState(null);
  const [timer, setTimer] = useState(0);
  const [isPlaying, setIsPlaying] = useState(false);
  const [hintsUsed, setHintsUsed] = useState(0);
  const [errors, setErrors] = useState([]);
  const [isComplete, setIsComplete] = useState(false);

  // Timer
  useEffect(() => {
    let interval;
    if (isPlaying && !isComplete) {
      interval = setInterval(() => {
        setTimer(t => t + 1);
      }, 1000);
    }
    return () => clearInterval(interval);
  }, [isPlaying, isComplete]);

  // Start game
  const startGame = (diff) => {
    setDifficulty(diff);
    const { puzzle: newPuzzle, solution: newSolution } = generateSudoku(diff);
    setPuzzle(newPuzzle);
    setSolution(newSolution);
    setUserInput(newPuzzle.map(row => [...row]));
    setSelectedCell(null);
    setTimer(0);
    setIsPlaying(true);
    setHintsUsed(0);
    setErrors([]);
    setIsComplete(false);
  };

  // Check if cell is valid
  const checkCell = useCallback((row, col, value) => {
    if (!solution || value === 0) return true;
    return solution[row][col] === value;
  }, [solution]);

  // Handle number input
  const handleNumberInput = useCallback((num) => {
    if (!selectedCell || isComplete) return;
    
    const [row, col] = selectedCell;
    if (puzzle[row][col] !== 0) return; // Can't change original cells
    
    const newInput = userInput.map(r => [...r]);
    newInput[row][col] = num;
    setUserInput(newInput);

    // Check for errors
    if (!checkCell(row, col, num)) {
      setErrors(prev => [...prev.filter(e => e[0] !== row || e[1] !== col), [row, col]]);
    } else {
      setErrors(prev => prev.filter(e => e[0] !== row || e[1] !== col));
    }

    // Check for completion
    const isCompleted = newInput.every((row, rIdx) => 
      row.every((cell, cIdx) => cell !== 0 && checkCell(rIdx, cIdx, cell))
    );
    
    if (isCompleted) {
      setIsComplete(true);
      setIsPlaying(false);
      // Trigger confetti celebration
      gameComplete();
    }
  }, [selectedCell, puzzle, userInput, solution, isComplete, checkCell]);

  // Clear cell
  const clearCell = useCallback(() => {
    if (!selectedCell || isComplete) return;
    
    const [row, col] = selectedCell;
    if (puzzle[row][col] !== 0) return;
    
    const newInput = userInput.map(r => [...r]);
    newInput[row][col] = 0;
    setUserInput(newInput);
    setErrors(prev => prev.filter(e => e[0] !== row || e[1] !== col));
  }, [selectedCell, puzzle, userInput, isComplete]);

  // Get hint
  const getHint = useCallback(() => {
    if (!solution || hintsUsed >= 3 || isComplete) return;
    
    // Find an empty cell
    const emptyCells = [];
    userInput.forEach((row, rIdx) => {
      row.forEach((cell, cIdx) => {
        if (cell === 0) emptyCells.push([rIdx, cIdx]);
      });
    });
    
    if (emptyCells.length === 0) return;
    
    const [row, col] = emptyCells[Math.floor(Math.random() * emptyCells.length)];
    const newInput = userInput.map(r => [...r]);
    newInput[row][col] = solution[row][col];
    setUserInput(newInput);
    setHintsUsed(h => h + 1);
    setSelectedCell([row, col]);
  }, [solution, userInput, hintsUsed, isComplete]);

  // Reset game
  const resetGame = () => {
    if (!puzzle) return;
    setUserInput(puzzle.map(row => [...row]));
    setErrors([]);
    setTimer(0);
    setIsPlaying(true);
    setIsComplete(false);
  };

  // Format time
  const formatTime = (seconds) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
  };

  // Count numbers used
  const numberCounts = Array(10).fill(0);
  userInput.forEach(row => {
    row.forEach(cell => {
      if (cell > 0) numberCounts[cell]++;
    });
  });

  // Keyboard support
  useEffect(() => {
    const handleKeyDown = (e) => {
      if (!puzzle || !selectedCell) return;
      
      const [row, col] = selectedCell;
      
      if (e.key >= '1' && e.key <= '9') {
        handleNumberInput(parseInt(e.key));
      } else if (e.key === 'Backspace' || e.key === 'Delete' || e.key === '0') {
        clearCell();
      } else if (e.key === 'ArrowUp' && row > 0) {
        setSelectedCell([row - 1, col]);
      } else if (e.key === 'ArrowDown' && row < 8) {
        setSelectedCell([row + 1, col]);
      } else if (e.key === 'ArrowLeft' && col > 0) {
        setSelectedCell([row, col - 1]);
      } else if (e.key === 'ArrowRight' && col < 8) {
        setSelectedCell([row, col + 1]);
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [puzzle, selectedCell, handleNumberInput, clearCell]);

  // Difficulty selection
  if (!difficulty) {
    return (
      <AppLayout>
        <Head title="Sudoku - Story Teller" />

        <div className="px-4 py-8 max-w-2xl mx-auto">
          <Link 
            href="/games"
            className="inline-flex items-center gap-2 text-lavender-600 hover:text-lavender-700 font-semibold mb-8"
          >
            <ArrowLeft className="w-4 h-4" />
            Back to Games
          </Link>

          <div className="text-center mb-10">
            <div className="text-6xl mb-4">🧩</div>
            <h1 className="text-4xl font-display font-bold text-gray-800 mb-4">
              Sudoku
            </h1>
            <p className="text-lg text-gray-600">
              Fill the grid so each row, column, and 3×3 box has numbers 1-9
            </p>
          </div>

          <div className="space-y-4">
            <h2 className="text-xl font-bold text-center text-gray-700">Choose Difficulty</h2>
            
            <button
              onClick={() => startGame('easy')}
              className="w-full p-6 bg-mint-100 hover:bg-mint-200 rounded-2xl text-left transition-all group"
            >
              <div className="flex items-center justify-between">
                <div>
                  <h3 className="text-xl font-bold text-mint-800">🌱 Easy</h3>
                  <p className="text-mint-700">Great for beginners! 30 cells to fill.</p>
                </div>
                <Play className="w-8 h-8 text-mint-600 group-hover:scale-110 transition-transform" />
              </div>
            </button>

            <button
              onClick={() => startGame('medium')}
              className="w-full p-6 bg-sunshine-100 hover:bg-sunshine-200 rounded-2xl text-left transition-all group"
            >
              <div className="flex items-center justify-between">
                <div>
                  <h3 className="text-xl font-bold text-sunshine-800">🌿 Medium</h3>
                  <p className="text-sunshine-700">A bit more challenging! 40 cells to fill.</p>
                </div>
                <Play className="w-8 h-8 text-sunshine-600 group-hover:scale-110 transition-transform" />
              </div>
            </button>

            <button
              onClick={() => startGame('hard')}
              className="w-full p-6 bg-coral-100 hover:bg-coral-200 rounded-2xl text-left transition-all group"
            >
              <div className="flex items-center justify-between">
                <div>
                  <h3 className="text-xl font-bold text-coral-800">🌳 Hard</h3>
                  <p className="text-coral-700">For puzzle masters! 50 cells to fill.</p>
                </div>
                <Play className="w-8 h-8 text-coral-600 group-hover:scale-110 transition-transform" />
              </div>
            </button>
          </div>
        </div>
      </AppLayout>
    );
  }

  return (
    <AppLayout>
      <Head title="Sudoku - Story Teller" />

      <div className="px-4 py-6 max-w-3xl mx-auto">
        {/* Header */}
        <div className="flex items-center justify-between mb-6">
          <button
            onClick={() => setDifficulty(null)}
            className="flex items-center gap-2 text-lavender-600 hover:text-lavender-700 font-semibold"
          >
            <ArrowLeft className="w-4 h-4" />
            Back
          </button>

          <div className="flex items-center gap-4">
            {/* Timer */}
            <div className="flex items-center gap-2 px-4 py-2 bg-lavender-100 rounded-xl">
              <Clock className="w-5 h-5 text-lavender-600" />
              <span className="font-mono font-bold text-lavender-700">{formatTime(timer)}</span>
            </div>

            {/* Pause/Play */}
            <button
              onClick={() => setIsPlaying(!isPlaying)}
              className="p-2 rounded-xl bg-lavender-100 hover:bg-lavender-200 text-lavender-600"
            >
              {isPlaying ? <Pause className="w-5 h-5" /> : <Play className="w-5 h-5" />}
            </button>
          </div>
        </div>

        {/* Victory Screen */}
        {isComplete && (
          <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
            <div className="bg-white rounded-3xl p-8 text-center max-w-sm w-full animate-scale-in relative overflow-hidden">
              {/* Background decorations */}
              <div className="absolute top-0 left-0 w-full h-full opacity-10 pointer-events-none">
                <div className="absolute top-10 left-10 text-6xl animate-bounce">🎉</div>
                <div className="absolute top-20 right-20 text-5xl animate-bounce" style={{ animationDelay: '0.2s' }}>✨</div>
                <div className="absolute bottom-20 left-20 text-5xl animate-bounce" style={{ animationDelay: '0.4s' }}>🌟</div>
                <div className="absolute bottom-10 right-10 text-6xl animate-bounce" style={{ animationDelay: '0.6s' }}>🎊</div>
              </div>
              
              <div className="text-6xl mb-4 relative z-10">🎉</div>
              <h2 className="text-3xl font-display font-bold text-gray-800 mb-2 relative z-10">
                You Did It!
              </h2>
              <p className="text-gray-600 mb-6 relative z-10">
                Completed in {formatTime(timer)} with {hintsUsed} hints used
              </p>
              <div className="space-y-3">
                <Button fullWidth onClick={() => startGame(difficulty)}>
                  Play Again
                </Button>
                <Button 
                  variant="secondary" 
                  fullWidth 
                  onClick={() => setDifficulty(null)}
                >
                  Change Difficulty
                </Button>
              </div>
            </div>
          </div>
        )}

        {/* Game Board */}
        <div className="flex flex-col items-center">
          <div className="bg-white p-3 md:p-4 rounded-2xl shadow-soft mb-6">
            <div 
              className="grid grid-cols-9 gap-0"
              style={{
                borderWidth: '2px',
                borderColor: '#8b5cf6',
              }}
            >
              {puzzle.map((row, rIdx) => (
                row.map((cell, cIdx) => {
                  const isOriginal = puzzle[rIdx][cIdx] !== 0;
                  const value = userInput[rIdx][cIdx];
                  const isSelected = selectedCell && selectedCell[0] === rIdx && selectedCell[1] === cIdx;
                  const isError = errors.some(e => e[0] === rIdx && e[1] === cIdx);
                  const isHighlighted = selectedCell && (
                    selectedCell[0] === rIdx || 
                    selectedCell[1] === cIdx ||
                    (Math.floor(selectedCell[0] / 3) === Math.floor(rIdx / 3) &&
                     Math.floor(selectedCell[1] / 3) === Math.floor(cIdx / 3))
                  );
                  const isSameValue = selectedCell && value !== 0 && 
                    userInput[selectedCell[0]][selectedCell[1]] === value;

                  return (
                    <div
                      key={`${rIdx}-${cIdx}`}
                      className={`
                        ${cIdx % 3 === 2 && cIdx !== 8 ? 'border-r-2 border-lavender-500' : ''}
                        ${rIdx % 3 === 2 && rIdx !== 8 ? 'border-b-2 border-lavender-500' : ''}
                      `}
                    >
                      <SudokuCell
                        value={value}
                        isOriginal={isOriginal}
                        isSelected={isSelected}
                        isError={isError}
                        isHighlighted={isHighlighted}
                        isSameValue={isSameValue}
                        onClick={() => setSelectedCell([rIdx, cIdx])}
                      />
                    </div>
                  );
                })
              ))}
            </div>
          </div>

          {/* Number Pad */}
          <div className="grid grid-cols-5 gap-2 mb-6">
            {[1, 2, 3, 4, 5, 6, 7, 8, 9].map(num => (
              <NumberButton
                key={num}
                number={num}
                onClick={handleNumberInput}
                count={numberCounts[num]}
                isDisabled={numberCounts[num] >= 9}
              />
            ))}
            <button
              onClick={clearCell}
              className="w-12 h-12 md:w-14 md:h-14 flex items-center justify-center rounded-xl
                         font-bold text-lg bg-coral-100 text-coral-700 hover:bg-coral-200 
                         active:scale-95 transition-all touch-target"
            >
              ✕
            </button>
          </div>

          {/* Controls */}
          <div className="flex flex-wrap justify-center gap-3">
            <Button
              variant="secondary"
              size="sm"
              icon={RotateCcw}
              onClick={resetGame}
            >
              Reset
            </Button>
            <Button
              variant="sunshine"
              size="sm"
              icon={Lightbulb}
              onClick={getHint}
              disabled={hintsUsed >= 3}
            >
              Hint ({3 - hintsUsed})
            </Button>
          </div>
        </div>
      </div>
    </AppLayout>
  );
}

