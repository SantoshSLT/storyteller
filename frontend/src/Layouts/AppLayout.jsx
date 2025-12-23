import React, { useState } from 'react';
import { Link, usePage } from '@inertiajs/react';
import { 
  Home, BookOpen, Gamepad2, Palette, User, Menu, X, 
  LogOut, Crown, Settings, ChevronDown, Sparkles, Shield, FolderOpen
} from 'lucide-react';
import Mascot from '../Components/Mascot';

const NavLink = ({ href, icon: Icon, children, active }) => (
  <Link
    href={href}
    className={`flex items-center gap-3 px-5 py-3 rounded-2xl font-semibold text-lg transition-all duration-300 touch-target
      ${active 
        ? 'bg-gradient-to-r from-lavender-500 to-bubblegum-500 text-white shadow-lg scale-105' 
        : 'text-lavender-700 hover:bg-lavender-100 hover:scale-102'
      }`}
  >
    <Icon className="w-6 h-6" />
    <span>{children}</span>
  </Link>
);

const MobileNavLink = ({ href, icon: Icon, children, active, onClick }) => (
  <Link
    href={href}
    onClick={onClick}
    className={`flex items-center gap-4 px-6 py-4 rounded-2xl font-bold text-xl transition-all duration-300
      ${active 
        ? 'bg-gradient-to-r from-lavender-500 to-bubblegum-500 text-white shadow-lg' 
        : 'text-lavender-700 hover:bg-lavender-100'
      }`}
  >
    <Icon className="w-8 h-8" />
    <span>{children}</span>
  </Link>
);

export default function AppLayout({ children }) {
  const { auth, childProfile } = usePage().props;
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [profileMenuOpen, setProfileMenuOpen] = useState(false);

  const currentPath = window.location.pathname;

  const navigation = [
    { name: 'Home', href: '/', icon: Home },
    { name: 'Stories', href: '/stories', icon: BookOpen },
    { name: 'Games', href: '/games', icon: Gamepad2 },
    { name: 'Draw', href: '/drawing', icon: Palette },
  ];

  return (
    <div className="min-h-screen bg-gradient-to-br from-lavender-50 via-peach-50 to-mint-50">
      {/* Decorative Background Elements */}
      <div className="fixed inset-0 overflow-hidden pointer-events-none z-0">
        <div className="absolute top-20 left-10 w-32 h-32 bg-lavender-200/30 rounded-full blur-3xl floating" />
        <div className="absolute top-40 right-20 w-40 h-40 bg-peach-200/30 rounded-full blur-3xl floating" style={{ animationDelay: '2s' }} />
        <div className="absolute bottom-20 left-1/4 w-48 h-48 bg-mint-200/30 rounded-full blur-3xl floating" style={{ animationDelay: '4s' }} />
        <div className="absolute bottom-40 right-1/3 w-36 h-36 bg-sunshine-200/30 rounded-full blur-3xl floating" style={{ animationDelay: '1s' }} />
      </div>

      {/* Desktop Header */}
      <header className="relative z-50 hidden md:block">
        <nav className="max-w-7xl mx-auto px-6 py-4">
          <div className="flex items-center justify-between bg-white/80 backdrop-blur-lg rounded-3xl px-6 py-3 shadow-soft border border-white/50">
            {/* Logo */}
            <Link href="/" className="flex items-center gap-3 group">
              <div className="relative">
                <Mascot expression="happy" className="w-12 h-12 group-hover:scale-110 transition-transform" />
                <Sparkles className="absolute -top-1 -right-1 w-4 h-4 text-sunshine-400 animate-sparkle" />
              </div>
              <span className="text-2xl font-display font-bold text-gradient-magic">
                Story Teller
              </span>
            </Link>

            {/* Navigation */}
            <div className="flex items-center gap-2">
              {navigation.map((item) => (
                <NavLink 
                  key={item.name} 
                  href={item.href} 
                  icon={item.icon}
                  active={currentPath === item.href}
                >
                  {item.name}
                </NavLink>
              ))}
            </div>

            {/* User Menu */}
            <div className="flex items-center gap-4">
              {auth?.user ? (
                <div className="relative">
                  <button
                    onClick={() => setProfileMenuOpen(!profileMenuOpen)}
                    className="flex items-center gap-3 px-4 py-2 rounded-2xl bg-lavender-100 hover:bg-lavender-200 transition-all"
                  >
                    <div className="w-10 h-10 rounded-full bg-gradient-to-br from-lavender-400 to-bubblegum-400 flex items-center justify-center text-white font-bold">
                      {childProfile?.name?.[0] || auth.user.email[0].toUpperCase()}
                    </div>
                    <div className="text-left">
                      <p className="font-semibold text-lavender-800">
                        {childProfile?.name || 'Parent'}
                      </p>
                      {auth.user.subscription?.plan === 'premium' && (
                        <span className="flex items-center gap-1 text-xs text-sunshine-600">
                          <Crown className="w-3 h-3" /> Premium
                        </span>
                      )}
                    </div>
                    <ChevronDown className="w-5 h-5 text-lavender-600" />
                  </button>

                  {profileMenuOpen && (
                    <div className="absolute right-0 mt-2 w-56 bg-white rounded-2xl shadow-float border border-lavender-100 py-2 animate-slide-down">
                      <Link
                        href="/profile"
                        className="flex items-center gap-3 px-4 py-3 hover:bg-lavender-50 text-lavender-700"
                      >
                        <User className="w-5 h-5" />
                        <span>Profile</span>
                      </Link>
                      <Link
                        href="/profile/collections"
                        className="flex items-center gap-3 px-4 py-3 hover:bg-lavender-50 text-lavender-700"
                      >
                        <FolderOpen className="w-5 h-5" />
                        <span>Collections</span>
                      </Link>
                      <Link
                        href="/settings"
                        className="flex items-center gap-3 px-4 py-3 hover:bg-lavender-50 text-lavender-700"
                      >
                        <Settings className="w-5 h-5" />
                        <span>Settings</span>
                      </Link>
                      {auth.user.subscription?.plan !== 'premium' && (
                        <Link
                          href="/subscription"
                          className="flex items-center gap-3 px-4 py-3 hover:bg-lavender-50 text-sunshine-600"
                        >
                          <Crown className="w-5 h-5" />
                          <span>Go Premium</span>
                        </Link>
                      )}
                      {auth.user.role === 'superadmin' && (
                        <>
                          <hr className="my-2 border-lavender-100" />
                          <Link
                            href="/admin"
                            className="flex items-center gap-3 px-4 py-3 hover:bg-lavender-50 text-lavender-700 font-semibold"
                          >
                            <Shield className="w-5 h-5" />
                            <span>Admin Panel</span>
                          </Link>
                        </>
                      )}
                      <hr className="my-2 border-lavender-100" />
                      <Link
                        href="/logout"
                        method="post"
                        as="button"
                        className="flex items-center gap-3 px-4 py-3 hover:bg-red-50 text-red-600 w-full"
                      >
                        <LogOut className="w-5 h-5" />
                        <span>Logout</span>
                      </Link>
                    </div>
                  )}
                </div>
              ) : (
                <div className="flex items-center gap-3">
                  <Link
                    href="/login"
                    className="px-6 py-3 font-semibold text-lavender-700 hover:bg-lavender-100 rounded-2xl transition-all"
                  >
                    Login
                  </Link>
                  <Link
                    href="/register"
                    className="btn-magic"
                  >
                    Sign Up
                  </Link>
                </div>
              )}
            </div>
          </div>
        </nav>
      </header>

      {/* Mobile Header */}
      <header className="relative z-50 md:hidden">
        <div className="flex items-center justify-between px-4 py-3 bg-white/90 backdrop-blur-lg shadow-soft">
          <Link href="/" className="flex items-center gap-2">
            <Mascot expression="happy" className="w-10 h-10" />
            <span className="text-xl font-display font-bold text-gradient-magic">
              Story Teller
            </span>
          </Link>

          <button
            onClick={() => setMobileMenuOpen(true)}
            className="p-3 rounded-xl bg-lavender-100 text-lavender-700 touch-target"
            aria-label="Open menu"
          >
            <Menu className="w-6 h-6" />
          </button>
        </div>
      </header>

      {/* Mobile Menu Overlay */}
      {mobileMenuOpen && (
        <div className="fixed inset-0 z-[100] md:hidden">
          <div 
            className="absolute inset-0 bg-black/30 backdrop-blur-sm"
            onClick={() => setMobileMenuOpen(false)}
          />
          <div className="absolute right-0 top-0 h-full w-80 bg-white shadow-2xl animate-slide-down">
            <div className="flex items-center justify-between p-4 border-b border-lavender-100">
              <span className="text-xl font-display font-bold text-lavender-700">Menu</span>
              <button
                onClick={() => setMobileMenuOpen(false)}
                className="p-3 rounded-xl bg-lavender-100 text-lavender-700 touch-target"
                aria-label="Close menu"
              >
                <X className="w-6 h-6" />
              </button>
            </div>

            <div className="p-4 space-y-2">
              {navigation.map((item) => (
                <MobileNavLink
                  key={item.name}
                  href={item.href}
                  icon={item.icon}
                  active={currentPath === item.href}
                  onClick={() => setMobileMenuOpen(false)}
                >
                  {item.name}
                </MobileNavLink>
              ))}
            </div>

            <div className="absolute bottom-0 left-0 right-0 p-4 bg-lavender-50 border-t border-lavender-100">
              {auth?.user ? (
                <div className="space-y-3">
                  <div className="flex items-center gap-3 mb-4">
                    <div className="w-12 h-12 rounded-full bg-gradient-to-br from-lavender-400 to-bubblegum-400 flex items-center justify-center text-white font-bold text-lg">
                      {childProfile?.name?.[0] || auth.user.email[0].toUpperCase()}
                    </div>
                    <div>
                      <p className="font-bold text-lavender-800">
                        {childProfile?.name || 'Parent'}
                      </p>
                      <p className="text-sm text-lavender-600">{auth.user.email}</p>
                    </div>
                  </div>
                  <Link
                    href="/logout"
                    method="post"
                    as="button"
                    className="w-full flex items-center justify-center gap-2 px-6 py-4 rounded-2xl bg-red-100 text-red-600 font-bold"
                  >
                    <LogOut className="w-5 h-5" />
                    Logout
                  </Link>
                </div>
              ) : (
                <div className="space-y-3">
                  <Link
                    href="/login"
                    className="block w-full px-6 py-4 text-center font-bold text-lavender-700 bg-lavender-100 rounded-2xl"
                  >
                    Login
                  </Link>
                  <Link
                    href="/register"
                    className="block w-full px-6 py-4 text-center font-bold text-white bg-gradient-to-r from-lavender-500 to-bubblegum-500 rounded-2xl"
                  >
                    Sign Up
                  </Link>
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {/* Main Content */}
      <main className="relative z-10 pb-20 md:pb-10">
        {children}
      </main>

      {/* Mobile Bottom Navigation */}
      <nav className="fixed bottom-0 left-0 right-0 z-50 md:hidden safe-area-bottom">
        <div className="flex items-center justify-around bg-white/95 backdrop-blur-lg shadow-2xl border-t border-lavender-100 px-2 py-2">
          {navigation.map((item) => {
            const Icon = item.icon;
            const active = currentPath === item.href;
            return (
              <Link
                key={item.name}
                href={item.href}
                className={`flex flex-col items-center gap-1 px-4 py-2 rounded-xl transition-all touch-target
                  ${active 
                    ? 'text-lavender-600 bg-lavender-100' 
                    : 'text-gray-500 hover:text-lavender-500'
                  }`}
              >
                <Icon className={`w-6 h-6 ${active ? 'scale-110' : ''} transition-transform`} />
                <span className="text-xs font-semibold">{item.name}</span>
              </Link>
            );
          })}
        </div>
      </nav>

      {/* Floating Mascot Helper (optional) */}
      <div className="fixed bottom-24 right-4 z-40 md:bottom-8 md:right-8">
        <button 
          className="relative group"
          aria-label="Need help?"
        >
          <Mascot expression="curious" className="w-14 h-14 md:w-16 md:h-16 drop-shadow-lg floating" />
          <span className="absolute -top-12 right-0 bg-white px-3 py-2 rounded-xl shadow-lg text-sm font-medium text-lavender-700 opacity-0 group-hover:opacity-100 transition-opacity whitespace-nowrap">
            Need help? 💫
          </span>
        </button>
      </div>
    </div>
  );
}

