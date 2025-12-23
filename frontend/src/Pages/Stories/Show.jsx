import React, { useState } from 'react';
import { Link, Head, usePage } from '@inertiajs/react';
import { 
  ArrowLeft, Share2, Heart, Download, Globe, Clock, 
  ChevronLeft, ChevronRight, Calendar, User
} from 'lucide-react';
import AppLayout from '../../Layouts/AppLayout';
import { StoryPlayer } from '../../Components/StoryPlayer';
import Button from '../../Components/Button';

const ImageGallery = ({ images = [], thumbnail = null }) => {
  const [currentIndex, setCurrentIndex] = useState(0);

  // If no images but has thumbnail, use thumbnail
  const displayImages = images && images.length > 0 ? images : (thumbnail ? [thumbnail] : []);

  if (displayImages.length === 0) {
    return (
      <div className="aspect-video bg-gradient-to-br from-lavender-100 to-peach-100 rounded-3xl 
                      flex items-center justify-center">
        <span className="text-6xl">📖</span>
      </div>
    );
  }

  return (
    <div className="relative">
      {/* Main Image */}
      <div className="aspect-video rounded-3xl overflow-hidden bg-gradient-to-br from-lavender-100 to-peach-100">
        <img
          src={displayImages[currentIndex]}
          alt={`Story illustration ${currentIndex + 1}`}
          className="w-full h-full object-cover"
        />
      </div>

      {/* Navigation Arrows */}
      {displayImages.length > 1 && (
        <>
          <button
            onClick={() => setCurrentIndex(i => (i === 0 ? images.length - 1 : i - 1))}
            className="absolute left-4 top-1/2 -translate-y-1/2 p-3 bg-white/90 rounded-full 
                       shadow-lg hover:bg-white transition-colors"
            aria-label="Previous image"
          >
            <ChevronLeft className="w-5 h-5" />
          </button>
          <button
            onClick={() => setCurrentIndex(i => (i === images.length - 1 ? 0 : i + 1))}
            className="absolute right-4 top-1/2 -translate-y-1/2 p-3 bg-white/90 rounded-full 
                       shadow-lg hover:bg-white transition-colors"
            aria-label="Next image"
          >
            <ChevronRight className="w-5 h-5" />
          </button>
        </>
      )}

      {/* Dots */}
      {displayImages.length > 1 && (
        <div className="absolute bottom-4 left-1/2 -translate-x-1/2 flex items-center gap-2">
          {displayImages.map((_, idx) => (
            <button
              key={idx}
              onClick={() => setCurrentIndex(idx)}
              className={`w-2 h-2 rounded-full transition-all ${
                idx === currentIndex ? 'w-6 bg-white' : 'bg-white/50'
              }`}
              aria-label={`Go to image ${idx + 1}`}
            />
          ))}
        </div>
      )}
    </div>
  );
};

const TagBadge = ({ children, color = 'lavender' }) => {
  const colors = {
    lavender: 'bg-lavender-100 text-lavender-700',
    mint: 'bg-mint-100 text-mint-700',
    peach: 'bg-peach-100 text-peach-700',
    sunshine: 'bg-sunshine-100 text-sunshine-700',
  };

  return (
    <span className={`inline-flex items-center gap-1 px-3 py-1 rounded-full text-sm font-semibold ${colors[color]}`}>
      {children}
    </span>
  );
};

export default function StoryShow({ story, isPremium = false, isLocked = false }) {
  const { auth } = usePage().props;
  const [liked, setLiked] = useState(false);

  // Use actual story data from props
  if (!story) {
    return (
      <AppLayout>
        <Head title="Story Not Found - Story Teller" />
        <div className="px-4 py-6 max-w-5xl mx-auto text-center">
          <h1 className="text-3xl font-bold text-gray-800 mb-4">Story Not Found</h1>
          <p className="text-gray-600 mb-6">The story you're looking for doesn't exist.</p>
          <Link href="/stories">
            <Button>Back to Stories</Button>
          </Link>
        </div>
      </AppLayout>
    );
  }

  const storyData = story;

  const handleShare = async () => {
    if (navigator.share) {
      try {
        await navigator.share({
          title: storyData.title,
          text: storyData.description,
          url: window.location.href,
        });
      } catch (err) {
        console.log('Share cancelled');
      }
    } else {
      // Fallback: copy to clipboard
      navigator.clipboard.writeText(window.location.href);
      alert('Link copied to clipboard!');
    }
  };

  return (
    <AppLayout>
      <Head title={`${storyData.title} - Story Teller`} />

      <div className="px-4 py-6 max-w-5xl mx-auto">
        {/* Back Button */}
        <Link 
          href="/stories"
          className="inline-flex items-center gap-2 text-lavender-600 hover:text-lavender-700 
                     font-semibold mb-6 group"
        >
          <ArrowLeft className="w-4 h-4 group-hover:-translate-x-1 transition-transform" />
          Back to Stories
        </Link>

        {/* Story Header */}
        <div className="grid lg:grid-cols-2 gap-8 mb-8">
          {/* Image Gallery */}
          <div>
            <ImageGallery images={storyData.images} thumbnail={storyData.thumbnail} />
          </div>

          {/* Story Info */}
          <div>
            {/* Category & Tags */}
            <div className="flex flex-wrap gap-2 mb-4">
              <TagBadge color="lavender">
                {storyData.category === 'moral' ? '💝' : '📖'} {storyData.category}
              </TagBadge>
              <TagBadge color="mint">
                Ages {storyData.age_min}-{storyData.age_max}
              </TagBadge>
              <TagBadge color="peach">
                <Globe className="w-3 h-3" />
                {storyData.language_code?.toUpperCase()}
              </TagBadge>
              {storyData.duration_estimate && (
                <TagBadge color="sunshine">
                  <Clock className="w-3 h-3" />
                  {storyData.duration_estimate} min
                </TagBadge>
              )}
            </div>

            {/* Title */}
            <h1 className="text-3xl md:text-4xl font-display font-bold text-gray-800 mb-4">
              {storyData.title}
            </h1>

            {/* Description */}
            <p className="text-lg text-gray-600 mb-6">
              {storyData.description}
            </p>

            {/* Tags */}
            {storyData.tags && storyData.tags.length > 0 && (
              <div className="mb-6">
                <h3 className="text-sm font-semibold text-gray-500 mb-2">Topics</h3>
                <div className="flex flex-wrap gap-2">
                  {storyData.tags.map((tag, idx) => (
                    <span 
                      key={idx}
                      className="px-3 py-1 bg-gray-100 text-gray-600 rounded-full text-sm"
                    >
                      #{tag}
                    </span>
                  ))}
                </div>
              </div>
            )}

            {/* Meta */}
            <div className="flex items-center gap-4 text-sm text-gray-500 mb-6">
              {storyData.author && (
                <span className="flex items-center gap-1">
                  <User className="w-4 h-4" />
                  {storyData.author}
                </span>
              )}
              {storyData.created_at && (
                <span className="flex items-center gap-1">
                  <Calendar className="w-4 h-4" />
                  {new Date(storyData.created_at).toLocaleDateString()}
                </span>
              )}
            </div>

            {/* Action Buttons */}
            <div className="flex flex-wrap gap-3">
              <Button
                variant="secondary"
                icon={Heart}
                onClick={() => setLiked(!liked)}
                className={liked ? 'text-coral-500 border-coral-300' : ''}
              >
                {liked ? 'Liked!' : 'Like'}
              </Button>
              <Button
                variant="secondary"
                icon={Share2}
                onClick={handleShare}
              >
                Share
              </Button>
              {isPremium && storyData.audio_path && (
                <Button
                  variant="secondary"
                  icon={Download}
                  as="a"
                  href={storyData.audio_path}
                  download
                >
                  Download
                </Button>
              )}
            </div>
          </div>
        </div>

        {/* Story Text */}
        <div className="mb-8 bg-white rounded-3xl p-8 shadow-soft">
          {isLocked ? (
            <div className="text-center py-8">
              <p className="text-lg text-gray-600 mb-4">{storyData.text}</p>
              <p className="text-sm text-gray-500 mb-4">This is a premium story. Subscribe to read the full content.</p>
              <Link href="/subscription">
                <Button>Upgrade to Premium</Button>
              </Link>
            </div>
          ) : (
            <div className="prose prose-lg max-w-none">
              <p className="whitespace-pre-line text-gray-700 leading-relaxed">{storyData.text}</p>
            </div>
          )}
        </div>

        {/* Story Player */}
        <div className="mb-8">
          <h2 className="text-2xl font-display font-bold text-gray-800 mb-4">
            🎧 Listen to the Story
          </h2>
          <StoryPlayer 
            story={storyData}
            isPremium={isPremium}
            onComplete={() => console.log('Story completed!')}
          />
        </div>

        {/* Related Stories */}
        <div className="mt-12 pt-8 border-t border-lavender-100">
          <h2 className="text-2xl font-display font-bold text-gray-800 mb-6">
            More Stories You Might Like
          </h2>
          <div className="grid sm:grid-cols-2 md:grid-cols-3 gap-6">
            {/* Placeholder related stories */}
            {[1, 2, 3].map((_, idx) => (
              <div key={idx} className="bg-white rounded-2xl p-4 shadow-soft">
                <div className="aspect-video bg-gradient-to-br from-lavender-100 to-peach-100 rounded-xl mb-3 flex items-center justify-center">
                  <span className="text-4xl">📚</span>
                </div>
                <h3 className="font-display font-bold text-gray-800">
                  Coming Soon
                </h3>
                <p className="text-sm text-gray-500 mt-1">
                  More magical stories on the way!
                </p>
              </div>
            ))}
          </div>
        </div>
      </div>
    </AppLayout>
  );
}

