import React, { useState } from 'react';
import { Head, useForm } from '@inertiajs/react';
import { Settings, Save, Globe, Key, BarChart3, CreditCard } from 'lucide-react';
import AdminLayout from '../../../Layouts/AdminLayout';
import Button from '../../../Components/Button';

export default function AdminSettingsIndex({ settings = {} }) {
  const { data, setData, put, processing, errors } = useForm({
    site_name: settings.site_name || '',
    site_url: settings.site_url || '',
    google_analytics_id: settings.google_analytics_id || '',
    stripe_key: settings.stripe_key || '',
    stripe_secret: settings.stripe_secret || '',
  });

  const handleSubmit = (e) => {
    e.preventDefault();
    put('/admin/settings', {
      onSuccess: () => {
        // Success handled
      },
    });
  };

  return (
    <AdminLayout>
      <Head title="Settings - Admin" />
      
      <div className="space-y-6">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Platform Settings</h1>
          <p className="text-gray-500">Manage website settings and configuration</p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-6">
          {/* General Settings */}
          <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6">
            <div className="flex items-center gap-3 mb-4">
              <Globe className="w-5 h-5 text-gray-600" />
              <h2 className="text-xl font-semibold text-gray-900">General Settings</h2>
            </div>
            
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Site Name
                </label>
                <input
                  type="text"
                  value={data.site_name}
                  onChange={(e) => setData('site_name', e.target.value)}
                  className="w-full px-4 py-2 border border-gray-300 rounded-xl focus:border-lavender-400 focus:ring-2 focus:ring-lavender-100"
                />
                {errors.site_name && <p className="mt-1 text-sm text-red-600">{errors.site_name}</p>}
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Site URL
                </label>
                <input
                  type="url"
                  value={data.site_url}
                  onChange={(e) => setData('site_url', e.target.value)}
                  className="w-full px-4 py-2 border border-gray-300 rounded-xl focus:border-lavender-400 focus:ring-2 focus:ring-lavender-100"
                />
                {errors.site_url && <p className="mt-1 text-sm text-red-600">{errors.site_url}</p>}
              </div>
            </div>
          </div>

          {/* Google Analytics */}
          <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6">
            <div className="flex items-center gap-3 mb-4">
              <BarChart3 className="w-5 h-5 text-gray-600" />
              <h2 className="text-xl font-semibold text-gray-900">Google Analytics</h2>
            </div>
            
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Google Analytics ID
              </label>
              <input
                type="text"
                value={data.google_analytics_id}
                onChange={(e) => setData('google_analytics_id', e.target.value)}
                placeholder="G-XXXXXXXXXX"
                className="w-full px-4 py-2 border border-gray-300 rounded-xl focus:border-lavender-400 focus:ring-2 focus:ring-lavender-100"
              />
              <p className="mt-1 text-xs text-gray-500">
                Enter your Google Analytics tracking ID (e.g., G-XXXXXXXXXX)
              </p>
              {errors.google_analytics_id && <p className="mt-1 text-sm text-red-600">{errors.google_analytics_id}</p>}
            </div>
          </div>

          {/* Payment Settings */}
          <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6">
            <div className="flex items-center gap-3 mb-4">
              <CreditCard className="w-5 h-5 text-gray-600" />
              <h2 className="text-xl font-semibold text-gray-900">Payment Settings</h2>
            </div>
            
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Stripe Publishable Key
                </label>
                <input
                  type="text"
                  value={data.stripe_key}
                  onChange={(e) => setData('stripe_key', e.target.value)}
                  placeholder="pk_test_..."
                  className="w-full px-4 py-2 border border-gray-300 rounded-xl focus:border-lavender-400 focus:ring-2 focus:ring-lavender-100"
                />
                {errors.stripe_key && <p className="mt-1 text-sm text-red-600">{errors.stripe_key}</p>}
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Stripe Secret Key
                </label>
                <input
                  type="password"
                  value={data.stripe_secret}
                  onChange={(e) => setData('stripe_secret', e.target.value)}
                  placeholder="sk_test_..."
                  className="w-full px-4 py-2 border border-gray-300 rounded-xl focus:border-lavender-400 focus:ring-2 focus:ring-lavender-100"
                />
                <p className="mt-1 text-xs text-gray-500">
                  {settings.stripe_secret ? 'Secret key is set (hidden for security)' : 'Enter your Stripe secret key'}
                </p>
                {errors.stripe_secret && <p className="mt-1 text-sm text-red-600">{errors.stripe_secret}</p>}
              </div>
            </div>
          </div>

          {/* Actions */}
          <div className="flex items-center justify-end">
            <Button type="submit" icon={Save} loading={processing}>
              Save Settings
            </Button>
          </div>
        </form>
      </div>
    </AdminLayout>
  );
}
