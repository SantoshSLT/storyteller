import React, { useState, useEffect } from 'react';
import { Head, Link, useForm } from '@inertiajs/react';
import { ArrowLeft, Upload, X, Save, Eye } from 'lucide-react';
import AdminLayout from '../../../Layouts/AdminLayout';
import Button from '../../../Components/Button';

const languages = [
  { code: 'en', name: 'English' },
  { code: 'ta', name: 'Tamil' },
  { code: 'hi', name: 'Hindi' },
  { code: 'mr', name: 'Marathi' },
  { code: 'kn', name: 'Kannada' },
  { code: 'ml', name: 'Malayalam' },
  { code: 'de', name: 'German' },
  { code: 'fr', name: 'French' },
  { code: 'pl', name: 'Polish' },
  { code: 'ms', name: 'Malay' },
  { code: 'zh', name: 'Chinese' },
  { code: 'ko', name: 'Korean' },
  { code: 'ru', name: 'Russian' },
  { code: 'fil', name: 'Filipino/Tagalog' },
];

const categories = [
  { value: 'bedtime', label: 'Bedtime' },
  { value: 'moral', label: 'Moral' },
  { value: 'fairy', label: 'Fairy Tale' },
  { value: 'myth', label: 'Myth' },
  { value: 'motivational', label: 'Motivational' },
  { value: 'fable', label: 'Fable' },
  { value: 'grandma', label: "Grandma's Tales" },
];

export default function AdminStoriesEdit({ story }) {
  const { data, setData, put, processing, errors } = useForm({
    title: story?.title || '',
    description: story?.description || '',
    text: story?.text || '',
    language_code: story?.language_code || 'en',
    age_min: story?.age_min || 2,
    age_max: story?.age_max || 10,
    category: story?.category || 'moral',
    tags: story?.tags || [],
    author: story?.author || '',
    is_published: story?.is_published || false,
    is_premium: story?.is_premium || false,
    thumbnail: null,
    images: [],
  });

  const [tagInput, setTagInput] = useState('');
  const [thumbnailPreview, setThumbnailPreview] = useState(story?.thumbnail_url || story?.thumbnail_path || null);
  // Use existing_images if available, otherwise fall back to images
  const [imagePreviews, setImagePreviews] = useState(story?.existing_images || story?.images || []);

  useEffect(() => {
    if (story) {
      setData({
        title: story.title || '',
        description: story.description || '',
        text: story.text || '',
        language_code: story.language_code || 'en',
        age_min: story.age_min || 2,
        age_max: story.age_max || 10,
        category: story.category || 'moral',
        tags: story.tags || [],
        author: story.author || '',
        is_published: story.is_published || false,
        is_premium: story.is_premium || false,
        thumbnail: null,
        images: [],
      });
      // Set thumbnail preview - try both thumbnail_url and thumbnail_path
      setThumbnailPreview(story.thumbnail_url || story.thumbnail_path || null);
      // Set image previews - use existing_images if available, otherwise images
      const existingImages = Array.isArray(story.existing_images) 
        ? story.existing_images 
        : (Array.isArray(story.images) ? story.images : []);
      setImagePreviews(existingImages);
    }
  }, [story]);

  const handleThumbnailChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      setData('thumbnail', file);
      const reader = new FileReader();
      reader.onloadend = () => {
        setThumbnailPreview(reader.result);
      };
      reader.readAsDataURL(file);
    }
  };

  const handleImagesChange = (e) => {
    const files = Array.from(e.target.files);
    if (files.length > 3) {
      alert('You can only upload up to 3 images');
      return;
    }
    
    setData('images', files);
    const readers = files.map(file => {
      const reader = new FileReader();
      reader.onloadend = () => {
        setImagePreviews(prev => [...prev, reader.result]);
      };
      reader.readAsDataURL(file);
      return reader;
    });
  };

  const removeImage = (index) => {
    const newImages = [...data.images];
    newImages.splice(index, 1);
    setData('images', newImages);
    const newPreviews = [...imagePreviews];
    newPreviews.splice(index, 1);
    setImagePreviews(newPreviews);
  };

  const addTag = () => {
    if (tagInput.trim() && !data.tags.includes(tagInput.trim())) {
      setData('tags', [...data.tags, tagInput.trim()]);
      setTagInput('');
    }
  };

  const removeTag = (tag) => {
    setData('tags', data.tags.filter(t => t !== tag));
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    put(`/admin/stories/${story.id}`, {
      forceFormData: true,
      onSuccess: () => {
        // Success handled by redirect
      },
    });
  };

  if (!story) {
    return (
      <AdminLayout>
        <Head title="Story Not Found - Admin" />
        <div className="text-center py-12">
          <p className="text-gray-500">Story not found</p>
          <Link href="/admin/stories">
            <Button className="mt-4">Back to Stories</Button>
          </Link>
        </div>
      </AdminLayout>
    );
  }

  return (
    <AdminLayout>
      <Head title={`Edit ${story.title} - Admin`} />

      <div className="max-w-5xl mx-auto space-y-6">
        {/* Header */}
        <div className="flex items-center justify-between">
          <div>
            <Link
              href="/admin/stories"
              className="inline-flex items-center gap-2 text-gray-600 hover:text-gray-800 mb-2"
            >
              <ArrowLeft className="w-4 h-4" />
              Back to Stories
            </Link>
            <h1 className="text-3xl font-bold text-gray-900">Edit Story</h1>
            <p className="text-gray-500">Update story details</p>
          </div>
        </div>

        <form onSubmit={handleSubmit} className="space-y-6">
          {/* Basic Information */}
          <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6">
            <h2 className="text-xl font-semibold text-gray-900 mb-4">Basic Information</h2>
            
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Title <span className="text-red-500">*</span>
                </label>
                <input
                  type="text"
                  value={data.title}
                  onChange={(e) => setData('title', e.target.value)}
                  className="w-full px-4 py-2 border border-gray-300 rounded-xl focus:border-lavender-400 focus:ring-2 focus:ring-lavender-100"
                  placeholder="Enter story title"
                  required
                />
                {errors.title && <p className="mt-1 text-sm text-red-600">{errors.title}</p>}
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Description
                </label>
                <textarea
                  value={data.description}
                  onChange={(e) => setData('description', e.target.value)}
                  rows={3}
                  className="w-full px-4 py-2 border border-gray-300 rounded-xl focus:border-lavender-400 focus:ring-2 focus:ring-lavender-100"
                  placeholder="Brief description of the story"
                />
                {errors.description && <p className="mt-1 text-sm text-red-600">{errors.description}</p>}
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Language <span className="text-red-500">*</span>
                  </label>
                  <select
                    value={data.language_code}
                    onChange={(e) => setData('language_code', e.target.value)}
                    className="w-full px-4 py-2 border border-gray-300 rounded-xl focus:border-lavender-400 focus:ring-2 focus:ring-lavender-100"
                    required
                  >
                    {languages.map(lang => (
                      <option key={lang.code} value={lang.code}>{lang.name}</option>
                    ))}
                  </select>
                  {errors.language_code && <p className="mt-1 text-sm text-red-600">{errors.language_code}</p>}
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Category <span className="text-red-500">*</span>
                  </label>
                  <select
                    value={data.category}
                    onChange={(e) => setData('category', e.target.value)}
                    className="w-full px-4 py-2 border border-gray-300 rounded-xl focus:border-lavender-400 focus:ring-2 focus:ring-lavender-100"
                    required
                  >
                    {categories.map(cat => (
                      <option key={cat.value} value={cat.value}>{cat.label}</option>
                    ))}
                  </select>
                  {errors.category && <p className="mt-1 text-sm text-red-600">{errors.category}</p>}
                </div>
              </div>

              <div className="grid grid-cols-3 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Min Age <span className="text-red-500">*</span>
                  </label>
                  <input
                    type="number"
                    min="2"
                    max="10"
                    value={data.age_min}
                    onChange={(e) => setData('age_min', parseInt(e.target.value))}
                    className="w-full px-4 py-2 border border-gray-300 rounded-xl focus:border-lavender-400 focus:ring-2 focus:ring-lavender-100"
                    required
                  />
                  {errors.age_min && <p className="mt-1 text-sm text-red-600">{errors.age_min}</p>}
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Max Age <span className="text-red-500">*</span>
                  </label>
                  <input
                    type="number"
                    min="2"
                    max="12"
                    value={data.age_max}
                    onChange={(e) => setData('age_max', parseInt(e.target.value))}
                    className="w-full px-4 py-2 border border-gray-300 rounded-xl focus:border-lavender-400 focus:ring-2 focus:ring-lavender-100"
                    required
                  />
                  {errors.age_max && <p className="mt-1 text-sm text-red-600">{errors.age_max}</p>}
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Author
                  </label>
                  <input
                    type="text"
                    value={data.author}
                    onChange={(e) => setData('author', e.target.value)}
                    className="w-full px-4 py-2 border border-gray-300 rounded-xl focus:border-lavender-400 focus:ring-2 focus:ring-lavender-100"
                    placeholder="Story author"
                  />
                  {errors.author && <p className="mt-1 text-sm text-red-600">{errors.author}</p>}
                </div>
              </div>
            </div>
          </div>

          {/* Story Content */}
          <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6">
            <h2 className="text-xl font-semibold text-gray-900 mb-4">Story Content</h2>
            
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Story Text <span className="text-red-500">*</span>
              </label>
              <textarea
                value={data.text}
                onChange={(e) => setData('text', e.target.value)}
                rows={15}
                className="w-full px-4 py-2 border border-gray-300 rounded-xl focus:border-lavender-400 focus:ring-2 focus:ring-lavender-100 font-mono text-sm"
                placeholder="Enter the full story text here..."
                required
              />
              <p className="mt-1 text-xs text-gray-500">
                Word count: {data.text.split(/\s+/).filter(Boolean).length} words
              </p>
              {errors.text && <p className="mt-1 text-sm text-red-600">{errors.text}</p>}
            </div>
          </div>

          {/* Media */}
          <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6">
            <h2 className="text-xl font-semibold text-gray-900 mb-4">Media</h2>
            
            <div className="space-y-6">
              {/* Thumbnail */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Thumbnail Image {thumbnailPreview && <span className="text-gray-500 text-xs">(Current image will be replaced)</span>}
                </label>
                <div className="flex items-start gap-4">
                  <div className="flex-1">
                    <label className="flex flex-col items-center justify-center w-full h-32 border-2 border-gray-300 border-dashed rounded-xl cursor-pointer hover:bg-gray-50">
                      <div className="flex flex-col items-center justify-center pt-5 pb-6">
                        <Upload className="w-8 h-8 mb-2 text-gray-400" />
                        <p className="mb-2 text-sm text-gray-500">
                          <span className="font-semibold">Click to upload</span> or drag and drop
                        </p>
                        <p className="text-xs text-gray-500">PNG, JPG, GIF up to 5MB</p>
                      </div>
                      <input
                        type="file"
                        className="hidden"
                        accept="image/*"
                        onChange={handleThumbnailChange}
                      />
                    </label>
                  </div>
                  {thumbnailPreview && (
                    <div className="relative w-32 h-32 rounded-xl overflow-hidden border-2 border-gray-200">
                      <img src={thumbnailPreview} alt="Thumbnail preview" className="w-full h-full object-cover" />
                      <button
                        type="button"
                        onClick={() => {
                          setData('thumbnail', null);
                          setThumbnailPreview(null);
                        }}
                        className="absolute top-1 right-1 p-1 bg-red-500 text-white rounded-full hover:bg-red-600"
                      >
                        <X className="w-4 h-4" />
                      </button>
                    </div>
                  )}
                </div>
                {errors.thumbnail && <p className="mt-1 text-sm text-red-600">{errors.thumbnail}</p>}
              </div>

              {/* Story Images */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Story Images (up to 3) {imagePreviews.length > 0 && <span className="text-gray-500 text-xs">(Current images will be replaced)</span>}
                </label>
                <label className="flex flex-col items-center justify-center w-full h-32 border-2 border-gray-300 border-dashed rounded-xl cursor-pointer hover:bg-gray-50">
                  <div className="flex flex-col items-center justify-center pt-5 pb-6">
                    <Upload className="w-8 h-8 mb-2 text-gray-400" />
                    <p className="mb-2 text-sm text-gray-500">
                      <span className="font-semibold">Click to upload</span> images
                    </p>
                    <p className="text-xs text-gray-500">PNG, JPG, GIF up to 5MB each</p>
                  </div>
                  <input
                    type="file"
                    className="hidden"
                    accept="image/*"
                    multiple
                    onChange={handleImagesChange}
                  />
                </label>
                {imagePreviews.length > 0 && (
                  <div className="grid grid-cols-3 gap-4 mt-4">
                    {imagePreviews.map((preview, index) => (
                      <div key={index} className="relative aspect-video rounded-xl overflow-hidden border-2 border-gray-200">
                        <img src={preview} alt={`Preview ${index + 1}`} className="w-full h-full object-cover" />
                        <button
                          type="button"
                          onClick={() => removeImage(index)}
                          className="absolute top-1 right-1 p-1 bg-red-500 text-white rounded-full hover:bg-red-600"
                        >
                          <X className="w-4 h-4" />
                        </button>
                      </div>
                    ))}
                  </div>
                )}
                {errors.images && <p className="mt-1 text-sm text-red-600">{errors.images}</p>}
              </div>
            </div>
          </div>

          {/* Tags */}
          <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6">
            <h2 className="text-xl font-semibold text-gray-900 mb-4">Tags</h2>
            
            <div className="flex flex-wrap gap-2 mb-4">
              {data.tags.map((tag, index) => (
                <span
                  key={index}
                  className="inline-flex items-center gap-2 px-3 py-1 bg-lavender-100 text-lavender-700 rounded-full text-sm"
                >
                  {tag}
                  <button
                    type="button"
                    onClick={() => removeTag(tag)}
                    className="hover:text-lavender-900"
                  >
                    <X className="w-3 h-3" />
                  </button>
                </span>
              ))}
            </div>
            
            <div className="flex gap-2">
              <input
                type="text"
                value={tagInput}
                onChange={(e) => setTagInput(e.target.value)}
                onKeyPress={(e) => e.key === 'Enter' && (e.preventDefault(), addTag())}
                className="flex-1 px-4 py-2 border border-gray-300 rounded-xl focus:border-lavender-400 focus:ring-2 focus:ring-lavender-100"
                placeholder="Add a tag and press Enter"
              />
              <Button type="button" onClick={addTag} variant="secondary">
                Add Tag
              </Button>
            </div>
          </div>

          {/* Settings */}
          <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6">
            <h2 className="text-xl font-semibold text-gray-900 mb-4">Settings</h2>
            
            <div className="space-y-4">
              <label className="flex items-center gap-3 cursor-pointer">
                <input
                  type="checkbox"
                  checked={data.is_published}
                  onChange={(e) => setData('is_published', e.target.checked)}
                  className="w-5 h-5 rounded border-gray-300 text-lavender-600 focus:ring-lavender-400"
                />
                <span className="text-sm font-medium text-gray-700">Publish immediately</span>
              </label>

              <label className="flex items-center gap-3 cursor-pointer">
                <input
                  type="checkbox"
                  checked={data.is_premium}
                  onChange={(e) => setData('is_premium', e.target.checked)}
                  className="w-5 h-5 rounded border-gray-300 text-lavender-600 focus:ring-lavender-400"
                />
                <span className="text-sm font-medium text-gray-700">Premium content (requires subscription)</span>
              </label>
            </div>
          </div>

          {/* Actions */}
          <div className="flex items-center justify-end gap-4">
            <Link href="/admin/stories">
              <Button type="button" variant="secondary">
                Cancel
              </Button>
            </Link>
            <Button type="submit" icon={Save} loading={processing}>
              Update Story
            </Button>
          </div>
        </form>
      </div>
    </AdminLayout>
  );
}

