'use client';

import { Menu, Bell, Sun, Moon, Search, MapPin } from 'lucide-react';
import { useDispatch, useSelector } from 'react-redux';
import { useTheme } from 'next-themes';
import Link from 'next/link';
import { RootState, AppDispatch } from '@/store';
import { toggleSidebar } from '@/store/slices/uiSlice';
import { Button } from '@/components/ui/button';

interface HeaderProps {
  title?: string;
}

export default function Header({ title }: HeaderProps) {
  const dispatch = useDispatch<AppDispatch>();
  const { theme, setTheme } = useTheme();
  const { user } = useSelector((s: RootState) => s.auth);
  const { unreadCount } = useSelector((s: RootState) => s.notifications);

  return (
    <header className="sticky top-0 z-30 flex items-center justify-between h-16 px-4 md:px-6 border-b border-border/50 glass-dark">
      {/* Left */}
      <div className="flex items-center gap-3">
        <button onClick={() => dispatch(toggleSidebar())} className="p-2 rounded-lg hover:bg-accent lg:hidden">
          <Menu className="w-5 h-5" />
        </button>
        {title && <h1 className="font-semibold text-lg hidden md:block">{title}</h1>}
        {/* Mobile logo */}
        <div className="flex items-center gap-1.5 lg:hidden">
          <div className="w-7 h-7 rounded-lg bg-gradient-to-br from-blue-500 to-orange-500 flex items-center justify-center">
            <MapPin className="w-4 h-4 text-white" />
          </div>
          <span className="font-bold text-sm gradient-text">Marg Setu</span>
        </div>
      </div>

      {/* Right */}
      <div className="flex items-center gap-2">
        {/* Search */}
        <Button variant="ghost" size="icon" className="hidden md:flex">
          <Search className="w-4 h-4" />
        </Button>

        {/* Theme toggle */}
        <Button variant="ghost" size="icon" onClick={() => setTheme(theme === 'dark' ? 'light' : 'dark')}>
          {theme === 'dark' ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
        </Button>

        {/* Notifications */}
        <Link href="/dashboard/notifications">
          <Button variant="ghost" size="icon" className="relative">
            <Bell className="w-4 h-4" />
            {unreadCount > 0 && (
              <span className="absolute top-1.5 right-1.5 w-2 h-2 bg-red-500 rounded-full" />
            )}
          </Button>
        </Link>

        {/* Avatar */}
        <Link href="/dashboard">
          <div className="w-8 h-8 rounded-full bg-gradient-to-br from-blue-500 to-purple-500 flex items-center justify-center text-white text-sm font-semibold cursor-pointer hover:opacity-90 transition-opacity">
            {user?.name?.[0] || '?'}
          </div>
        </Link>
      </div>
    </header>
  );
}
