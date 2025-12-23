import React from 'react';
import { Head } from '@inertiajs/react';
import { BarChart3, Users, BookOpen, CreditCard, TrendingUp, Activity } from 'lucide-react';
import AdminLayout from '../../../Layouts/AdminLayout';

export default function AdminAnalyticsIndex({ stats = {}, recentStories = [], recentUsers = [], googleAnalyticsId = '' }) {
  return (
    <AdminLayout>
      <Head title="Analytics - Admin" />
      
      <div className="space-y-6">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Analytics Dashboard</h1>
          <p className="text-gray-500">View platform analytics and insights</p>
        </div>

        {/* Stats Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6">
            <div className="flex items-center justify-between mb-4">
              <div className="p-3 bg-blue-100 rounded-xl">
                <Users className="w-6 h-6 text-blue-600" />
              </div>
              <TrendingUp className="w-5 h-5 text-green-500" />
            </div>
            <h3 className="text-2xl font-bold text-gray-900">{stats.total_users || 0}</h3>
            <p className="text-sm text-gray-500">Total Users</p>
          </div>

          <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6">
            <div className="flex items-center justify-between mb-4">
              <div className="p-3 bg-purple-100 rounded-xl">
                <BookOpen className="w-6 h-6 text-purple-600" />
              </div>
              <TrendingUp className="w-5 h-5 text-green-500" />
            </div>
            <h3 className="text-2xl font-bold text-gray-900">{stats.total_stories || 0}</h3>
            <p className="text-sm text-gray-500">Total Stories</p>
            <p className="text-xs text-gray-400 mt-1">{stats.published_stories || 0} published</p>
          </div>

          <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6">
            <div className="flex items-center justify-between mb-4">
              <div className="p-3 bg-yellow-100 rounded-xl">
                <CreditCard className="w-6 h-6 text-yellow-600" />
              </div>
              <TrendingUp className="w-5 h-5 text-green-500" />
            </div>
            <h3 className="text-2xl font-bold text-gray-900">{stats.active_subscriptions || 0}</h3>
            <p className="text-sm text-gray-500">Active Subscriptions</p>
            <p className="text-xs text-gray-400 mt-1">{stats.premium_subscriptions || 0} premium</p>
          </div>
        </div>

        {/* Google Analytics Integration */}
        {googleAnalyticsId && (
          <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6">
            <h2 className="text-xl font-semibold text-gray-900 mb-4">Google Analytics</h2>
            <div className="bg-gray-50 rounded-xl p-8 text-center">
              <Activity className="w-12 h-12 text-gray-400 mx-auto mb-4" />
              <p className="text-gray-600 mb-2">Google Analytics ID: {googleAnalyticsId}</p>
              <p className="text-sm text-gray-500">
                To view detailed analytics, visit{' '}
                <a href="https://analytics.google.com" target="_blank" rel="noopener noreferrer" className="text-lavender-600 hover:underline">
                  Google Analytics
                </a>
              </p>
            </div>
          </div>
        )}

        {/* Recent Activity */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6">
            <h2 className="text-xl font-semibold text-gray-900 mb-4">Recent Stories</h2>
            {recentStories.length > 0 ? (
              <div className="space-y-3">
                {recentStories.map(story => (
                  <div key={story.id} className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                    <div>
                      <p className="font-medium text-gray-900">{story.title}</p>
                      <p className="text-sm text-gray-500">
                        {new Date(story.created_at).toLocaleDateString()}
                      </p>
                    </div>
                    <span className={`px-2 py-1 rounded-full text-xs ${
                      story.is_published ? 'bg-mint-100 text-mint-700' : 'bg-gray-100 text-gray-600'
                    }`}>
                      {story.is_published ? 'Published' : 'Draft'}
                    </span>
                  </div>
                ))}
              </div>
            ) : (
              <p className="text-gray-500 text-center py-8">No recent stories</p>
            )}
          </div>

          <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6">
            <h2 className="text-xl font-semibold text-gray-900 mb-4">Recent Users</h2>
            {recentUsers.length > 0 ? (
              <div className="space-y-3">
                {recentUsers.map(user => (
                  <div key={user.id} className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                    <div>
                      <p className="font-medium text-gray-900">{user.name}</p>
                      <p className="text-sm text-gray-500">{user.email}</p>
                    </div>
                    <p className="text-sm text-gray-500">
                      {new Date(user.created_at).toLocaleDateString()}
                    </p>
                  </div>
                ))}
              </div>
            ) : (
              <p className="text-gray-500 text-center py-8">No recent users</p>
            )}
          </div>
        </div>
      </div>
    </AdminLayout>
  );
}
