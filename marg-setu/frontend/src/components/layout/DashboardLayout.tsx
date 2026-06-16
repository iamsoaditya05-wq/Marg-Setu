'use client';

import { useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useDispatch, useSelector } from 'react-redux';
import { RootState, AppDispatch } from '@/store';
import { fetchMe } from '@/store/slices/authSlice';
import { fetchNotifications } from '@/store/slices/notificationSlice';
import { initSocket, getSocket } from '@/lib/socket';
import { addNotification } from '@/store/slices/notificationSlice';
import Sidebar from './Sidebar';
import Header from './Header';

interface DashboardLayoutProps {
  children: React.ReactNode;
  title?: string;
}

export default function DashboardLayout({ children, title }: DashboardLayoutProps) {
  const router = useRouter();
  const dispatch = useDispatch<AppDispatch>();
  const { isAuthenticated, accessToken } = useSelector((s: RootState) => s.auth);

  useEffect(() => {
    const token = accessToken || localStorage.getItem('accessToken');
    if (!token) {
      router.push('/login');
      return;
    }
    dispatch(fetchMe());
    dispatch(fetchNotifications());

    // Initialize socket
    const socket = initSocket(token);
    socket.on('notification', (notif) => {
      dispatch(addNotification(notif));
    });

    return () => {
      socket.off('notification');
    };
  }, []);

  return (
    <div className="flex h-screen overflow-hidden smart-city-bg">
      <Sidebar />
      <div className="flex-1 flex flex-col overflow-hidden">
        <Header title={title} />
        <main className="flex-1 overflow-y-auto p-4 md:p-6">
          {children}
        </main>
      </div>
    </div>
  );
}
