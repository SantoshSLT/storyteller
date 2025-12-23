import React, { useState } from 'react';
import { Head, Link, useForm } from '@inertiajs/react';
import { ArrowLeft, Upload, X, Save, Plus, Trash2 } from 'lucide-react';
import AdminLayout from '../../../Layouts/AdminLayout';
import Button from '../../../Components/Button';

const quizTypes = [
  { value: 'knowledge', label: 'Knowledge Quiz' },
  { value: 'trivia', label: 'Trivia' },
  { value: 'personality', label: 'Personality Test' },
  { value: 'diagnostic', label: 'Diagnostic' },
];

const categories = [
  { value: 'general', label: 'General' },
  { value: 'science', label: 'Science' },
  { value: 'math', label: 'Math' },
  { value: 'history', label: 'History' },
  { value: 'geography', label: 'Geography' },
  { value: 'animals', label: 'Animals' },
  { value: 'colors', label: 'Colors' },
  { value: 'shapes', label: 'Shapes' },
];

export default function AdminQuizzesCreate() {
  const { data, setData, post, processing, errors } = useForm({
    title: '',
    description: '',
    type: 'knowledge',
    category: 'general',
    age_min: 2,
    age_max: 10,
    questions: [],
    is_published: false,
    is_premium: false,
    time_limit_minutes: null,
    thumbnail: null,
  });

  const [thumbnailPreview, setThumbnailPreview] = useState(null);
  const [newQuestion, setNewQuestion] = useState({
    question: '',
    options: ['', '', '', ''],
    correct: 0,
  });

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

  const addQuestion = () => {
    if (!newQuestion.question.trim()) {
      alert('Please enter a question');
      return;
    }
    if (newQuestion.options.filter(o => o.trim()).length < 2) {
      alert('Please provide at least 2 options');
      return;
    }
    if (newQuestion.correct < 0 || newQuestion.correct >= newQuestion.options.length) {
      alert('Please select a valid correct answer');
      return;
    }

    setData('questions', [...data.questions, { ...newQuestion }]);
    setNewQuestion({
      question: '',
      options: ['', '', '', ''],
      correct: 0,
    });
  };

  const removeQuestion = (index) => {
    const newQuestions = [...data.questions];
    newQuestions.splice(index, 1);
    setData('questions', newQuestions);
  };

  const updateQuestion = (index, field, value) => {
    const newQuestions = [...data.questions];
    newQuestions[index][field] = value;
    setData('questions', newQuestions);
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (data.questions.length === 0) {
      alert('Please add at least one question');
      return;
    }
    post('/admin/quizzes', {
      forceFormData: true,
      onSuccess: () => {
        // Success handled by redirect
      },
    });
  };

  return (
    <AdminLayout>
      <Head title="Create Quiz - Admin" />

      <div className="max-w-5xl mx-auto space-y-6">
        {/* Header */}
        <div className="flex items-center justify-between">
          <div>
            <Link
              href="/admin/quizzes"
              className="inline-flex items-center gap-2 text-gray-600 hover:text-gray-800 mb-2"
            >
              <ArrowLeft className="w-4 h-4" />
              Back to Quizzes
            </Link>
            <h1 className="text-3xl font-bold text-gray-900">Create New Quiz</h1>
            <p className="text-gray-500">Add a new quiz to your library</p>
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
                  placeholder="Enter quiz title"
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
                  placeholder="Brief description of the quiz"
                />
                {errors.description && <p className="mt-1 text-sm text-red-600">{errors.description}</p>}
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Quiz Type <span className="text-red-500">*</span>
                  </label>
                  <select
                    value={data.type}
                    onChange={(e) => setData('type', e.target.value)}
                    className="w-full px-4 py-2 border border-gray-300 rounded-xl focus:border-lavender-400 focus:ring-2 focus:ring-lavender-100"
                    required
                  >
                    {quizTypes.map(type => (
                      <option key={type.value} value={type.value}>{type.label}</option>
                    ))}
                  </select>
                  {errors.type && <p className="mt-1 text-sm text-red-600">{errors.type}</p>}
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
                    Time Limit (minutes)
                  </label>
                  <input
                    type="number"
                    min="1"
                    value={data.time_limit_minutes || ''}
                    onChange={(e) => setData('time_limit_minutes', e.target.value ? parseInt(e.target.value) : null)}
                    className="w-full px-4 py-2 border border-gray-300 rounded-xl focus:border-lavender-400 focus:ring-2 focus:ring-lavender-100"
                    placeholder="Optional"
                  />
                  {errors.time_limit_minutes && <p className="mt-1 text-sm text-red-600">{errors.time_limit_minutes}</p>}
                </div>
              </div>
            </div>
          </div>

          {/* Thumbnail */}
          <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6">
            <h2 className="text-xl font-semibold text-gray-900 mb-4">Thumbnail Image</h2>
            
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

          {/* Questions */}
          <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6">
            <h2 className="text-xl font-semibold text-gray-900 mb-4">Questions</h2>
            
            {/* Existing Questions */}
            {data.questions.length > 0 && (
              <div className="space-y-4 mb-6">
                {data.questions.map((q, qIndex) => (
                  <div key={qIndex} className="border border-gray-200 rounded-xl p-4">
                    <div className="flex items-start justify-between mb-3">
                      <h4 className="font-semibold text-gray-800">Question {qIndex + 1}</h4>
                      <button
                        type="button"
                        onClick={() => removeQuestion(qIndex)}
                        className="p-1 text-red-500 hover:bg-red-50 rounded"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                    <input
                      type="text"
                      value={q.question}
                      onChange={(e) => updateQuestion(qIndex, 'question', e.target.value)}
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg mb-3"
                      placeholder="Enter question"
                    />
                    <div className="space-y-2">
                      {q.options.map((option, oIndex) => (
                        <div key={oIndex} className="flex items-center gap-2">
                          <input
                            type="radio"
                            name={`correct-${qIndex}`}
                            checked={q.correct === oIndex}
                            onChange={() => updateQuestion(qIndex, 'correct', oIndex)}
                            className="w-4 h-4"
                          />
                          <input
                            type="text"
                            value={option}
                            onChange={(e) => {
                              const newOptions = [...q.options];
                              newOptions[oIndex] = e.target.value;
                              updateQuestion(qIndex, 'options', newOptions);
                            }}
                            className="flex-1 px-3 py-2 border border-gray-300 rounded-lg"
                            placeholder={`Option ${oIndex + 1}`}
                          />
                        </div>
                      ))}
                    </div>
                  </div>
                ))}
              </div>
            )}

            {/* Add New Question Form */}
            <div className="border-2 border-dashed border-gray-300 rounded-xl p-4">
              <h3 className="font-semibold text-gray-800 mb-3">Add New Question</h3>
              <div className="space-y-3">
                <input
                  type="text"
                  value={newQuestion.question}
                  onChange={(e) => setNewQuestion({ ...newQuestion, question: e.target.value })}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg"
                  placeholder="Enter question"
                />
                <div className="space-y-2">
                  {newQuestion.options.map((option, index) => (
                    <div key={index} className="flex items-center gap-2">
                      <input
                        type="radio"
                        name="new-correct"
                        checked={newQuestion.correct === index}
                        onChange={() => setNewQuestion({ ...newQuestion, correct: index })}
                        className="w-4 h-4"
                      />
                      <input
                        type="text"
                        value={option}
                        onChange={(e) => {
                          const newOptions = [...newQuestion.options];
                          newOptions[index] = e.target.value;
                          setNewQuestion({ ...newQuestion, options: newOptions });
                        }}
                        className="flex-1 px-3 py-2 border border-gray-300 rounded-lg"
                        placeholder={`Option ${index + 1}`}
                      />
                    </div>
                  ))}
                </div>
                <Button type="button" onClick={addQuestion} icon={Plus} variant="secondary">
                  Add Question
                </Button>
              </div>
            </div>
            {errors.questions && <p className="mt-1 text-sm text-red-600">{errors.questions}</p>}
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
            <Link href="/admin/quizzes">
              <Button type="button" variant="secondary">
                Cancel
              </Button>
            </Link>
            <Button type="submit" icon={Save} loading={processing}>
              Create Quiz
            </Button>
          </div>
        </form>
      </div>
    </AdminLayout>
  );
}

