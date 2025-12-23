import React, { useState, useMemo } from 'react';
import { Link, Head, router } from '@inertiajs/react';
import { BookOpen, Search, Filter, X, Clock, Star, Globe } from 'lucide-react';
import AppLayout from '../../Layouts/AppLayout';
import Button from '../../Components/Button';

const categories = [
  { value: '', label: 'All Categories', emoji: '📚' },
  { value: 'bedtime', label: 'Bedtime', emoji: '🌙' },
  { value: 'moral', label: 'Moral', emoji: '💝' },
  { value: 'fairy', label: 'Fairy Tale', emoji: '🧚' },
  { value: 'myth', label: 'Myth', emoji: '🐉' },
  { value: 'motivational', label: 'Motivational', emoji: '⭐' },
  { value: 'fable', label: 'Fable', emoji: '🦊' },
  { value: 'grandma', label: "Grandma's Tales", emoji: '👵' },
];

const ageRanges = [
  { value: '', label: 'All Ages' },
  { value: '2-4', label: '2-4 years', min: 2, max: 4 },
  { value: '4-6', label: '4-6 years', min: 4, max: 6 },
  { value: '6-8', label: '6-8 years', min: 6, max: 8 },
  { value: '8-10', label: '8-10 years', min: 8, max: 10 },
];

const languages = [
  { code: '', label: 'All Languages', flag: '🌍' },
  { code: 'en', label: 'English', flag: '🇬🇧' },
  { code: 'ta', label: 'Tamil', flag: '🇮🇳' },
  { code: 'hi', label: 'Hindi', flag: '🇮🇳' },
  { code: 'de', label: 'German', flag: '🇩🇪' },
  { code: 'fr', label: 'French', flag: '🇫🇷' },
  { code: 'zh', label: 'Chinese', flag: '🇨🇳' },
  { code: 'ko', label: 'Korean', flag: '🇰🇷' },
];

const StoryCard = ({ story }) => (
  <Link
    href={`/stories/${story.slug}`}
    className="group block bg-white rounded-3xl overflow-hidden shadow-soft hover:shadow-float 
               transform transition-all duration-500 hover:-translate-y-2"
  >
    {/* Thumbnail */}
    <div className="aspect-[4/3] bg-gradient-to-br from-lavender-100 to-peach-100 relative overflow-hidden">
      {story.thumbnail ? (
        <img 
          src={story.thumbnail} 
          alt={story.title}
          className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500"
        />
      ) : (
        <div className="w-full h-full flex items-center justify-center">
          <BookOpen className="w-20 h-20 text-lavender-300" />
        </div>
      )}
      
      {/* Category badge */}
      <div className="absolute top-3 left-3">
        <span className="px-3 py-1.5 bg-white/90 backdrop-blur-sm rounded-full text-sm font-semibold text-lavender-700 shadow-sm">
          {categories.find(c => c.value === story.category)?.emoji || '📖'} {story.category}
        </span>
      </div>
      
      {/* Duration */}
      {story.duration_estimate && (
        <div className="absolute bottom-3 right-3">
          <span className="px-2 py-1 bg-black/50 backdrop-blur-sm rounded-lg text-xs text-white flex items-center gap-1">
            <Clock className="w-3 h-3" />
            {story.duration_estimate} min
          </span>
        </div>
      )}
    </div>

    {/* Content */}
    <div className="p-5">
      {/* Tags */}
      <div className="flex items-center gap-2 mb-3 flex-wrap">
        <span className="px-2 py-1 text-xs font-semibold bg-mint-100 text-mint-700 rounded-full">
          Ages {story.age_min}-{story.age_max}
        </span>
        <span className="px-2 py-1 text-xs font-semibold bg-peach-100 text-peach-700 rounded-full flex items-center gap-1">
          <Globe className="w-3 h-3" />
          {languages.find(l => l.code === story.language_code)?.label || story.language_code}
        </span>
      </div>

      {/* Title */}
      <h3 className="font-display font-bold text-xl text-gray-800 group-hover:text-lavender-600 transition-colors mb-2">
        {story.title}
      </h3>

      {/* Description */}
      <p className="text-gray-600 text-sm line-clamp-2">
        {story.description}
      </p>

      {/* Rating */}
      {story.rating && (
        <div className="flex items-center gap-1 mt-3">
          {[...Array(5)].map((_, i) => (
            <Star 
              key={i} 
              className={`w-4 h-4 ${i < story.rating ? 'fill-sunshine-400 text-sunshine-400' : 'text-gray-200'}`} 
            />
          ))}
          <span className="text-sm text-gray-500 ml-1">({story.rating_count || 0})</span>
        </div>
      )}
    </div>
  </Link>
);

const FilterPill = ({ active, onClick, children }) => (
  <button
    onClick={onClick}
    className={`px-4 py-2 rounded-full font-semibold text-sm transition-all whitespace-nowrap
      ${active 
        ? 'bg-lavender-500 text-white shadow-lg' 
        : 'bg-white text-gray-600 hover:bg-lavender-50 border border-gray-200'
      }`}
  >
    {children}
  </button>
);

export default function StoriesIndex({ stories = { data: [] } }) {
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('');
  const [selectedAge, setSelectedAge] = useState('');
  const [selectedLanguage, setSelectedLanguage] = useState('');
  const [showFilters, setShowFilters] = useState(false);

  // Use actual stories from backend (handle both array and paginated response)
  const actualStories = Array.isArray(stories) 
    ? stories 
    : (stories?.data || []);

  // Filter stories
  const filteredStories = useMemo(() => {
    return actualStories.filter(story => {
      // Search filter
      if (searchQuery) {
        const query = searchQuery.toLowerCase();
        if (!story.title.toLowerCase().includes(query) && 
            !story.description?.toLowerCase().includes(query)) {
          return false;
        }
      }

      // Category filter
      if (selectedCategory && story.category !== selectedCategory) {
        return false;
      }

      // Language filter
      if (selectedLanguage && story.language_code !== selectedLanguage) {
        return false;
      }

      // Age filter
      if (selectedAge) {
        const range = ageRanges.find(r => r.value === selectedAge);
        if (range && (story.age_min > range.max || story.age_max < range.min)) {
          return false;
        }
      }

      return true;
    });
  }, [actualStories, searchQuery, selectedCategory, selectedAge, selectedLanguage]);

  const clearFilters = () => {
    setSearchQuery('');
    setSelectedCategory('');
    setSelectedAge('');
    setSelectedLanguage('');
  };

  const hasActiveFilters = searchQuery || selectedCategory || selectedAge || selectedLanguage;

  return (
    <AppLayout>
      <Head title="Stories - Story Teller" />

      <div className="px-4 py-8 max-w-7xl mx-auto">
        {/* Header */}
        <div className="text-center mb-10">
          <h1 className="text-4xl md:text-5xl font-display font-bold text-gray-800 mb-4">
            Story Library 📚
          </h1>
          <p className="text-lg text-gray-600 max-w-2xl mx-auto">
            Discover amazing stories from around the world. 
            Pick a story and let the adventure begin!
          </p>
        </div>

        {/* Search & Filters */}
        <div className="mb-8 space-y-4">
          {/* Search Bar */}
          <div className="relative max-w-xl mx-auto">
            <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
            <input
              type="text"
              placeholder="Search for stories..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-12 pr-4 py-4 bg-white rounded-2xl border-2 border-lavender-200 
                         focus:border-lavender-400 focus:ring-4 focus:ring-lavender-100 
                         text-lg transition-all shadow-soft"
            />
            {searchQuery && (
              <button
                onClick={() => setSearchQuery('')}
                className="absolute right-4 top-1/2 -translate-y-1/2 p-1 rounded-full hover:bg-gray-100"
              >
                <X className="w-4 h-4 text-gray-400" />
              </button>
            )}
          </div>

          {/* Filter Toggle (Mobile) */}
          <div className="flex justify-center md:hidden">
            <Button
              variant="secondary"
              size="sm"
              icon={Filter}
              onClick={() => setShowFilters(!showFilters)}
            >
              Filters {hasActiveFilters && `(${[selectedCategory, selectedAge, selectedLanguage].filter(Boolean).length})`}
            </Button>
          </div>

          {/* Category Pills */}
          <div className={`${showFilters ? 'block' : 'hidden'} md:block`}>
            <div className="flex flex-wrap justify-center gap-2 mb-4">
              {categories.map((cat) => (
                <FilterPill
                  key={cat.value}
                  active={selectedCategory === cat.value}
                  onClick={() => setSelectedCategory(cat.value)}
                >
                  {cat.emoji} {cat.label}
                </FilterPill>
              ))}
            </div>

            {/* Age & Language Filters */}
            <div className="flex flex-wrap justify-center gap-4">
              <select
                value={selectedAge}
                onChange={(e) => setSelectedAge(e.target.value)}
                className="px-4 py-2 bg-white rounded-xl border-2 border-gray-200 
                           focus:border-lavender-400 focus:ring-2 focus:ring-lavender-100
                           text-sm font-medium"
              >
                {ageRanges.map((range) => (
                  <option key={range.value} value={range.value}>
                    {range.label}
                  </option>
                ))}
              </select>

              <select
                value={selectedLanguage}
                onChange={(e) => setSelectedLanguage(e.target.value)}
                className="px-4 py-2 bg-white rounded-xl border-2 border-gray-200 
                           focus:border-lavender-400 focus:ring-2 focus:ring-lavender-100
                           text-sm font-medium"
              >
                {languages.map((lang) => (
                  <option key={lang.code} value={lang.code}>
                    {lang.flag} {lang.label}
                  </option>
                ))}
              </select>

              {hasActiveFilters && (
                <button
                  onClick={clearFilters}
                  className="px-4 py-2 text-sm font-medium text-coral-600 hover:bg-coral-50 rounded-xl"
                >
                  Clear All
                </button>
              )}
            </div>
          </div>
        </div>

        {/* Results Count */}
        <div className="flex items-center justify-between mb-6">
          <p className="text-gray-600">
            Showing <strong className="text-gray-800">{filteredStories.length}</strong> stories
          </p>
        </div>

        {/* Story Grid */}
        {filteredStories.length > 0 ? (
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {filteredStories.map((story) => (
              <StoryCard key={story.id} story={story} />
            ))}
          </div>
        ) : (
          <div className="text-center py-16">
            <div className="w-24 h-24 mx-auto mb-6 bg-lavender-100 rounded-full flex items-center justify-center">
              <BookOpen className="w-12 h-12 text-lavender-300" />
            </div>
            <h3 className="text-xl font-display font-bold text-gray-800 mb-2">
              No stories found
            </h3>
            <p className="text-gray-600 mb-6">
              Try adjusting your filters or search for something else
            </p>
            <Button onClick={clearFilters} variant="secondary">
              Clear Filters
            </Button>
          </div>
        )}
      </div>
    </AppLayout>
  );
}

