import React from 'react';
import { Link, Head } from '@inertiajs/react';
import { ArrowLeft, Brain, HelpCircle, Star, Clock, Play } from 'lucide-react';
import AppLayout from '../../Layouts/AppLayout';
import Button from '../../Components/Button';

const typeInfo = {
  knowledge: {
    title: 'Knowledge Quiz',
    icon: Brain,
    emoji: '🧠',
    description: 'Test what you know with fun questions about the world!',
    color: 'from-lavender-500 to-bubblegum-500',
  },
  trivia: {
    title: 'Trivia Time',
    icon: HelpCircle,
    emoji: '❓',
    description: 'Fun facts and interesting questions for curious minds!',
    color: 'from-peach-500 to-coral-500',
  },
  personality: {
    title: 'Personality Quiz',
    icon: Star,
    emoji: '✨',
    description: 'Discover fun things about yourself with these quizzes!',
    color: 'from-sunshine-500 to-peach-500',
  },
};

export default function Quiz({ type, quizzes = [] }) {
  const info = typeInfo[type] || typeInfo.knowledge;
  const Icon = info.icon;

  return (
    <AppLayout>
      <Head title={`${info.title} - Story Teller`} />

      <div className="px-4 py-8 max-w-7xl mx-auto">
        {/* Header */}
        <div className="mb-8">
          <Link
            href="/games"
            className="inline-flex items-center gap-2 text-lavender-600 hover:text-lavender-700 font-semibold mb-4"
          >
            <ArrowLeft className="w-4 h-4" />
            Back to Games
          </Link>

          <div className="text-center">
            <div className={`w-24 h-24 bg-gradient-to-br ${info.color} rounded-3xl flex items-center justify-center mx-auto mb-4 shadow-lg`}>
              <span className="text-5xl">{info.emoji}</span>
            </div>
            <h1 className="text-4xl md:text-5xl font-display font-bold text-gray-800 mb-4">
              {info.title}
            </h1>
            <p className="text-lg text-gray-600 max-w-2xl mx-auto">
              {info.description}
            </p>
          </div>
        </div>

        {/* Quizzes Grid */}
        {quizzes.length > 0 ? (
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
            {quizzes.map((quiz) => (
              <Link
                key={quiz.id}
                href={`/games/quiz/show/${quiz.slug}`}
                className="group bg-white rounded-3xl p-6 shadow-soft hover:shadow-float 
                           transform hover:-translate-y-2 transition-all overflow-hidden"
              >
                {quiz.is_premium && (
                  <div className="absolute top-4 right-4">
                    <span className="px-2 py-1 bg-sunshine-100 text-sunshine-700 rounded-full text-xs font-bold flex items-center gap-1">
                      <Star className="w-3 h-3 fill-sunshine-500" />
                      Premium
                    </span>
                  </div>
                )}

                {quiz.thumbnail && (
                  <div className="aspect-video rounded-2xl overflow-hidden mb-4 bg-gradient-to-br from-lavender-100 to-peach-100">
                    <img
                      src={quiz.thumbnail}
                      alt={quiz.title}
                      className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500"
                    />
                  </div>
                )}

                <h3 className="text-xl font-display font-bold text-gray-800 mb-2 group-hover:text-lavender-600 transition-colors">
                  {quiz.title}
                </h3>
                <p className="text-gray-600 text-sm mb-4 line-clamp-2">
                  {quiz.description}
                </p>

                <div className="flex items-center justify-between text-sm text-gray-500 mb-4">
                  <div className="flex items-center gap-4">
                    {quiz.question_count && (
                      <span className="flex items-center gap-1">
                        <HelpCircle className="w-4 h-4" />
                        {quiz.question_count} questions
                      </span>
                    )}
                    {quiz.time_limit && (
                      <span className="flex items-center gap-1">
                        <Clock className="w-4 h-4" />
                        {quiz.time_limit} min
                      </span>
                    )}
                  </div>
                </div>

                <div className="flex items-center gap-2 text-lavender-600 font-semibold">
                  <Play className="w-4 h-4" />
                  <span>Start Quiz</span>
                </div>
              </Link>
            ))}
          </div>
        ) : (
          <div className="text-center py-16">
            <div className="w-32 h-32 bg-lavender-100 rounded-full flex items-center justify-center mx-auto mb-6">
              <Icon className="w-16 h-16 text-lavender-400" />
            </div>
            <h3 className="text-2xl font-display font-bold text-gray-800 mb-2">
              No Quizzes Available Yet
            </h3>
            <p className="text-gray-600 mb-6">
              Check back soon for new {info.title.toLowerCase()} quizzes!
            </p>
            <Button as={Link} href="/games" variant="secondary">
              Back to Games
            </Button>
          </div>
        )}
      </div>
    </AppLayout>
  );
}

