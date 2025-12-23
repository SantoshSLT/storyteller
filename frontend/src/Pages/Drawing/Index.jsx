import React, { useState } from 'react';
import { Head, Link, router, usePage } from '@inertiajs/react';
import axios from 'axios';
import { Palette, Image, Star, ArrowRight } from 'lucide-react';
import AppLayout from '../../Layouts/AppLayout';
import { DrawingCanvas } from '../../Components/DrawingCanvas';
import Button from '../../Components/Button';

// Configure axios to include CSRF token (only in browser)
if (typeof window !== 'undefined') {
  const csrfToken = document.querySelector('meta[name="csrf-token"]')?.getAttribute('content');
  if (csrfToken) {
    axios.defaults.headers.common['X-CSRF-TOKEN'] = csrfToken;
  }
  axios.defaults.headers.common['X-Requested-With'] = 'XMLHttpRequest';
}

// Sample reference sketches
const referenceImages = [
  { id: 1, title: 'Happy Sun', category: 'Nature', thumbnail: null, image: null },
  { id: 2, title: 'Cute Cat', category: 'Animals', thumbnail: null, image: null },
  { id: 3, title: 'Rainbow', category: 'Nature', thumbnail: null, image: null },
  { id: 4, title: 'Flowers', category: 'Nature', thumbnail: null, image: null },
  { id: 5, title: 'Butterfly', category: 'Animals', thumbnail: null, image: null },
  { id: 6, title: 'House', category: 'Objects', thumbnail: null, image: null },
];

const categories = ['All', 'Animals', 'Nature', 'Objects', 'Characters'];

export default function DrawingIndex({ templates = [] }) {
  const { auth } = usePage().props;
  const [selectedCategory, setSelectedCategory] = useState('All');
  const [selectedTemplate, setSelectedTemplate] = useState(null);
  const [mode, setMode] = useState('browse'); // browse, draw, freehand

  // Use templates from backend, fallback to empty array
  const availableTemplates = Array.isArray(templates) && templates.length > 0 ? templates : [];
  
  const filteredTemplates = selectedCategory === 'All' 
    ? availableTemplates 
    : availableTemplates.filter(t => t.category === selectedCategory);

  const handleSave = async (dataUrl) => {
    const templateId = mode === 'freehand' ? null : (selectedTemplate?.id || null);
    const title = mode === 'freehand' ? 'Free Drawing' : (selectedTemplate?.title || 'My Drawing');
    
    // If user is not logged in, save to localStorage
    if (!auth?.user) {
      try {
        // Get existing drawings from localStorage
        const existingDrawings = JSON.parse(localStorage.getItem('storyteller_drawings') || '[]');
        
        // Create new drawing object
        const newDrawing = {
          id: `local_${Date.now()}`,
          image: dataUrl,
          template_id: templateId,
          title: title,
          created_at: new Date().toISOString(),
          expires_at: new Date(Date.now() + 60 * 60 * 1000).toISOString(), // 1 hour from now
          is_local: true,
        };
        
        // Add to array
        existingDrawings.push(newDrawing);
        
        // Save back to localStorage (limit to 50 drawings to avoid storage issues)
        const limitedDrawings = existingDrawings.slice(-50);
        localStorage.setItem('storyteller_drawings', JSON.stringify(limitedDrawings));
        
        alert('Drawing saved to your browser! 🎨\n\n💡 Tip: Create an account to save drawings permanently!');
        router.visit('/profile/collections');
      } catch (error) {
        console.error('Error saving to localStorage:', error);
        alert('Unable to save drawing. Please try again or create an account for permanent storage.');
      }
      return;
    }
    
    // User is logged in - save to server
    try {
      const formData = {
        image: dataUrl,
        template_id: templateId,
        title: title,
      };

      const response = await axios.post('/drawings', formData, {
        headers: {
          'Content-Type': 'application/json',
        },
      });

      if (response.data) {
        alert('Drawing saved to gallery! 🎨');
        router.visit('/profile/collections');
      }
    } catch (error) {
      console.error('Error saving drawing:', error);
      // Fallback to localStorage if server save fails
      if (error.response?.status === 419 || error.response?.status === 401) {
        try {
          const existingDrawings = JSON.parse(localStorage.getItem('storyteller_drawings') || '[]');
          const newDrawing = {
            id: `local_${Date.now()}`,
            image: dataUrl,
            template_id: templateId,
            title: title,
            created_at: new Date().toISOString(),
            expires_at: new Date(Date.now() + 60 * 60 * 1000).toISOString(),
            is_local: true,
          };
          existingDrawings.push(newDrawing);
          localStorage.setItem('storyteller_drawings', JSON.stringify(existingDrawings.slice(-50)));
          alert('Drawing saved to your browser! 🎨\n\nNote: Please refresh the page and try again to save to your account.');
        } catch (localError) {
          alert('Unable to save drawing. Please try again.');
        }
      } else {
        alert('Unable to save drawing. Please try again.');
      }
    }
  };

  if (mode === 'draw' || mode === 'freehand') {
    // For freehand mode, always show canvas (no reference image needed)
    // For draw mode, only show if template has an image
    const shouldShowCanvas = mode === 'freehand' || selectedTemplate?.image;
    
    return (
      <AppLayout>
        <Head title="Draw - Story Teller" />
        
        <div className="px-4 py-6 max-w-6xl mx-auto">
          {/* Header */}
          <div className="flex items-center justify-between mb-6">
            <div className="flex items-center gap-4">
              <button
                onClick={() => {
                  setMode('browse');
                  setSelectedTemplate(null);
                }}
                className="p-2 rounded-xl hover:bg-lavender-100 text-lavender-600 transition-colors"
              >
                ← Back
              </button>
              <div>
                <h1 className="text-2xl md:text-3xl font-display font-bold text-gray-800">
                  {mode === 'freehand' ? '✏️ Free Drawing' : `🎨 ${selectedTemplate?.title || 'Coloring'}`}
                </h1>
                <p className="text-gray-600">
                  {mode === 'freehand' 
                    ? 'Draw whatever you imagine!' 
                    : 'Color the picture using the tools below'}
                </p>
              </div>
            </div>
          </div>

          {/* Canvas */}
          {shouldShowCanvas ? (
            <DrawingCanvas
              key={mode === 'freehand' ? 'freehand' : selectedTemplate?.id} // Force re-render when template changes
              referenceImage={mode === 'freehand' ? null : selectedTemplate?.image}
              onSave={handleSave}
              showSaveButton={!!auth?.user} // Only show for logged-in users
              width={800}
              height={600}
            />
          ) : (
            <div className="bg-yellow-50 border border-yellow-200 rounded-xl p-4 text-center">
              <p className="text-yellow-800">No image available for this template.</p>
              <button
                onClick={() => {
                  setMode('browse');
                  setSelectedTemplate(null);
                }}
                className="mt-4 px-4 py-2 bg-lavender-500 text-white rounded-lg hover:bg-lavender-600 transition-colors"
              >
                Go Back to Browse Templates
              </button>
            </div>
          )}
        </div>
      </AppLayout>
    );
  }

  return (
    <AppLayout>
      <Head title="Draw & Color - Story Teller" />

      <div className="px-4 py-8 max-w-7xl mx-auto">
        {/* Header */}
        <div className="text-center mb-10">
          <h1 className="text-4xl md:text-5xl font-display font-bold text-gray-800 mb-4">
            Draw & Color 🎨
          </h1>
          <p className="text-lg text-gray-600 max-w-2xl mx-auto">
            Express your creativity! Color beautiful pictures or create your own drawings.
          </p>
        </div>

        {/* Quick Start Options */}
        <div className="grid md:grid-cols-2 gap-6 mb-12 max-w-3xl mx-auto">
          <button
            onClick={() => setMode('freehand')}
            className="group relative bg-gradient-to-br from-peach-400 to-coral-400 rounded-3xl p-8 text-white 
                       shadow-lg hover:shadow-xl transform hover:-translate-y-1 transition-all text-left overflow-hidden"
          >
            <div className="relative z-10">
              <div className="w-16 h-16 bg-white/20 rounded-2xl flex items-center justify-center mb-4">
                <Palette className="w-8 h-8" />
              </div>
              <h3 className="text-2xl font-display font-bold mb-2">Free Draw</h3>
              <p className="text-white/90">
                Start with a blank canvas and let your imagination run wild!
              </p>
              <div className="flex items-center gap-2 mt-4 font-semibold">
                <span>Start Drawing</span>
                <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
              </div>
            </div>
            <div className="absolute -bottom-10 -right-10 w-40 h-40 bg-white/10 rounded-full" />
          </button>

          <button
            onClick={() => {
              // Scroll to templates section
              if (typeof window !== 'undefined') {
                const templatesSection = document.querySelector('.templates-section');
                if (templatesSection) {
                  templatesSection.scrollIntoView({ behavior: 'smooth', block: 'start' });
                }
              }
            }}
            className="group relative bg-gradient-to-br from-lavender-400 to-bubblegum-400 rounded-3xl p-8 text-white 
                       shadow-lg hover:shadow-xl transform hover:-translate-y-1 transition-all text-left overflow-hidden"
          >
            <div className="relative z-10">
              <div className="w-16 h-16 bg-white/20 rounded-2xl flex items-center justify-center mb-4">
                <Image className="w-8 h-8" />
              </div>
              <h3 className="text-2xl font-display font-bold mb-2">Coloring Pages</h3>
              <p className="text-white/90">
                Choose from our collection of fun pictures to color!
              </p>
              <div className="flex items-center gap-1 mt-4">
                <Star className="w-4 h-4 fill-sunshine-300 text-sunshine-300" />
                <span className="text-sm">{availableTemplates.length} templates available</span>
              </div>
            </div>
            <div className="absolute -bottom-10 -right-10 w-40 h-40 bg-white/10 rounded-full" />
          </button>
        </div>

        {/* Category Filter */}
        <div className="flex flex-wrap justify-center gap-2 mb-8">
          {categories.map((cat) => (
            <button
              key={cat}
              onClick={() => setSelectedCategory(cat)}
              className={`px-5 py-2 rounded-full font-semibold transition-all
                ${selectedCategory === cat
                  ? 'bg-lavender-500 text-white shadow-lg'
                  : 'bg-white text-gray-600 hover:bg-lavender-50 border border-gray-200'
                }`}
            >
              {cat}
            </button>
          ))}
        </div>

        {/* Templates Grid */}
        <div className="templates-section grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-6 gap-4">
          {filteredTemplates.map((template) => (
            <button
              key={template.id}
              onClick={() => {
                if (template.image) {
                  setSelectedTemplate(template);
                  setMode('draw');
                } else {
                  alert('This template does not have an image available.');
                }
              }}
              className={`group bg-white rounded-2xl overflow-hidden shadow-soft hover:shadow-float 
                         transform hover:-translate-y-1 transition-all text-left ${
                           !template.image ? 'opacity-60 cursor-not-allowed' : 'cursor-pointer'
                         }`}
              disabled={!template.image}
            >
              {/* Thumbnail */}
              <div className="aspect-square bg-gradient-to-br from-lavender-100 to-peach-100 
                              flex items-center justify-center overflow-hidden relative">
                {template.thumbnail ? (
                  <img 
                    src={template.thumbnail} 
                    alt={template.title}
                    className="w-full h-full object-cover group-hover:scale-110 transition-transform"
                    onError={(e) => {
                      e.target.style.display = 'none';
                    }}
                  />
                ) : (
                  <div className="text-4xl">
                    {template.category === 'Animals' ? '🐱' :
                     template.category === 'Nature' ? '🌸' :
                     template.category === 'Objects' ? '🏠' : '⭐'}
                  </div>
                )}
                {!template.image && (
                  <div className="absolute inset-0 bg-black/50 flex items-center justify-center">
                    <span className="text-white text-xs font-semibold">No Image</span>
                  </div>
                )}
              </div>
              
              {/* Info */}
              <div className="p-3">
                <h4 className="font-bold text-gray-800 truncate group-hover:text-lavender-600 transition-colors">
                  {template.title}
                </h4>
                <p className="text-xs text-gray-500">{template.category}</p>
              </div>
            </button>
          ))}
        </div>

        {filteredTemplates.length === 0 && (
          <div className="text-center py-12">
            <div className="w-20 h-20 mx-auto mb-4 bg-lavender-100 rounded-full flex items-center justify-center">
              <Image className="w-10 h-10 text-lavender-300" />
            </div>
            <h3 className="text-xl font-bold text-gray-800 mb-2">No templates yet</h3>
            <p className="text-gray-600">
              More coloring pages coming soon!
            </p>
          </div>
        )}

        {/* My Drawings Section (placeholder) */}
        <div className="mt-16">
          <h2 className="text-2xl font-display font-bold text-gray-800 mb-6">
            My Drawings 📁
          </h2>
          <div className="bg-lavender-50 rounded-3xl p-8 text-center">
            <div className="w-16 h-16 mx-auto mb-4 bg-lavender-100 rounded-full flex items-center justify-center">
              <Palette className="w-8 h-8 text-lavender-400" />
            </div>
            <p className="text-gray-600 mb-4">
              Your saved drawings will appear here
            </p>
            <Button onClick={() => setMode('freehand')}>
              Create Your First Drawing
            </Button>
          </div>
        </div>
      </div>
    </AppLayout>
  );
}

