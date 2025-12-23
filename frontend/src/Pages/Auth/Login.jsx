import React, { useState } from 'react';
import { Link, Head, useForm } from '@inertiajs/react';
import { Mail, Lock, Eye, EyeOff, LogIn, Sparkles } from 'lucide-react';
import Mascot from '../../Components/Mascot';
import Button from '../../Components/Button';

export default function Login() {
  const [showPassword, setShowPassword] = useState(false);

  const { data, setData, post, processing, errors } = useForm({
    email: '',
    password: '',
    remember: false,
  });

  const handleSubmit = (e) => {
    e.preventDefault();
    post('/login');
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-lavender-50 via-peach-50 to-mint-50 flex flex-col">
      <Head title="Login - Story Teller" />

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
      <main className="relative z-10 flex-1 flex items-center justify-center p-4">
        <div className="w-full max-w-md">
          {/* Card */}
          <div className="bg-white/90 backdrop-blur-lg rounded-4xl shadow-float p-8 border border-white/50">
            {/* Mascot */}
            <div className="flex justify-center -mt-20 mb-4">
              <div className="relative">
                <div className="absolute inset-0 bg-gradient-to-br from-lavender-300 to-bubblegum-300 rounded-full blur-xl opacity-50" />
                <Mascot expression="happy" className="w-24 h-24 relative z-10" />
              </div>
            </div>

            {/* Title */}
            <div className="text-center mb-8">
              <h1 className="text-3xl font-display font-bold text-gray-800 mb-2">
                Welcome Back! 
              </h1>
              <p className="text-gray-600">
                Sign in to continue your magical journey
              </p>
            </div>

            {/* Form */}
            <form onSubmit={handleSubmit} className="space-y-5">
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
                    placeholder="••••••••"
                    required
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

              {/* Remember & Forgot */}
              <div className="flex items-center justify-between">
                <label className="flex items-center gap-2 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={data.remember}
                    onChange={(e) => setData('remember', e.target.checked)}
                    className="w-5 h-5 rounded-md border-2 border-lavender-300 text-lavender-600 
                               focus:ring-lavender-400 cursor-pointer"
                  />
                  <span className="text-sm text-gray-600">Remember me</span>
                </label>
                <Link href="/forgot-password" className="text-sm text-lavender-600 hover:text-lavender-700 font-medium">
                  Forgot password?
                </Link>
              </div>

              {/* Submit */}
              <Button
                type="submit"
                fullWidth
                size="lg"
                icon={LogIn}
                loading={processing}
              >
                Sign In
              </Button>
            </form>

            {/* Divider */}
            <div className="relative my-8">
              <div className="absolute inset-0 flex items-center">
                <div className="w-full border-t border-gray-200" />
              </div>
              <div className="relative flex justify-center">
                <span className="px-4 bg-white text-sm text-gray-500">
                  New to Story Teller?
                </span>
              </div>
            </div>

            {/* Register Link */}
            <Link
              href="/register"
              className="flex items-center justify-center gap-2 w-full px-6 py-4 
                         border-2 border-lavender-200 rounded-2xl font-semibold text-lavender-700
                         hover:bg-lavender-50 hover:border-lavender-300 transition-all"
            >
              <Sparkles className="w-5 h-5" />
              Create an Account
            </Link>
          </div>

          {/* Footer note */}
          <p className="text-center text-sm text-gray-500 mt-6">
            By signing in, you agree to our{' '}
            <Link href="/terms" className="text-lavender-600 hover:underline">Terms</Link>
            {' '}and{' '}
            <Link href="/privacy" className="text-lavender-600 hover:underline">Privacy Policy</Link>
          </p>
        </div>
      </main>
    </div>
  );
}

