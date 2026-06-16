'use client';

import { useEffect } from 'react';
import { motion } from 'framer-motion';
import { Bell, CheckCheck, AlertTriangle, Activity, Info } from 'lucide-react';
import { useDispatch, useSelector } from 'react-redux';
import DashboardLayout from '@/components/layout/DashboardLayout';
import { fetchNotifications, markNotificationRead } from '@/store/slices/notificationSlice';
import { AppDispatch, RootState } from '@/store';
import { timeAgo, cn } from '@/lib/utils';
import { Button } from '@/components/ui/button';

const typeIcons: Record<string, React.ElementType> = {
  COMPLAINT_UPDATE: AlertTriangle,
  TRAFFIC_ALERT: Activity,
  NEW_COMPLAINT: Bell,
  INFO: Info,
};

const typeBg: Record<string, string> = {
  COMPLAINT_UPDATE: 'bg-orange-500/10 text-orange-500',
  TRAFFIC_ALERT: 'bg-red-500/10 text-red-500',
  NEW_COMPLAINT: 'bg-blue-500/10 text-blue-500',
  INFO: 'bg-muted text-muted-foreground',
};

export default function NotificationsPage() {
  const dispatch = useDispatch<AppDispatch>();
  const { notifications, unreadCount, loading } = useSelector((s: RootState) => s.notifications);

  useEffect(() => { dispatch(fetchNotifications()); }, []);

  const markAllRead = () => dispatch(markNotificationRead('all'));

  return (
    <DashboardLayout title="Notifications">
      <div className="max-w-2xl mx-auto space-y-4">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-2xl font-bold">Notifications</h2>
            {unreadCount > 0 && <p className="text-sm text-muted-foreground">{unreadCount} unread</p>}
          </div>
          {unreadCount > 0 && (
            <Button variant="outline" size="sm" onClick={markAllRead}>
              <CheckCheck className="w-4 h-4 mr-1.5" /> Mark all read
            </Button>
          )}
        </div>

        {loading ? (
          <div className="space-y-3">
            {Array.from({ length: 5 }).map((_, i) => (
              <div key={i} className="glass rounded-xl h-20 shimmer border border-white/10" />
            ))}
          </div>
        ) : notifications.length > 0 ? (
          <div className="space-y-2">
            {notifications.map((notif, i) => {
              const Icon = typeIcons[notif.type] || Bell;
              return (
                <motion.div key={notif.id} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.03 }}
                  onClick={() => !notif.readStatus && dispatch(markNotificationRead(notif.id))}
                  className={cn(
                    'flex items-start gap-3 p-4 rounded-xl border transition-all cursor-pointer',
                    notif.readStatus
                      ? 'glass border-white/5 opacity-70'
                      : 'glass border-primary/20 bg-primary/5 hover:border-primary/30'
                  )}>
                  <div className={cn('w-9 h-9 rounded-lg flex items-center justify-center flex-shrink-0', typeBg[notif.type] || typeBg.INFO)}>
                    <Icon className="w-4 h-4" />
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center justify-between gap-2">
                      <p className={cn('text-sm font-medium', !notif.readStatus && 'text-foreground')}>{notif.title}</p>
                      {!notif.readStatus && <span className="w-2 h-2 rounded-full bg-blue-500 flex-shrink-0" />}
                    </div>
                    <p className="text-xs text-muted-foreground mt-0.5">{notif.message}</p>
                    <p className="text-[10px] text-muted-foreground mt-1">{timeAgo(notif.createdAt)}</p>
                  </div>
                </motion.div>
              );
            })}
          </div>
        ) : (
          <div className="text-center py-20">
            <Bell className="w-12 h-12 mx-auto mb-3 text-muted-foreground opacity-40" />
            <p className="text-muted-foreground">No notifications yet</p>
          </div>
        )}
      </div>
    </DashboardLayout>
  );
}
