'use client';

import { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { useSelector } from 'react-redux';
import {
  AlertTriangle, CheckCircle, Clock, Activity,
  TrendingUp, MapPin, Wind, BarChart3, Users,
  Zap, ArrowRight, ChevronRight, Star,
} from 'lucide-react';
import Link from 'next/link';
import DashboardLayout from '@/components/layout/DashboardLayout';
import { analyticsAPI, complaintAPI } from '@/lib/api';
import { RootState } from '@/store';
import { cn, severityColor, statusColor, timeAgo, categoryIcon } from '@/lib/utils';
import { Button } from '@/components/ui/button';

interface Stats {
  overview: {
    totalComplaints: number;
    resolvedComplaints: number;
    pendingComplaints: number;
    inProgressComplaints: number;
    resolutionRate: number;
    avgResolutionTime: number;
    totalUsers: number;
    totalProjects: number;
    totalPollutionReports: number;
    activeAlerts: number;
  };
  weeklyTrend: { date: string; count: number }[];
  categoryBreakdown: { category: string; count: number }[];
}

export default function DashboardPage() {
  const { user } = useSelector((s: RootState) => s.auth);
  const [stats, setStats] = useState<Stats | null>(null);
  const [recentComplaints, setRecentComplaints] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const load = async () => {
      try {
        const [statsRes, complaintsRes] = await Promise.all([
          analyticsAPI.getDashboard(),
          complaintAPI.getAll({ limit: 5, sortBy: 'createdAt', sortOrder: 'desc' }),
        ]);
        setStats(statsRes.data.data);
        setRecentComplaints(complaintsRes.data.data);
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    };
    load();
  }, []);

  const statCards = stats ? [
    { label: 'Total Complaints', value: stats.overview.totalComplaints, icon: AlertTriangle, color: 'text-orange-500', bg: 'bg-orange-500/10', trend: '+12%' },
    { label: 'Resolved', value: stats.overview.resolvedComplaints, icon: CheckCircle, color: 'text-green-500', bg: 'bg-green-500/10', trend: `${stats.overview.resolutionRate}%` },
    { label: 'Pending', value: stats.overview.pendingComplaints, icon: Clock, color: 'text-yellow-500', bg: 'bg-yellow-500/10', trend: 'Awaiting' },
    { label: 'Active Projects', value: stats.overview.totalProjects, icon: Activity, color: 'text-blue-500', bg: 'bg-blue-500/10', trend: 'In Progress' },
    { label: 'Pollution Reports', value: stats.overview.totalPollutionReports, icon: Wind, color: 'text-purple-500', bg: 'bg-purple-500/10', trend: 'Active' },
    { label: 'Traffic Alerts', value: stats.overview.activeAlerts, icon: MapPin, color: 'text-red-500', bg: 'bg-red-500/10', trend: 'Live' },
  ] : [];

  return (
    <DashboardLayout title="Dashboard">
      <div className="space-y-6">
        {/* Welcome Banner */}
        <motion.div initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }}
          className="rounded-2xl bg-gradient-to-r from-blue-600 to-blue-800 p-6 text-white relative overflow-hidden">
          <div className="absolute inset-0 bg-grid-pattern opacity-10" />
          <div className="relative z-10 flex items-center justify-between">
            <div>
              <h2 className="text-xl font-bold mb-1">
                Namaste, {user?.name?.split(' ')[0]} 🙏
              </h2>
              <p className="text-blue-100 text-sm">
                {user?.role === 'CITIZEN' ? 'Help make Bhopal better by reporting issues in your area.' :
                 user?.role === 'MUNICIPAL_OFFICER' ? 'You have pending complaints to review today.' :
                 'Track ongoing infrastructure projects and updates.'}
              </p>
            </div>
            {user?.role === 'CITIZEN' && (
              <div className="text-right">
                <div className="flex items-center gap-1 text-yellow-300">
                  <Zap className="w-4 h-4" />
                  <span className="font-bold">{user.rewardPoints}</span>
                </div>
                <p className="text-xs text-blue-200">Reward Points</p>
              </div>
            )}
          </div>
        </motion.div>

        {/* Quick Actions - Citizen */}
        {user?.role === 'CITIZEN' && (
          <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
            {[
              { href: '/dashboard/report', label: 'Report Issue', icon: AlertTriangle, color: 'from-orange-500 to-red-500' },
              { href: '/dashboard/map', label: 'View Map', icon: MapPin, color: 'from-blue-500 to-cyan-500' },
              { href: '/dashboard/pollution', label: 'Report Pollution', icon: Wind, color: 'from-purple-500 to-pink-500' },
              { href: '/dashboard/notifications', label: 'Alerts', icon: Activity, color: 'from-green-500 to-teal-500' },
            ].map((action, i) => (
              <motion.div key={i} initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }} transition={{ delay: i * 0.05 }}>
                <Link href={action.href}>
                  <div className="glass rounded-xl p-4 border border-white/10 hover:border-white/20 transition-all cursor-pointer group">
                    <div className={`w-10 h-10 rounded-xl bg-gradient-to-br ${action.color} flex items-center justify-center mb-3 group-hover:scale-110 transition-transform`}>
                      <action.icon className="w-5 h-5 text-white" />
                    </div>
                    <p className="text-sm font-medium">{action.label}</p>
                    <ChevronRight className="w-3.5 h-3.5 text-muted-foreground mt-1 group-hover:translate-x-1 transition-transform" />
                  </div>
                </Link>
              </motion.div>
            ))}
          </div>
        )}

        {/* Stats Grid */}
        {loading ? (
          <div className="grid grid-cols-2 md:grid-cols-3 xl:grid-cols-6 gap-4">
            {Array.from({ length: 6 }).map((_, i) => (
              <div key={i} className="glass rounded-xl p-4 border border-white/10 h-28 shimmer" />
            ))}
          </div>
        ) : (
          <div className="grid grid-cols-2 md:grid-cols-3 xl:grid-cols-6 gap-4">
            {statCards.map((card, i) => (
              <motion.div key={i} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.05 }}
                className="glass rounded-xl p-4 border border-white/10">
                <div className="flex items-center justify-between mb-3">
                  <div className={`w-9 h-9 rounded-lg ${card.bg} flex items-center justify-center`}>
                    <card.icon className={`w-4 h-4 ${card.color}`} />
                  </div>
                  <span className="text-xs text-muted-foreground">{card.trend}</span>
                </div>
                <p className="text-2xl font-bold">{card.value.toLocaleString()}</p>
                <p className="text-xs text-muted-foreground mt-0.5">{card.label}</p>
              </motion.div>
            ))}
          </div>
        )}

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Recent Complaints */}
          <div className="glass rounded-2xl border border-white/10 overflow-hidden">
            <div className="flex items-center justify-between p-5 border-b border-border/30">
              <h3 className="font-semibold">Recent Complaints</h3>
              <Link href="/dashboard/complaints" className="text-xs text-primary hover:underline flex items-center gap-1">
                View all <ArrowRight className="w-3 h-3" />
              </Link>
            </div>
            <div className="divide-y divide-border/30">
              {recentComplaints.map((c, i) => (
                <Link key={c.id} href={`/dashboard/complaints/${c.id}`}>
                  <div className="flex items-start gap-3 p-4 hover:bg-accent/50 transition-colors cursor-pointer">
                    <span className="text-xl mt-0.5">{categoryIcon(c.category)}</span>
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-medium truncate">{c.title}</p>
                      <p className="text-xs text-muted-foreground truncate">{c.address || c.ward || 'Bhopal'}</p>
                      <p className="text-xs text-muted-foreground">{timeAgo(c.createdAt)}</p>
                    </div>
                    <div className="flex flex-col items-end gap-1">
                      <span className={cn('text-xs px-2 py-0.5 rounded-full font-medium', statusColor(c.status))}>
                        {c.status.replace('_', ' ')}
                      </span>
                      <span className={cn('text-xs px-2 py-0.5 rounded-full border', severityColor(c.severity))}>
                        {c.severity}
                      </span>
                    </div>
                  </div>
                </Link>
              ))}
              {recentComplaints.length === 0 && !loading && (
                <div className="p-8 text-center text-muted-foreground text-sm">
                  No complaints yet. <Link href="/dashboard/report" className="text-primary hover:underline">Report an issue</Link>
                </div>
              )}
            </div>
          </div>

          {/* Category Breakdown */}
          <div className="glass rounded-2xl border border-white/10 p-5">
            <h3 className="font-semibold mb-4">Issues by Category</h3>
            {stats?.categoryBreakdown && stats.categoryBreakdown.length > 0 ? (
              <div className="space-y-3">
                {stats.categoryBreakdown.slice(0, 6).map((cat) => {
                  const max = Math.max(...stats.categoryBreakdown.map((c) => c.count));
                  const pct = Math.round((cat.count / max) * 100);
                  return (
                    <div key={cat.category}>
                      <div className="flex items-center justify-between text-sm mb-1">
                        <span className="flex items-center gap-1.5">
                          <span>{categoryIcon(cat.category)}</span>
                          <span className="text-muted-foreground">{cat.category.replace('_', ' ')}</span>
                        </span>
                        <span className="font-medium">{cat.count}</span>
                      </div>
                      <div className="h-2 bg-muted rounded-full overflow-hidden">
                        <motion.div initial={{ width: 0 }} animate={{ width: `${pct}%` }} transition={{ delay: 0.3, duration: 0.8 }}
                          className="h-full rounded-full bg-gradient-to-r from-blue-500 to-purple-500" />
                      </div>
                    </div>
                  );
                })}
              </div>
            ) : (
              <div className="flex items-center justify-center h-32 text-muted-foreground text-sm">Loading data...</div>
            )}
          </div>
        </div>

        {/* Map shortcut */}
        <Link href="/dashboard/map">
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.3 }}
            className="glass rounded-2xl border border-white/10 p-5 flex items-center justify-between cursor-pointer hover:border-primary/30 transition-all group">
            <div className="flex items-center gap-4">
              <div className="w-12 h-12 rounded-xl bg-blue-500/10 flex items-center justify-center">
                <MapPin className="w-6 h-6 text-blue-500" />
              </div>
              <div>
                <h3 className="font-semibold">Live Infrastructure Map</h3>
                <p className="text-sm text-muted-foreground">View real-time potholes, closures, construction zones in Bhopal</p>
              </div>
            </div>
            <ChevronRight className="w-5 h-5 text-muted-foreground group-hover:translate-x-1 transition-transform" />
          </motion.div>
        </Link>
      </div>
    </DashboardLayout>
  );
}
