import React, { useState } from 'react';
import { Link, Head, useForm } from '@inertiajs/react';
import { Mail, Lock, Eye, EyeOff, User, Baby, Calendar, UserPlus, Check, ArrowRight, ArrowLeft } from 'lucide-react';
import Mascot from '../../Components/Mascot';
import Button from '../../Components/Button';

export default function Register() {
  const [step, setStep] = useState(1);
  const [showPassword, setShowPassword] = useState(false);

  const { data, setData, post, processing, errors, setError } = useForm({
    email: '',
    password: '',
    password_confirmation: '',
    children: [{ name: '', age: '' }],
  });

  const handleSubmit = (e) => {
    e.preventDefault();
    if (step === 1) {
      // Validate step 1
      if (!data.email || !data.password || !data.password_confirmation) {
        return;
      }
      if (data.password !== data.password_confirmation) {
        setError('password_confirmation', 'Passwords do not match');
        return;
      }
      if (data.password.length < 8) {
        setError('password', 'Password must be at least 8 characters');
        return;
      }
      setStep(2);
    } else {
      post('/register');
    }
  };

  const addChild = () => {
    if (data.children.length < 5) {
      setData('children', [...data.children, { name: '', age: '' }]);
    }
  };

  const removeChild = (index) => {
    if (data.children.length > 1) {
      setData('children', data.children.filter((_, i) => i !== index));
    }
  };

  const updateChild = (index, field, value) => {
    const updated = [...data.children];
    updated[index][field] = value;
    setData('children', updated);
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-lavender-50 via-peach-50 to-mint-50 flex flex-col">
      <Head title="Create Account - Story Teller" />

      {/* Decorative Elements */}
      <div className="fixed inset-0 overflow-hidden pointer-events-none">
        <div className="absolute top-20 left-10 w-40 h-40 bg-lavender-200/40 rounded-full blur-3xl" />
        <div className="absolute top-40 right-20 w-56 h-56 bg-peach-200/40 rounded-full blur-3xl" />
        <div className="absolute bottom-20 left-1/3 w-48 h-48 bg-mint-200/40 rounded-full blur-3xl" />
      </div>

      {/* Header */}
      <header className="relative z-10 p-4">
        <Link href="/" className="inline-flex items-center gap-2">
          <Mascot expression="happy" className="w-10 h-10" />
          <span className="text-xl font-display font-bold text-gradient-magic">
            Story Teller
          </span>
        </Link>
      </header>

      {/* Main Content */}
      <main className="relative z-10 flex-1 flex items-center justify-center p-4 py-8">
        <div className="w-full max-w-md">
          {/* Progress Steps */}
          <div className="flex items-center justify-center gap-4 mb-8">
            <div className={`flex items-center gap-2 ${step >= 1 ? 'text-lavender-600' : 'text-gray-400'}`}>
              <div className={`w-8 h-8 rounded-full flex items-center justify-center font-bold text-sm
                ${step >= 1 ? 'bg-lavender-500 text-white' : 'bg-gray-200'}`}>
                {step > 1 ? <Check className="w-4 h-4" /> : '1'}
              </div>
              <span className="font-medium text-sm hidden sm:inline">Account</span>
            </div>
            <div className={`w-12 h-0.5 ${step >= 2 ? 'bg-lavender-500' : 'bg-gray-200'}`} />
            <div className={`flex items-center gap-2 ${step >= 2 ? 'text-lavender-600' : 'text-gray-400'}`}>
              <div className={`w-8 h-8 rounded-full flex items-center justify-center font-bold text-sm
                ${step >= 2 ? 'bg-lavender-500 text-white' : 'bg-gray-200'}`}>
                2
              </div>
              <span className="font-medium text-sm hidden sm:inline">Children</span>
            </div>
          </div>

          {/* Card */}
          <div className="bg-white/90 backdrop-blur-lg rounded-4xl shadow-float p-8 border border-white/50">
            {/* Mascot */}
            <div className="flex justify-center -mt-20 mb-4">
              <div className="relative">
                <div className="absolute inset-0 bg-gradient-to-br from-lavender-300 to-bubblegum-300 rounded-full blur-xl opacity-50" />
                <Mascot expression="excited" className="w-24 h-24 relative z-10" />
              </div>
            </div>

            {/* Title */}
            <div className="text-center mb-8">
              <h1 className="text-3xl font-display font-bold text-gray-800 mb-2">
                {step === 1 ? 'Create Account ✨' : 'Add Your Children 👶'}
              </h1>
              <p className="text-gray-600">
                {step === 1 
                  ? 'Start your magical storytelling journey'
                  : 'Tell us about the little ones (optional)'}
              </p>
            </div>

            {/* Form */}
            <form onSubmit={handleSubmit} className="space-y-5">
              {step === 1 ? (
                <>
                  {/* Email */}
                  <div>
                    <label className="block text-sm font-semibold text-gray-700 mb-2">
                      Email Address
                    </label>
                    <div className="relative">
                      <Mail className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
                      <input
                        type="email"
                        value={data.email}
                        onChange={(e) => setData('email', e.target.value)}
                        className="input-magic pl-12"
                        placeholder="parent@example.com"
                        required
                      />
                    </div>
                    {errors.email && (
                      <p className="mt-1 text-sm text-coral-600">{errors.email}</p>
                    )}
                  </div>

                  {/* Password */}
                  <div>
                    <label className="block text-sm font-semibold text-gray-700 mb-2">
                      Password
                    </label>
                    <div className="relative">
                      <Lock className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
                      <input
                        type={showPassword ? 'text' : 'password'}
                        value={data.password}
                        onChange={(e) => setData('password', e.target.value)}
                        className="input-magic pl-12 pr-12"
                        placeholder="Min 8 characters"
                        required
                        minLength={8}
                      />
                      <button
                        type="button"
                        onClick={() => setShowPassword(!showPassword)}
                        className="absolute right-4 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600"
                      >
                        {showPassword ? <EyeOff className="w-5 h-5" /> : <Eye className="w-5 h-5" />}
                      </button>
                    </div>
                    {errors.password && (
                      <p className="mt-1 text-sm text-coral-600">{errors.password}</p>
                    )}
                  </div>

                  {/* Confirm Password */}
                  <div>
                    <label className="block text-sm font-semibold text-gray-700 mb-2">
                      Confirm Password
                    </label>
                    <div className="relative">
                      <Lock className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
                      <input
                        type={showPassword ? 'text' : 'password'}
                        value={data.password_confirmation}
                        onChange={(e) => setData('password_confirmation', e.target.value)}
                        className="input-magic pl-12"
                        placeholder="Repeat password"
                        required
                      />
                    </div>
                    {errors.password_confirmation && (
                      <p className="mt-1 text-sm text-coral-600">{errors.password_confirmation}</p>
                    )}
                  </div>

                  {/* Submit */}
                  <Button
                    type="submit"
                    fullWidth
                    size="lg"
                    icon={ArrowRight}
                    iconPosition="right"
                  >
                    Continue
                  </Button>
                </>
              ) : (
                <>
                  {/* Children List */}
                  <div className="space-y-4">
                    {data.children.map((child, index) => (
                      <div key={index} className="p-4 bg-lavender-50 rounded-2xl space-y-3">
                        <div className="flex items-center justify-between">
                          <span className="font-semibold text-lavender-700">
                            Child {index + 1}
                          </span>
                          {data.children.length > 1 && (
                            <button
                              type="button"
                              onClick={() => removeChild(index)}
                              className="text-sm text-coral-600 hover:text-coral-700"
                            >
                              Remove
                            </button>
                          )}
                        </div>
                        
                        <div className="grid grid-cols-2 gap-3">
                          <div>
                            <label className="block text-xs font-medium text-gray-600 mb-1">
                              Name (optional)
                            </label>
                            <div className="relative">
                              <Baby className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                              <input
                                type="text"
                                value={child.name}
                                onChange={(e) => updateChild(index, 'name', e.target.value)}
                                className="w-full pl-9 pr-3 py-2.5 bg-white rounded-xl border border-lavender-200 
                                           focus:border-lavender-400 focus:ring-2 focus:ring-lavender-100 text-sm"
                                placeholder="Name"
                              />
                            </div>
                          </div>
                          
                          <div>
                            <label className="block text-xs font-medium text-gray-600 mb-1">
                              Age (optional)
                            </label>
                            <div className="relative">
                              <Calendar className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                              <select
                                value={child.age}
                                onChange={(e) => updateChild(index, 'age', e.target.value)}
                                className="w-full pl-9 pr-3 py-2.5 bg-white rounded-xl border border-lavender-200 
                                           focus:border-lavender-400 focus:ring-2 focus:ring-lavender-100 text-sm appearance-none"
                              >
                                <option value="">Age</option>
                                <option value="2">2 years</option>
                                <option value="3">3 years</option>
                                <option value="4">4 years</option>
                                <option value="5">5 years</option>
                                <option value="6">6 years</option>
                                <option value="7">7 years</option>
                                <option value="8">8 years</option>
                                <option value="9">9 years</option>
                                <option value="10">10 years</option>
                              </select>
                            </div>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>

                  {/* Add Child Button */}
                  {data.children.length < 5 && (
                    <button
                      type="button"
                      onClick={addChild}
                      className="w-full py-3 border-2 border-dashed border-lavender-300 rounded-2xl 
                                 text-lavender-600 font-semibold hover:bg-lavender-50 transition-colors"
                    >
                      + Add Another Child
                    </button>
                  )}

                  {/* Buttons */}
                  <div className="flex gap-3 pt-4">
                    <Button
                      type="button"
                      variant="secondary"
                      onClick={() => setStep(1)}
                      icon={ArrowLeft}
                    >
                      Back
                    </Button>
                    <Button
                      type="submit"
                      fullWidth
                      size="lg"
                      icon={UserPlus}
                      loading={processing}
                    >
                      Create Account
                    </Button>
                  </div>

                  {/* Skip */}
                  <button
                    type="button"
                    onClick={() => {
                      setData('children', []);
                      post('/register');
                    }}
                    className="w-full text-center text-sm text-gray-500 hover:text-gray-700"
                  >
                    Skip this step
                  </button>
                </>
              )}
            </form>

            {/* Login Link */}
            {step === 1 && (
              <>
                <div className="relative my-8">
                  <div className="absolute inset-0 flex items-center">
                    <div className="w-full border-t border-gray-200" />
                  </div>
                  <div className="relative flex justify-center">
                    <span className="px-4 bg-white text-sm text-gray-500">
                      Already have an account?
                    </span>
                  </div>
                </div>

                <Link
                  href="/login"
                  className="flex items-center justify-center gap-2 w-full px-6 py-4 
                             border-2 border-lavender-200 rounded-2xl font-semibold text-lavender-700
                             hover:bg-lavender-50 hover:border-lavender-300 transition-all"
                >
                  Sign In
                </Link>
              </>
            )}
          </div>

          {/* Footer note */}
          <p className="text-center text-sm text-gray-500 mt-6">
            By creating an account, you agree to our{' '}
            <Link href="/terms" className="text-lavender-600 hover:underline">Terms</Link>
            {' '}and{' '}
            <Link href="/privacy" className="text-lavender-600 hover:underline">Privacy Policy</Link>
          </p>
        </div>
      </main>
    </div>
  );
}

