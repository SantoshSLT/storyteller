import React from 'react';
import { Head, Link } from '@inertiajs/react';
import { 
  BookOpen, Users, CreditCard, TrendingUp, 
  Eye, Play, Star, ArrowUpRight 
} from 'lucide-react';
import AdminLayout from '../../Layouts/AdminLayout';

const StatCard = ({ title, value, change, icon: Icon, color }) => (
  <div className="bg-white rounded-2xl p-6 shadow-sm border border-gray-100">
    <div className="flex items-start justify-between">
      <div>
        <p className="text-sm text-gray-500 mb-1">{title}</p>
        <p className="text-3xl font-bold text-gray-900">{value}</p>
        {change && (
          <p className={`text-sm mt-2 flex items-center gap-1 ${change > 0 ? 'text-green-600' : 'text-red-600'}`}>
            <TrendingUp className={`w-4 h-4 ${change < 0 ? 'rotate-180' : ''}`} />
            {Math.abs(change)}% from last week
          </p>
        )}
      </div>
      <div className={`w-12 h-12 rounded-xl ${color} flex items-center justify-center`}>
        <Icon className="w-6 h-6 text-white" />
      </div>
    </div>
  </div>
);

const RecentStory = ({ story }) => (
  <div className="flex items-center gap-4 p-4 hover:bg-gray-50 rounded-xl transition-colors">
    <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-lavender-100 to-peach-100 flex items-center justify-center">
      <BookOpen className="w-6 h-6 text-lavender-500" />
    </div>
    <div className="flex-1 min-w-0">
      <p className="font-medium text-gray-900 truncate">{story.title}</p>
      <p className="text-sm text-gray-500">{story.views} views</p>
    </div>
    <div className="flex items-center gap-1 text-sm text-gray-500">
      <Play className="w-4 h-4" />
      {story.plays}
    </div>
  </div>
);

export default function AdminDashboard({ stats = {} }) {
  // Sample data
  const sampleStats = {
    totalStories: stats.totalStories || 156,
    totalUsers: stats.totalUsers || 2847,
    premiumUsers: stats.premiumUsers || 342,
    weeklyPlays: stats.weeklyPlays || 12543,
    storiesChange: 12,
    usersChange: 8,
    premiumChange: 15,
    playsChange: 23,
  };

  const recentStories = [
    { id: 1, title: 'The Kind Elephant', views: 1234, plays: 567 },
    { id: 2, title: 'The Magical Garden', views: 987, plays: 432 },
    { id: 3, title: 'The Brave Little Mouse', views: 876, plays: 321 },
    { id: 4, title: 'The Rainbow Bridge', views: 654, plays: 234 },
  ];

  return (
    <AdminLayout>
      <Head title="Dashboard - Admin" />

      <div className="space-y-6">
        {/* Header */}
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Dashboard</h1>
          <p className="text-gray-500">Welcome back! Here's what's happening.</p>
        </div>

        {/* Stats Grid */}
        <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-6">
          <StatCard
            title="Total Stories"
            value={sampleStats.totalStories}
            change={sampleStats.storiesChange}
            icon={BookOpen}
            color="bg-gradient-to-br from-lavender-500 to-lavender-600"
          />
          <StatCard
            title="Total Users"
            value={sampleStats.totalUsers.toLocaleString()}
            change={sampleStats.usersChange}
            icon={Users}
            color="bg-gradient-to-br from-mint-500 to-mint-600"
          />
          <StatCard
            title="Premium Subscribers"
            value={sampleStats.premiumUsers}
            change={sampleStats.premiumChange}
            icon={CreditCard}
            color="bg-gradient-to-br from-sunshine-500 to-sunshine-600"
          />
          <StatCard
            title="Weekly Plays"
            value={sampleStats.weeklyPlays.toLocaleString()}
            change={sampleStats.playsChange}
            icon={Play}
            color="bg-gradient-to-br from-peach-500 to-coral-500"
          />
        </div>

        {/* Content Grid */}
        <div className="grid lg:grid-cols-2 gap-6">
          {/* Top Stories */}
          <div className="bg-white rounded-2xl shadow-sm border border-gray-100">
            <div className="flex items-center justify-between p-6 border-b border-gray-100">
              <h2 className="font-bold text-gray-900">Top Stories This Week</h2>
              <Link 
                href="/admin/stories"
                className="text-sm text-lavender-600 hover:text-lavender-700 flex items-center gap-1"
              >
                View All <ArrowUpRight className="w-4 h-4" />
              </Link>
            </div>
            <div className="divide-y divide-gray-50">
              {recentStories.map(story => (
                <RecentStory key={story.id} story={story} />
              ))}
            </div>
          </div>

          {/* Recent Activity */}
          <div className="bg-white rounded-2xl shadow-sm border border-gray-100">
            <div className="flex items-center justify-between p-6 border-b border-gray-100">
              <h2 className="font-bold text-gray-900">Recent Activity</h2>
            </div>
            <div className="p-6 space-y-4">
              {[
                { action: 'New user registered', time: '5 minutes ago', icon: Users },
                { action: 'Story "The Kind Elephant" was played', time: '12 minutes ago', icon: Play },
                { action: 'New premium subscription', time: '1 hour ago', icon: Star },
                { action: 'Drawing shared via WhatsApp', time: '2 hours ago', icon: Eye },
              ].map((activity, idx) => (
                <div key={idx} className="flex items-center gap-4">
                  <div className="w-10 h-10 rounded-full bg-gray-100 flex items-center justify-center">
                    <activity.icon className="w-5 h-5 text-gray-500" />
                  </div>
                  <div className="flex-1">
                    <p className="text-sm text-gray-900">{activity.action}</p>
                    <p className="text-xs text-gray-500">{activity.time}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Quick Actions */}
        <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6">
          <h2 className="font-bold text-gray-900 mb-4">Quick Actions</h2>
          <div className="flex flex-wrap gap-3">
            <Link
              href="/admin/stories/create"
              className="px-4 py-2 bg-lavender-100 text-lavender-700 rounded-xl font-medium hover:bg-lavender-200 transition-colors"
            >
              + Add New Story
            </Link>
            <Link
              href="/admin/quizzes/create"
              className="px-4 py-2 bg-mint-100 text-mint-700 rounded-xl font-medium hover:bg-mint-200 transition-colors"
            >
              + Create Quiz
            </Link>
            <Link
              href="/admin/drawings/create"
              className="px-4 py-2 bg-peach-100 text-peach-700 rounded-xl font-medium hover:bg-peach-200 transition-colors"
            >
              + Upload Template
            </Link>
          </div>
        </div>
      </div>
    </AdminLayout>
  );
}

