import React, { useState, useEffect } from 'react';
import { Link, Head, router } from '@inertiajs/react';
import { ArrowLeft, CheckCircle, XCircle, Trophy, Clock } from 'lucide-react';
import AppLayout from '../../Layouts/AppLayout';
import Button from '../../Components/Button';
import { celebrateScore } from '../../utils/confetti';

export default function QuizShow({ quiz }) {
  const [currentQuestion, setCurrentQuestion] = useState(0);
  const [selectedAnswer, setSelectedAnswer] = useState(null);
  const [answers, setAnswers] = useState([]);
  const [showResult, setShowResult] = useState(false);
  const [score, setScore] = useState(0);

  const questions = quiz.questions || [];
  const question = questions[currentQuestion];

  const handleAnswerSelect = (index) => {
    if (showResult) return;
    setSelectedAnswer(index);
  };

  const handleNext = () => {
    if (selectedAnswer === null) return;

    const isCorrect = selectedAnswer === question.correct;
    const newAnswers = [...answers, { question: currentQuestion, answer: selectedAnswer, correct: isCorrect }];
    setAnswers(newAnswers);

    if (isCorrect) {
      setScore(score + 1);
    }

    if (currentQuestion < questions.length - 1) {
      setCurrentQuestion(currentQuestion + 1);
      setSelectedAnswer(null);
    } else {
      setShowResult(true);
    }
  };

  const handleRestart = () => {
    setCurrentQuestion(0);
    setSelectedAnswer(null);
    setAnswers([]);
    setShowResult(false);
    setScore(0);
  };

  // Trigger confetti when results are shown
  useEffect(() => {
    if (showResult && questions.length > 0) {
      const percentage = Math.round((score / questions.length) * 100);
      celebrateScore(percentage);
    }
  }, [showResult, score, questions.length]);

  if (showResult) {
    const percentage = Math.round((score / questions.length) * 100);
    const isExcellent = percentage >= 90;
    const isGood = percentage >= 70;
    
    return (
      <AppLayout>
        <Head title={`${quiz.title} - Results`} />
        <div className="px-4 py-8 max-w-3xl mx-auto">
          <div className="bg-white rounded-4xl p-8 md:p-12 text-center shadow-soft relative overflow-hidden">
            {/* Background decorations */}
            {isExcellent && (
              <>
                <div className="absolute top-0 left-0 w-full h-full opacity-10 pointer-events-none">
                  <div className="absolute top-10 left-10 text-6xl animate-bounce">🎉</div>
                  <div className="absolute top-20 right-20 text-5xl animate-bounce" style={{ animationDelay: '0.2s' }}>✨</div>
                  <div className="absolute bottom-20 left-20 text-5xl animate-bounce" style={{ animationDelay: '0.4s' }}>🌟</div>
                  <div className="absolute bottom-10 right-10 text-6xl animate-bounce" style={{ animationDelay: '0.6s' }}>🎊</div>
                </div>
              </>
            )}
            
            <div className={`w-24 h-24 bg-gradient-to-br ${
              isExcellent 
                ? 'from-sunshine-400 to-peach-400' 
                : isGood 
                ? 'from-lavender-400 to-bubblegum-400'
                : 'from-mint-400 to-mint-500'
            } rounded-full flex items-center justify-center mx-auto mb-6 shadow-lg relative z-10`}>
              <Trophy className="w-12 h-12 text-white" />
            </div>
            <h2 className="text-3xl md:text-4xl font-display font-bold text-gray-800 mb-4 relative z-10">
              Quiz Complete! {isExcellent ? '🎉' : isGood ? '🎊' : '👍'}
            </h2>
            <div className="text-6xl font-bold text-gradient-magic mb-4 relative z-10">
              {score}/{questions.length}
            </div>
            <p className="text-xl text-gray-600 mb-8 relative z-10">
              You got {percentage}% correct!
              {isExcellent && <span className="block mt-2 text-sunshine-600 font-bold">Amazing work! 🌟</span>}
              {isGood && !isExcellent && <span className="block mt-2 text-lavender-600 font-bold">Great job! 🎊</span>}
            </p>
            <div className="flex flex-col sm:flex-row gap-4 justify-center">
              <Button onClick={handleRestart} variant="primary">
                Play Again
              </Button>
              <Button as={Link} href="/games" variant="secondary">
                Back to Games
              </Button>
            </div>
          </div>
        </div>
      </AppLayout>
    );
  }

  return (
    <AppLayout>
      <Head title={`${quiz.title} - Story Teller`} />
      <div className="px-4 py-8 max-w-4xl mx-auto">
        {/* Header */}
        <div className="mb-8">
          <Link
            href={`/games/quiz/${quiz.type}`}
            className="inline-flex items-center gap-2 text-lavender-600 hover:text-lavender-700 font-semibold mb-4"
          >
            <ArrowLeft className="w-4 h-4" />
            Back to {quiz.type === 'knowledge' ? 'Knowledge' : quiz.type === 'trivia' ? 'Trivia' : 'Personality'} Quizzes
          </Link>

          <div className="flex items-center justify-between mb-6">
            <div>
              <h1 className="text-3xl md:text-4xl font-display font-bold text-gray-800 mb-2">
                {quiz.title}
              </h1>
              {quiz.description && (
                <p className="text-gray-600">{quiz.description}</p>
              )}
            </div>
            {quiz.time_limit && (
              <div className="flex items-center gap-2 px-4 py-2 bg-lavender-100 rounded-full">
                <Clock className="w-5 h-5 text-lavender-600" />
                <span className="font-semibold text-lavender-700">{quiz.time_limit} min</span>
              </div>
            )}
          </div>

          {/* Progress */}
          <div className="mb-6">
            <div className="flex items-center justify-between text-sm text-gray-600 mb-2">
              <span>Question {currentQuestion + 1} of {questions.length}</span>
              <span>{Math.round(((currentQuestion + 1) / questions.length) * 100)}%</span>
            </div>
            <div className="h-3 bg-gray-200 rounded-full overflow-hidden">
              <div
                className="h-full bg-gradient-to-r from-lavender-500 to-bubblegum-500 rounded-full transition-all duration-300"
                style={{ width: `${((currentQuestion + 1) / questions.length) * 100}%` }}
              />
            </div>
          </div>
        </div>

        {/* Question Card */}
        {question && (
          <div className="bg-white rounded-4xl p-8 md:p-12 shadow-soft">
            <h2 className="text-2xl md:text-3xl font-display font-bold text-gray-800 mb-8">
              {question.question}
            </h2>

            <div className="space-y-4 mb-8">
              {question.options.map((option, index) => (
                <button
                  key={index}
                  onClick={() => handleAnswerSelect(index)}
                  className={`w-full text-left p-6 rounded-2xl border-3 transition-all duration-300
                    ${
                      selectedAnswer === index
                        ? 'border-lavender-500 bg-lavender-50 shadow-lg scale-105'
                        : 'border-gray-200 hover:border-lavender-300 hover:bg-lavender-50'
                    }`}
                >
                  <div className="flex items-center gap-4">
                    <div className={`w-8 h-8 rounded-full flex items-center justify-center font-bold
                      ${
                        selectedAnswer === index
                          ? 'bg-lavender-500 text-white'
                          : 'bg-gray-200 text-gray-600'
                      }`}>
                      {String.fromCharCode(65 + index)}
                    </div>
                    <span className="text-lg font-medium text-gray-800">{option}</span>
                  </div>
                </button>
              ))}
            </div>

            <div className="flex justify-end">
              <Button
                onClick={handleNext}
                disabled={selectedAnswer === null}
                size="lg"
              >
                {currentQuestion < questions.length - 1 ? 'Next Question' : 'Finish Quiz'}
              </Button>
            </div>
          </div>
        )}
      </div>
    </AppLayout>
  );
}

