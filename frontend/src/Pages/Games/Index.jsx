import React from 'react';
import { Link, Head } from '@inertiajs/react';
import { Grid3X3, HelpCircle, Brain, Trophy, Lock, ArrowRight, Star } from 'lucide-react';
import AppLayout from '../../Layouts/AppLayout';
import Button from '../../Components/Button';

const GameCard = ({ 
  title, 
  description, 
  icon: Icon, 
  href, 
  color, 
  emoji, 
  isPremium = false,
  isLocked = false,
  usageCount,
  maxUsage = 20,
}) => (
  <Link
    href={isLocked ? '/subscription' : href}
    className="group relative bg-white rounded-3xl p-6 shadow-soft hover:shadow-float 
               transform hover:-translate-y-2 transition-all overflow-hidden"
  >
    {/* Premium Badge */}
    {isPremium && (
      <div className="absolute top-4 right-4">
        <span className="px-2 py-1 bg-sunshine-100 text-sunshine-700 rounded-full text-xs font-bold flex items-center gap-1">
          <Star className="w-3 h-3 fill-sunshine-500" />
          Premium
        </span>
      </div>
    )}

    {/* Icon */}
    <div className={`w-20 h-20 ${color} rounded-2xl flex items-center justify-center mb-5 
                    group-hover:scale-110 transition-transform shadow-lg`}>
      {isLocked ? (
        <Lock className="w-10 h-10 text-white" />
      ) : (
        <span className="text-4xl">{emoji}</span>
      )}
    </div>

    {/* Content */}
    <h3 className="text-xl font-display font-bold text-gray-800 mb-2 group-hover:text-lavender-600 transition-colors">
      {title}
    </h3>
    <p className="text-gray-600 text-sm mb-4">
      {description}
    </p>

    {/* Usage Counter */}
    {!isPremium && usageCount !== undefined && (
      <div className="mb-4">
        <div className="flex items-center justify-between text-sm mb-1">
          <span className="text-gray-500">Weekly plays</span>
          <span className="font-semibold text-gray-700">{usageCount}/{maxUsage}</span>
        </div>
        <div className="h-2 bg-gray-200 rounded-full overflow-hidden">
          <div 
            className={`h-full rounded-full transition-all ${
              usageCount >= maxUsage ? 'bg-coral-500' : 'bg-mint-500'
            }`}
            style={{ width: `${Math.min((usageCount / maxUsage) * 100, 100)}%` }}
          />
        </div>
      </div>
    )}

    {/* CTA */}
    <div className={`flex items-center gap-2 font-semibold ${
      isLocked ? 'text-sunshine-600' : 'text-lavender-600'
    }`}>
      <span>{isLocked ? 'Unlock with Premium' : 'Play Now'}</span>
      <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
    </div>

    {/* Decorative */}
    <div className={`absolute -bottom-8 -right-8 w-32 h-32 rounded-full opacity-10 ${color}`} />
  </Link>
);

export default function GamesIndex({ usageLogs = {} }) {
  const games = [
    {
      id: 'sudoku',
      title: 'Sudoku',
      description: 'Solve fun number puzzles! Great for logical thinking.',
      icon: Grid3X3,
      emoji: '🧩',
      href: '/games/sudoku',
      color: 'bg-gradient-to-br from-mint-500 to-mint-600',
      usageCount: usageLogs.sudoku || 0,
    },
    {
      id: 'quiz-knowledge',
      title: 'Knowledge Quiz',
      description: 'Test what you know with fun questions about the world!',
      icon: Brain,
      emoji: '🧠',
      href: '/games/quiz/knowledge',
      color: 'bg-gradient-to-br from-lavender-500 to-bubblegum-500',
      usageCount: usageLogs.quiz || 0,
    },
    {
      id: 'quiz-trivia',
      title: 'Trivia Time',
      description: 'Fun facts and interesting questions for curious minds!',
      icon: HelpCircle,
      emoji: '❓',
      href: '/games/quiz/trivia',
      color: 'bg-gradient-to-br from-peach-500 to-coral-500',
      usageCount: usageLogs.trivia || 0,
    },
    {
      id: 'quiz-personality',
      title: 'Personality Quiz',
      description: 'Discover fun things about yourself with these quizzes!',
      icon: Star,
      emoji: '✨',
      href: '/games/quiz/personality',
      color: 'bg-gradient-to-br from-sunshine-500 to-peach-500',
      isPremium: true,
      isLocked: false, // Set based on subscription
    },
  ];

  return (
    <AppLayout>
      <Head title="Games - Story Teller" />

      <div className="px-4 py-8 max-w-7xl mx-auto">
        {/* Header */}
        <div className="text-center mb-12">
          <h1 className="text-4xl md:text-5xl font-display font-bold text-gray-800 mb-4">
            Fun Games 🎮
          </h1>
          <p className="text-lg text-gray-600 max-w-2xl mx-auto">
            Challenge your brain with puzzles, quizzes, and more! 
            Learning has never been this fun.
          </p>
        </div>

        {/* Usage Notice */}
        <div className="max-w-2xl mx-auto mb-10 p-4 bg-lavender-50 rounded-2xl text-center">
          <p className="text-lavender-700">
            <span className="font-semibold">Free accounts:</span> Play up to 20 games per week
            <span className="mx-2">•</span>
            <Link href="/subscription" className="underline hover:text-lavender-900">
              Go Premium for unlimited play!
            </Link>
          </p>
        </div>

        {/* Games Grid */}
        <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6">
          {games.map((game) => (
            <GameCard key={game.id} {...game} />
          ))}
        </div>

        {/* Achievement Teaser */}
        <div className="mt-16 bg-gradient-to-r from-sunshine-100 to-peach-100 rounded-3xl p-8 md:p-12">
          <div className="flex flex-col md:flex-row items-center gap-8">
            <div className="flex-shrink-0">
              <div className="w-24 h-24 bg-sunshine-200 rounded-full flex items-center justify-center">
                <Trophy className="w-12 h-12 text-sunshine-600" />
              </div>
            </div>
            <div className="flex-1 text-center md:text-left">
              <h2 className="text-2xl md:text-3xl font-display font-bold text-gray-800 mb-2">
                Earn Achievements! 🏆
              </h2>
              <p className="text-gray-600 mb-4">
                Complete games and quizzes to earn special badges. 
                Collect them all and show off your skills!
              </p>
              <div className="flex flex-wrap gap-2 justify-center md:justify-start">
                <span className="px-3 py-1 bg-white rounded-full text-sm font-medium text-gray-600">
                  🌟 First Quiz
                </span>
                <span className="px-3 py-1 bg-white rounded-full text-sm font-medium text-gray-600">
                  🧩 Sudoku Master
                </span>
                <span className="px-3 py-1 bg-white rounded-full text-sm font-medium text-gray-600">
                  📚 Story Explorer
                </span>
                <span className="px-3 py-1 bg-gray-200 rounded-full text-sm font-medium text-gray-400">
                  +15 more
                </span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </AppLayout>
  );
}

