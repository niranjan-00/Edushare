'use client';

import React from 'react';
import { useAppStore } from '@/lib/store';
import { motion, AnimatePresence } from 'framer-motion';
import { Button } from '@/components/ui/button';
import { Avatar, AvatarFallback } from '@/components/ui/avatar';
import { Badge } from '@/components/ui/badge';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import {
  GraduationCap,
  LayoutDashboard,
  BookOpen,
  Upload,
  Users,
  Sparkles,
  Bell,
  User,
  Bookmark,
  Shield,
  LogOut,
  Menu,
  X,
  Moon,
  Sun,
} from 'lucide-react';
import { useTheme } from 'next-themes';
import { getInitials } from '@/lib/helpers';

import LandingView from '@/components/views/LandingView';
import LoginView from '@/components/views/LoginView';
import RegisterView from '@/components/views/RegisterView';
import DashboardView from '@/components/views/DashboardView';
import ResourcesView from '@/components/views/ResourcesView';
import ResourceDetailView from '@/components/views/ResourceDetailView';
import UploadView from '@/components/views/UploadView';
import GroupsView from '@/components/views/GroupsView';
import GroupDetailView from '@/components/views/GroupDetailView';
import SavedView from '@/components/views/SavedView';
import ProfileView from '@/components/views/ProfileView';
import AdminView from '@/components/views/AdminView';
import AISearchView from '@/components/views/AISearchView';
import NotificationsView from '@/components/views/NotificationsView';

const pageVariants = {
  initial: { opacity: 0, y: 8 },
  animate: { opacity: 1, y: 0, transition: { duration: 0.3 } },
  exit: { opacity: 0, y: -8, transition: { duration: 0.2 } },
};

function renderView(view: string) {
  switch (view) {
    case 'landing': return <LandingView />;
    case 'login': return <LoginView />;
    case 'register': return <RegisterView />;
    case 'dashboard': return <DashboardView />;
    case 'resources': return <ResourcesView />;
    case 'resource-detail': return <ResourceDetailView />;
    case 'upload': return <UploadView />;
    case 'groups': return <GroupsView />;
    case 'group-detail': return <GroupDetailView />;
    case 'saved': return <SavedView />;
    case 'profile': return <ProfileView />;
    case 'admin': return <AdminView />;
    case 'ai-search': return <AISearchView />;
    case 'notifications': return <NotificationsView />;
    default: return <LandingView />;
  }
}

export default function AppShell() {
  const { user, isAuthenticated, currentView, setView, logout, unreadCount } = useAppStore();
  const { theme, setTheme } = useTheme();
  const [mobileMenuOpen, setMobileMenuOpen] = React.useState(false);

  const isAuthView = !isAuthenticated;
  const isLanding = currentView === 'landing' || currentView === 'login' || currentView === 'register';

  const navItems = [
    { view: 'dashboard' as const, label: 'Dashboard', icon: LayoutDashboard },
    { view: 'resources' as const, label: 'Resources', icon: BookOpen },
    { view: 'upload' as const, label: 'Upload', icon: Upload },
    { view: 'groups' as const, label: 'Groups', icon: Users },
    { view: 'ai-search' as const, label: 'AI Search', icon: Sparkles },
  ];

  const handleNavClick = (view: Parameters<typeof setView>[0]) => {
    setView(view);
    setMobileMenuOpen(false);
  };

  return (
    <div className="min-h-screen flex flex-col bg-background">
      {/* Navbar */}
      <header className="sticky top-0 z-50 border-b bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex h-14 items-center justify-between">
            {/* Logo */}
            <button
              className="flex items-center gap-2 hover:opacity-80 transition-opacity"
              onClick={() => setView(isAuthenticated ? 'dashboard' : 'landing')}
            >
              <div className="w-8 h-8 rounded-lg bg-teal-600 flex items-center justify-center">
                <GraduationCap className="size-5 text-white" />
              </div>
              <span className="text-lg font-bold text-foreground hidden sm:inline">EduShare</span>
            </button>

            {isAuthenticated ? (
              <>
                {/* Desktop Nav */}
                <nav className="hidden md:flex items-center gap-1">
                  {navItems.map((item) => (
                    <Button
                      key={item.view}
                      variant={currentView === item.view ? 'secondary' : 'ghost'}
                      size="sm"
                      onClick={() => handleNavClick(item.view)}
                      className={`gap-1.5 ${currentView === item.view ? 'bg-teal-100 dark:bg-teal-900/30 text-teal-700 dark:text-teal-300' : ''}`}
                    >
                      <item.icon className="size-4" />
                      <span className="hidden lg:inline">{item.label}</span>
                    </Button>
                  ))}
                </nav>

                {/* Right side */}
                <div className="flex items-center gap-2">
                  {/* Theme toggle */}
                  <Button
                    variant="ghost"
                    size="icon"
                    className="size-9"
                    onClick={() => setTheme(theme === 'dark' ? 'light' : 'dark')}
                  >
                    {theme === 'dark' ? <Sun className="size-4" /> : <Moon className="size-4" />}
                  </Button>

                  {/* Notifications */}
                  <Button
                    variant="ghost"
                    size="icon"
                    className="size-9 relative"
                    onClick={() => setView('notifications')}
                  >
                    <Bell className="size-4" />
                    {unreadCount > 0 && (
                      <span className="absolute -top-0.5 -right-0.5 w-4 h-4 rounded-full bg-red-500 text-white text-[10px] font-bold flex items-center justify-center">
                        {unreadCount > 9 ? '9+' : unreadCount}
                      </span>
                    )}
                  </Button>

                  {/* User Menu */}
                  <DropdownMenu>
                    <DropdownMenuTrigger asChild>
                      <Button variant="ghost" className="relative h-8 w-8 rounded-full">
                        <Avatar className="size-8">
                          <AvatarFallback className="bg-teal-100 dark:bg-teal-900/30 text-teal-700 dark:text-teal-300 text-sm font-bold">
                            {getInitials(user?.fullName || user?.username || 'U')}
                          </AvatarFallback>
                        </Avatar>
                      </Button>
                    </DropdownMenuTrigger>
                    <DropdownMenuContent className="w-56" align="end" forceMount>
                      <div className="flex flex-col gap-1 p-2">
                        <p className="text-sm font-medium">{user?.fullName || user?.username}</p>
                        <p className="text-xs text-muted-foreground">{user?.email}</p>
                      </div>
                      <DropdownMenuSeparator />
                      <DropdownMenuItem onClick={() => setView('profile')}>
                        <User className="mr-2 size-4" /> Profile
                      </DropdownMenuItem>
                      <DropdownMenuItem onClick={() => setView('saved')}>
                        <Bookmark className="mr-2 size-4" /> Saved Resources
                      </DropdownMenuItem>
                      {user?.role === 'admin' && (
                        <DropdownMenuItem onClick={() => setView('admin')}>
                          <Shield className="mr-2 size-4" /> Admin Panel
                        </DropdownMenuItem>
                      )}
                      <DropdownMenuSeparator />
                      <DropdownMenuItem onClick={logout} className="text-red-500">
                        <LogOut className="mr-2 size-4" /> Logout
                      </DropdownMenuItem>
                    </DropdownMenuContent>
                  </DropdownMenu>

                  {/* Mobile menu button */}
                  <Button
                    variant="ghost"
                    size="icon"
                    className="md:hidden size-9"
                    onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
                  >
                    {mobileMenuOpen ? <X className="size-4" /> : <Menu className="size-4" />}
                  </Button>
                </div>
              </>
            ) : (
              <div className="flex items-center gap-2">
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => setTheme(theme === 'dark' ? 'light' : 'dark')}
                >
                  {theme === 'dark' ? <Sun className="size-4" /> : <Moon className="size-4" />}
                </Button>
                <Button variant="ghost" size="sm" onClick={() => setView('login')}>
                  Sign In
                </Button>
                <Button size="sm" className="bg-teal-600 hover:bg-teal-700 text-white" onClick={() => setView('register')}>
                  Get Started
                </Button>
              </div>
            )}
          </div>
        </div>

        {/* Mobile Nav Dropdown */}
        <AnimatePresence>
          {mobileMenuOpen && isAuthenticated && (
            <motion.div
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: 'auto' }}
              exit={{ opacity: 0, height: 0 }}
              className="md:hidden border-t overflow-hidden"
            >
              <nav className="flex flex-col p-2">
                {navItems.map((item) => (
                  <Button
                    key={item.view}
                    variant={currentView === item.view ? 'secondary' : 'ghost'}
                    className="justify-start gap-3 h-11"
                    onClick={() => handleNavClick(item.view)}
                  >
                    <item.icon className="size-4" />
                    {item.label}
                  </Button>
                ))}
                <Button variant="ghost" className="justify-start gap-3 h-11" onClick={() => { setView('profile'); setMobileMenuOpen(false); }}>
                  <User className="size-4" /> Profile
                </Button>
                <Button variant="ghost" className="justify-start gap-3 h-11" onClick={() => { setView('saved'); setMobileMenuOpen(false); }}>
                  <Bookmark className="size-4" /> Saved
                </Button>
                {user?.role === 'admin' && (
                  <Button variant="ghost" className="justify-start gap-3 h-11" onClick={() => { setView('admin'); setMobileMenuOpen(false); }}>
                    <Shield className="size-4" /> Admin
                  </Button>
                )}
                <Button variant="ghost" className="justify-start gap-3 h-11 text-red-500" onClick={() => { logout(); setMobileMenuOpen(false); }}>
                  <LogOut className="size-4" /> Logout
                </Button>
              </nav>
            </motion.div>
          )}
        </AnimatePresence>
      </header>

      {/* Main Content */}
      <main className="flex-1">
        <AnimatePresence mode="wait">
          <motion.div
            key={currentView}
            variants={pageVariants}
            initial="initial"
            animate="animate"
            exit="exit"
          >
            {renderView(currentView)}
          </motion.div>
        </AnimatePresence>
      </main>

      {/* Footer */}
      <footer className="border-t bg-gray-50 dark:bg-gray-900 mt-auto">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
          <div className="flex flex-col sm:flex-row items-center justify-between gap-4">
            <div className="flex items-center gap-2">
              <div className="w-6 h-6 rounded bg-teal-600 flex items-center justify-center">
                <GraduationCap className="size-4 text-white" />
              </div>
              <span className="text-sm font-semibold text-foreground">EduShare</span>
            </div>
            <p className="text-sm text-muted-foreground text-center">
              © 2024 EduShare - Share Knowledge, Grow Together
            </p>
            <div className="flex items-center gap-4 text-sm text-muted-foreground">
              <button className="hover:text-foreground transition-colors">About</button>
              <button className="hover:text-foreground transition-colors">Privacy</button>
              <button className="hover:text-foreground transition-colors">Terms</button>
              <button className="hover:text-foreground transition-colors">Contact</button>
            </div>
          </div>
        </div>
      </footer>

      {/* Mobile Bottom Navigation */}
      {isAuthenticated && (
        <nav className="fixed bottom-0 left-0 right-0 z-50 border-t bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60 md:hidden">
          <div className="flex items-center justify-around h-14">
            {navItems.map((item) => (
              <button
                key={item.view}
                className={`flex flex-col items-center justify-center gap-0.5 flex-1 h-full transition-colors ${
                  currentView === item.view
                    ? 'text-teal-600 dark:text-teal-400'
                    : 'text-muted-foreground hover:text-foreground'
                }`}
                onClick={() => handleNavClick(item.view)}
              >
                <item.icon className="size-5" />
                <span className="text-[10px] font-medium">{item.label}</span>
              </button>
            ))}
          </div>
        </nav>
      )}
    </div>
  );
}
