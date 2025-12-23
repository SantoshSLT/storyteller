import React, { useState } from 'react';
import { Link, usePage } from '@inertiajs/react';
import { 
  LayoutDashboard, BookOpen, Upload, Users, CreditCard,
  Settings, Menu, X, LogOut, ChevronDown, Image, FileQuestion,
  Palette, BarChart3, Shield, Bell
} from 'lucide-react';

const SidebarLink = ({ href, icon: Icon, children, active, badge }) => (
  <Link
    href={href}
    className={`flex items-center gap-3 px-4 py-3 rounded-xl font-medium transition-all duration-200
      ${active 
        ? 'bg-lavender-100 text-lavender-700 shadow-sm' 
        : 'text-gray-600 hover:bg-gray-100 hover:text-gray-800'
      }`}
  >
    <Icon className="w-5 h-5" />
    <span className="flex-1">{children}</span>
    {badge && (
      <span className="px-2 py-0.5 text-xs font-bold bg-coral-500 text-white rounded-full">
        {badge}
      </span>
    )}
  </Link>
);

export default function AdminLayout({ children }) {
  const { auth } = usePage().props;
  const [sidebarOpen, setSidebarOpen] = useState(false);

  const currentPath = window.location.pathname;

  const navigation = [
    { name: 'Dashboard', href: '/admin', icon: LayoutDashboard },
    { name: 'Stories', href: '/admin/stories', icon: BookOpen },
    { name: 'Upload Story', href: '/admin/stories/create', icon: Upload },
    { name: 'Quizzes', href: '/admin/quizzes', icon: FileQuestion },
    { name: 'Drawing Templates', href: '/admin/drawings', icon: Palette },
    { name: 'Media Library', href: '/admin/media', icon: Image },
    { name: 'Users', href: '/admin/users', icon: Users },
    { name: 'Subscriptions', href: '/admin/subscriptions', icon: CreditCard },
    { name: 'Analytics', href: '/admin/analytics', icon: BarChart3 },
    { name: 'Moderation', href: '/admin/moderation', icon: Shield, badge: '3' },
    { name: 'Settings', href: '/admin/settings', icon: Settings },
  ];

  const isActive = (href) => {
    if (href === '/admin') {
      return currentPath === '/admin';
    }
    return currentPath.startsWith(href);
  };

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Desktop Sidebar */}
      <aside className="hidden lg:fixed lg:inset-y-0 lg:flex lg:w-64 lg:flex-col">
        <div className="flex flex-col flex-grow bg-white border-r border-gray-200 pt-5 pb-4 overflow-y-auto">
          {/* Logo */}
          <div className="flex items-center gap-3 px-6 mb-6">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-lavender-500 to-bubblegum-500 flex items-center justify-center">
              <span className="text-white font-bold text-xl">S</span>
            </div>
            <div>
              <h1 className="font-display font-bold text-lg text-gray-800">Story Teller</h1>
              <p className="text-xs text-gray-500">Admin Panel</p>
            </div>
          </div>

          {/* Navigation */}
          <nav className="flex-1 px-3 space-y-1">
            {navigation.map((item) => (
              <SidebarLink
                key={item.name}
                href={item.href}
                icon={item.icon}
                active={isActive(item.href)}
                badge={item.badge}
              >
                {item.name}
              </SidebarLink>
            ))}
          </nav>

          {/* User */}
          <div className="px-3 mt-6 pt-6 border-t border-gray-200">
            <div className="flex items-center gap-3 px-3 py-2">
              <div className="w-10 h-10 rounded-full bg-gradient-to-br from-lavender-400 to-bubblegum-400 flex items-center justify-center text-white font-bold">
                {auth?.user?.email?.[0]?.toUpperCase() || 'A'}
              </div>
              <div className="flex-1 min-w-0">
                <p className="text-sm font-medium text-gray-800 truncate">
                  {auth?.user?.email || 'Admin'}
                </p>
                <p className="text-xs text-gray-500">Super Admin</p>
              </div>
            </div>
            <Link
              href="/logout"
              method="post"
              as="button"
              className="w-full flex items-center gap-3 px-4 py-3 mt-2 text-red-600 hover:bg-red-50 rounded-xl transition-colors"
            >
              <LogOut className="w-5 h-5" />
              <span>Logout</span>
            </Link>
          </div>
        </div>
      </aside>

      {/* Mobile Header */}
      <div className="lg:hidden sticky top-0 z-50 flex items-center justify-between px-4 py-3 bg-white border-b border-gray-200">
        <div className="flex items-center gap-3">
          <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-lavender-500 to-bubblegum-500 flex items-center justify-center">
            <span className="text-white font-bold">S</span>
          </div>
          <span className="font-display font-bold text-gray-800">Admin</span>
        </div>

        <div className="flex items-center gap-2">
          <button className="p-2 rounded-lg hover:bg-gray-100 relative">
            <Bell className="w-5 h-5 text-gray-600" />
            <span className="absolute top-1 right-1 w-2 h-2 bg-coral-500 rounded-full" />
          </button>
          <button
            onClick={() => setSidebarOpen(true)}
            className="p-2 rounded-lg hover:bg-gray-100"
          >
            <Menu className="w-6 h-6 text-gray-600" />
          </button>
        </div>
      </div>

      {/* Mobile Sidebar */}
      {sidebarOpen && (
        <div className="fixed inset-0 z-[100] lg:hidden">
          <div 
            className="absolute inset-0 bg-black/50"
            onClick={() => setSidebarOpen(false)}
          />
          <div className="absolute left-0 top-0 h-full w-72 bg-white shadow-xl">
            <div className="flex items-center justify-between p-4 border-b border-gray-200">
              <div className="flex items-center gap-3">
                <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-lavender-500 to-bubblegum-500 flex items-center justify-center">
                  <span className="text-white font-bold">S</span>
                </div>
                <span className="font-display font-bold text-gray-800">Admin Panel</span>
              </div>
              <button
                onClick={() => setSidebarOpen(false)}
                className="p-2 rounded-lg hover:bg-gray-100"
              >
                <X className="w-5 h-5 text-gray-600" />
              </button>
            </div>

            <nav className="p-3 space-y-1 overflow-y-auto max-h-[calc(100vh-140px)]">
              {navigation.map((item) => (
                <SidebarLink
                  key={item.name}
                  href={item.href}
                  icon={item.icon}
                  active={isActive(item.href)}
                  badge={item.badge}
                >
                  {item.name}
                </SidebarLink>
              ))}
            </nav>

            <div className="absolute bottom-0 left-0 right-0 p-3 border-t border-gray-200 bg-white">
              <Link
                href="/logout"
                method="post"
                as="button"
                className="w-full flex items-center gap-3 px-4 py-3 text-red-600 hover:bg-red-50 rounded-xl transition-colors"
              >
                <LogOut className="w-5 h-5" />
                <span>Logout</span>
              </Link>
            </div>
          </div>
        </div>
      )}

      {/* Main Content */}
      <main className="lg:pl-64">
        <div className="px-4 py-6 lg:px-8 lg:py-8">
          {children}
        </div>
      </main>
    </div>
  );
}

