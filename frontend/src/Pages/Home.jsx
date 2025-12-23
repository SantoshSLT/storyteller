import React from 'react';
import { Link, Head } from '@inertiajs/react';
import { BookOpen, Gamepad2, Palette, Star, Sparkles, Crown, ArrowRight } from 'lucide-react';
import AppLayout from '../Layouts/AppLayout';
import Mascot from '../Components/Mascot';
import Button from '../Components/Button';

const FeatureCard = ({ icon: Icon, title, description, href, color, delay }) => (
  <Link
    href={href}
    className="group relative bg-white rounded-4xl p-6 md:p-8 shadow-soft hover:shadow-float 
               transform transition-all duration-500 hover:-translate-y-2 overflow-hidden
               border-2 border-transparent hover:border-lavender-200"
    style={{ animationDelay: `${delay}ms` }}
  >
    <div className={`w-16 h-16 md:w-20 md:h-20 rounded-2xl ${color} 
                    flex items-center justify-center mb-4 md:mb-6
                    group-hover:scale-110 transition-transform duration-300`}>
      <Icon className="w-8 h-8 md:w-10 md:h-10 text-white" />
    </div>
    <h3 className="text-xl md:text-2xl font-display font-bold text-gray-800 mb-2">
      {title}
    </h3>
    <p className="text-gray-600 leading-relaxed">
      {description}
    </p>
    <div className="mt-4 flex items-center gap-2 text-lavender-600 font-semibold 
                    group-hover:text-lavender-700 transition-colors">
      <span>Explore</span>
      <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
    </div>
    
    {/* Decorative corner */}
    <div className="absolute -bottom-10 -right-10 w-32 h-32 rounded-full opacity-10 transition-opacity group-hover:opacity-20"
         style={{ background: `linear-gradient(135deg, ${color.includes('lavender') ? '#a855f7' : color.includes('mint') ? '#14b8a6' : '#f67c38'}, transparent)` }} />
  </Link>
);

const StoryCard = ({ story }) => (
  <Link
    href={`/stories/${story.slug}`}
    className="card-story group block"
  >
    <div className="aspect-[4/3] rounded-2xl overflow-hidden mb-4 bg-gradient-to-br from-lavender-100 to-peach-100">
      {story.thumbnail ? (
        <img 
          src={story.thumbnail} 
          alt={story.title}
          className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500"
        />
      ) : (
        <div className="w-full h-full flex items-center justify-center">
          <BookOpen className="w-16 h-16 text-lavender-300" />
        </div>
      )}
    </div>
    <div className="flex items-center gap-2 mb-2">
      <span className="px-2 py-1 text-xs font-semibold bg-lavender-100 text-lavender-700 rounded-full">
        {story.category}
      </span>
      <span className="px-2 py-1 text-xs font-semibold bg-peach-100 text-peach-700 rounded-full">
        Ages {story.age_min}-{story.age_max}
      </span>
    </div>
    <h4 className="font-display font-bold text-lg text-gray-800 group-hover:text-lavender-600 transition-colors">
      {story.title}
    </h4>
    <p className="text-sm text-gray-500 mt-1 line-clamp-2">
      {story.description}
    </p>
  </Link>
);

export default function Home({ stories = [], featured = [] }) {
  // Sample stories for demo
  const sampleStories = stories.length > 0 ? stories : [
    { id: 1, slug: 'the-kind-elephant', title: 'The Kind Elephant', description: 'A story about sharing and kindness', category: 'Moral', age_min: 3, age_max: 6 },
    { id: 2, slug: 'magical-garden', title: 'The Magical Garden', description: 'Discover the secret garden of dreams', category: 'Fairy Tale', age_min: 4, age_max: 8 },
    { id: 3, slug: 'brave-little-mouse', title: 'The Brave Little Mouse', description: 'A tiny mouse with a big heart', category: 'Bedtime', age_min: 2, age_max: 5 },
    { id: 4, slug: 'rainbow-bridge', title: 'The Rainbow Bridge', description: 'Journey across the colors of the sky', category: 'Adventure', age_min: 5, age_max: 10 },
  ];

  return (
    <AppLayout>
      <Head title="Home - Story Teller" />
      
      {/* Hero Section */}
      <section className="relative px-4 pt-8 pb-16 md:pt-12 md:pb-24">
        <div className="max-w-7xl mx-auto">
          <div className="flex flex-col lg:flex-row items-center gap-8 lg:gap-16">
            {/* Hero Content */}
            <div className="flex-1 text-center lg:text-left">
              <div className="inline-flex items-center gap-2 px-4 py-2 bg-sunshine-100 rounded-full mb-6">
                <Sparkles className="w-4 h-4 text-sunshine-600" />
                <span className="text-sm font-semibold text-sunshine-700">
                  Magical Stories Await!
                </span>
              </div>
              
              <h1 className="text-4xl md:text-5xl lg:text-6xl font-display font-bold leading-tight mb-6">
                <span className="text-gradient-magic">Where Stories</span>
                <br />
                <span className="text-gray-800">Come to Life</span>
                <span className="inline-block ml-2 animate-bounce">✨</span>
              </h1>
              
              <p className="text-lg md:text-xl text-gray-600 mb-8 max-w-xl mx-auto lg:mx-0">
                Discover wonderful stories, play fun games, and create amazing art. 
                The perfect adventure for curious minds ages 2.5 to 10!
              </p>
              
              <div className="flex flex-col sm:flex-row items-center gap-4 justify-center lg:justify-start">
                <Button as={Link} href="/stories" size="xl" icon={BookOpen}>
                  Start Reading
                </Button>
                <Button as={Link} href="/register" variant="secondary" size="xl">
                  Create Account
                </Button>
              </div>
              
              {/* Trust badges */}
              <div className="flex items-center gap-6 mt-8 justify-center lg:justify-start">
                <div className="flex items-center gap-2">
                  <div className="flex -space-x-2">
                    {[...Array(4)].map((_, i) => (
                      <div key={i} className="w-8 h-8 rounded-full bg-gradient-to-br from-lavender-300 to-peach-300 border-2 border-white" />
                    ))}
                  </div>
                  <span className="text-sm text-gray-600">
                    <strong className="text-gray-800">5,000+</strong> Happy Kids
                  </span>
                </div>
                <div className="flex items-center gap-1">
                  {[...Array(5)].map((_, i) => (
                    <Star key={i} className="w-4 h-4 fill-sunshine-400 text-sunshine-400" />
                  ))}
                  <span className="text-sm text-gray-600 ml-1">4.9/5</span>
                </div>
              </div>
            </div>
            
            {/* Hero Mascot */}
            <div className="flex-shrink-0 relative">
              <div className="relative w-64 h-64 md:w-80 md:h-80 lg:w-96 lg:h-96">
                {/* Background blobs */}
                <div className="absolute inset-0 bg-gradient-to-br from-lavender-200 via-bubblegum-200 to-peach-200 rounded-blob blur-3xl opacity-50 animate-pulse" />
                <div className="absolute inset-4 bg-gradient-to-br from-mint-200 to-sunshine-200 rounded-cloud blur-2xl opacity-40 animate-float" />
                
                {/* Mascot */}
                <div className="relative z-10 flex items-center justify-center h-full">
                  <Mascot expression="excited" className="w-48 h-48 md:w-56 md:h-56 lg:w-64 lg:h-64 drop-shadow-2xl floating" />
                </div>
                
                {/* Floating elements */}
                <div className="absolute top-4 left-4 text-4xl animate-float" style={{ animationDelay: '0.5s' }}>📚</div>
                <div className="absolute top-8 right-8 text-3xl animate-float" style={{ animationDelay: '1s' }}>🌟</div>
                <div className="absolute bottom-8 left-0 text-3xl animate-float" style={{ animationDelay: '1.5s' }}>🎨</div>
                <div className="absolute bottom-12 right-4 text-4xl animate-float" style={{ animationDelay: '2s' }}>🦋</div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section className="px-4 py-16 bg-white/50">
        <div className="max-w-7xl mx-auto">
          <div className="text-center mb-12">
            <h2 className="text-3xl md:text-4xl font-display font-bold text-gray-800 mb-4">
              Explore & Learn
            </h2>
            <p className="text-lg text-gray-600 max-w-2xl mx-auto">
              So many ways to have fun! Choose your adventure.
            </p>
          </div>
          
          <div className="grid md:grid-cols-3 gap-6 md:gap-8">
            <FeatureCard
              icon={BookOpen}
              title="Story Time"
              description="Listen to magical stories read aloud in many languages. Follow along with word highlighting!"
              href="/stories"
              color="bg-gradient-to-br from-lavender-500 to-bubblegum-500"
              delay={0}
            />
            <FeatureCard
              icon={Gamepad2}
              title="Fun Games"
              description="Play Sudoku, take quizzes, and test your knowledge with fun educational games!"
              href="/games"
              color="bg-gradient-to-br from-mint-500 to-mint-600"
              delay={100}
            />
            <FeatureCard
              icon={Palette}
              title="Draw & Color"
              description="Create beautiful art! Draw, paint, and color amazing pictures to share with family."
              href="/drawing"
              color="bg-gradient-to-br from-peach-500 to-coral-500"
              delay={200}
            />
          </div>
        </div>
      </section>

      {/* Featured Stories */}
      <section className="px-4 py-16">
        <div className="max-w-7xl mx-auto">
          <div className="flex items-center justify-between mb-8">
            <div>
              <h2 className="text-3xl md:text-4xl font-display font-bold text-gray-800">
                Popular Stories
              </h2>
              <p className="text-gray-600 mt-2">Stories kids love the most!</p>
            </div>
            <Link 
              href="/stories"
              className="hidden md:flex items-center gap-2 text-lavender-600 font-semibold hover:text-lavender-700"
            >
              View All <ArrowRight className="w-4 h-4" />
            </Link>
          </div>
          
          <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {sampleStories.map((story) => (
              <StoryCard key={story.id} story={story} />
            ))}
          </div>
          
          <div className="mt-8 text-center md:hidden">
            <Button as={Link} href="/stories" variant="secondary">
              View All Stories
            </Button>
          </div>
        </div>
      </section>

      {/* Premium CTA */}
      <section className="px-4 py-16">
        <div className="max-w-5xl mx-auto">
          <div className="relative bg-gradient-to-br from-lavender-500 via-bubblegum-500 to-peach-500 rounded-4xl p-8 md:p-12 overflow-hidden">
            {/* Background decorations */}
            <div className="absolute top-0 right-0 w-64 h-64 bg-white/10 rounded-full blur-3xl" />
            <div className="absolute bottom-0 left-0 w-48 h-48 bg-white/10 rounded-full blur-2xl" />
            
            <div className="relative z-10 flex flex-col lg:flex-row items-center gap-8">
              <div className="flex-1 text-center lg:text-left">
                <div className="inline-flex items-center gap-2 px-3 py-1 bg-white/20 rounded-full mb-4">
                  <Crown className="w-4 h-4 text-sunshine-300" />
                  <span className="text-sm font-semibold text-white">Premium</span>
                </div>
                <h2 className="text-3xl md:text-4xl font-display font-bold text-white mb-4">
                  Unlock All the Magic!
                </h2>
                <p className="text-lg text-white/90 mb-6">
                  Get unlimited access to all stories, games, and features. 
                  Download stories for offline listening!
                </p>
                <Button 
                  as={Link} 
                  href="/subscription" 
                  variant="sunshine"
                  size="lg"
                  icon={Crown}
                >
                  Go Premium
                </Button>
              </div>
              
              <div className="flex-shrink-0">
                <Mascot expression="happy" className="w-40 h-40 md:w-48 md:h-48 drop-shadow-2xl" />
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="px-4 py-12 bg-white/50 border-t border-lavender-100">
        <div className="max-w-7xl mx-auto text-center">
          <div className="flex items-center justify-center gap-2 mb-4">
            <Mascot expression="happy" className="w-10 h-10" />
            <span className="text-xl font-display font-bold text-gradient-magic">
              Story Teller
            </span>
          </div>
          <p className="text-gray-600 mb-6">
            Made with 💜 for curious young minds
          </p>
          <div className="flex items-center justify-center gap-6 text-sm text-gray-500">
            <Link href="/about" className="hover:text-lavender-600">About</Link>
            <Link href="/privacy" className="hover:text-lavender-600">Privacy</Link>
            <Link href="/terms" className="hover:text-lavender-600">Terms</Link>
            <Link href="/contact" className="hover:text-lavender-600">Contact</Link>
          </div>
          <p className="mt-6 text-sm text-gray-400">
            © 2025 Story Teller. All rights reserved.
          </p>
        </div>
      </footer>
    </AppLayout>
  );
}

