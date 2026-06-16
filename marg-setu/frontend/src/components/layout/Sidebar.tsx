'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { motion, AnimatePresence } from 'framer-motion';
import {
  LayoutDashboard, AlertTriangle, MapPin, Activity, Wind,
  BarChart3, FolderKanban, Bell, Settings, Users, LogOut,
  X, ChevronRight, Shield, Zap,
} from 'lucide-react';
import { useDispatch, useSelector } from 'react-redux';
import { RootState, AppDispatch } from '@/store';
import { logout } from '@/store/slices/authSlice';
import { setSidebarOpen } from '@/store/slices/uiSlice';
import { cn } from '@/lib/utils';

const navItems = [
  { href: '/dashboard', label: 'Dashboard', icon: LayoutDashboard, roles: ['CITIZEN', 'MUNICIPAL_OFFICER', 'CONTRACTOR', 'ADMIN'] },
  { href: '/dashboard/report', label: 'Report Issue', icon: AlertTriangle, roles: ['CITIZEN'] },
  { href: '/dashboard/complaints', label: 'Complaints', icon: AlertTriangle, roles: ['MUNICIPAL_OFFICER', 'ADMIN'] },
  { href: '/dashboard/map', label: 'Live Map', icon: MapPin, roles: ['CITIZEN', 'MUNICIPAL_OFFICER', 'CONTRACTOR', 'ADMIN'] },
  { href: '/dashboard/traffic', label: 'Traffic', icon: Activity, roles: ['CITIZEN', 'MUNICIPAL_OFFICER', 'ADMIN'] },
  { href: '/dashboard/pollution', label: 'Pollution', icon: Wind, roles: ['CITIZEN', 'MUNICIPAL_OFFICER', 'ADMIN'] },
  { href: '/dashboard/projects', label: 'Projects', icon: FolderKanban, roles: ['CITIZEN', 'MUNICIPAL_OFFICER', 'CONTRACTOR', 'ADMIN'] },
  { href: '/dashboard/analytics', label: 'Analytics', icon: BarChart3, roles: ['MUNICIPAL_OFFICER', 'ADMIN'] },
  { href: '/dashboard/notifications', label: 'Notifications', icon: Bell, roles: ['CITIZEN', 'MUNICIPAL_OFFICER', 'CONTRACTOR', 'ADMIN'] },
  { href: '/dashboard/admin', label: 'Admin Panel', icon: Users, roles: ['ADMIN'] },
];

export default function Sidebar() {
  const pathname = usePathname();
  const dispatch = useDispatch<AppDispatch>();
  const { user } = useSelector((s: RootState) => s.auth);
  const { sidebarOpen } = useSelector((s: RootState) => s.ui);
  const { unreadCount } = useSelector((s: RootState) => s.notifications);

  const filteredNav = navItems.filter((item) =>
    !user?.role || item.roles.includes(user.role)
  );

  const handleLogout = () => {
    dispatch(logout());
    window.location.href = '/login';
  };

  return (
    <>
      {/* Overlay for mobile */}
      <AnimatePresence>
        {sidebarOpen && (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
            className="fixed inset-0 z-40 bg-black/50 lg:hidden"
            onClick={() => dispatch(setSidebarOpen(false))} />
        )}
      </AnimatePresence>

      {/* Sidebar */}
      <aside className={cn(
        'fixed left-0 top-0 z-50 h-full w-64 flex flex-col border-r border-border/50',
        'glass-dark transition-transform duration-300 ease-in-out',
        sidebarOpen ? 'translate-x-0' : '-translate-x-full',
        'lg:translate-x-0 lg:static lg:z-auto'
      )}>
        {/* Logo */}
        <div className="flex items-center justify-between p-5 border-b border-border/30">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-blue-500 to-orange-500 flex items-center justify-center">
              <MapPin className="w-5 h-5 text-white" />
            </div>
            <div>
              <p className="font-bold text-base leading-none gradient-text">Marg Setu</p>
              <p className="text-[10px] text-muted-foreground leading-none mt-1">Infrastructure Monitor</p>
            </div>
          </div>
          <button onClick={() => dispatch(setSidebarOpen(false))} className="lg:hidden p-1 rounded-lg hover:bg-accent">
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* User info */}
        {user && (
          <div className="mx-3 my-3 p-3 rounded-xl bg-primary/10 border border-primary/20">
            <div className="flex items-center gap-2">
              <div className="w-8 h-8 rounded-full bg-gradient-to-br from-blue-500 to-purple-500 flex items-center justify-center text-white text-sm font-semibold">
                {user.name[0]}
              </div>
              <div className="min-w-0">
                <p className="text-sm font-medium truncate">{user.name}</p>
                <p className="text-[11px] text-muted-foreground">{user.role.replace('_', ' ')}</p>
              </div>
            </div>
            {user.role === 'CITIZEN' && (
              <div className="flex items-center gap-1 mt-2 text-xs text-yellow-500">
                <Zap className="w-3 h-3" />
                <span>{user.rewardPoints} points</span>
              </div>
            )}
          </div>
        )}

        {/* Navigation */}
        <nav className="flex-1 px-3 py-2 overflow-y-auto space-y-1">
          {filteredNav.map((item) => {
            const isActive = pathname === item.href;
            return (
              <Link key={item.href} href={item.href} onClick={() => dispatch(setSidebarOpen(false))}>
                <div className={cn(
                  'flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium transition-all',
                  isActive
                    ? 'bg-primary text-primary-foreground shadow-sm'
                    : 'text-muted-foreground hover:text-foreground hover:bg-accent'
                )}>
                  <item.icon className="w-4 h-4 flex-shrink-0" />
                  <span>{item.label}</span>
                  {item.label === 'Notifications' && unreadCount > 0 && (
                    <span className="ml-auto w-5 h-5 rounded-full bg-red-500 text-white text-[10px] flex items-center justify-center">
                      {unreadCount > 9 ? '9+' : unreadCount}
                    </span>
                  )}
                  {isActive && <ChevronRight className="ml-auto w-3.5 h-3.5 opacity-60" />}
                </div>
              </Link>
            );
          })}
        </nav>

        {/* Bottom actions */}
        <div className="p-3 border-t border-border/30 space-y-1">
          <Link href="/dashboard/settings">
            <div className="flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm text-muted-foreground hover:text-foreground hover:bg-accent transition-all">
              <Settings className="w-4 h-4" />
              <span>Settings</span>
            </div>
          </Link>
          <button onClick={handleLogout} className="w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm text-red-500 hover:text-red-600 hover:bg-red-500/10 transition-all">
            <LogOut className="w-4 h-4" />
            <span>Sign Out</span>
          </button>
        </div>
      </aside>
    </>
  );
}
