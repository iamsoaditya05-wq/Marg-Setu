'use client';

import { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer,
  PieChart, Pie, Cell, AreaChart, Area, Legend,
} from 'recharts';
import { TrendingUp, BarChart3, AlertTriangle, CheckCircle } from 'lucide-react';
import DashboardLayout from '@/components/layout/DashboardLayout';
import { analyticsAPI } from '@/lib/api';
import { formatDate } from '@/lib/utils';

const COLORS = ['#3b82f6', '#8b5cf6', '#f97316', '#22c55e', '#ef4444', '#eab308'];

export default function AnalyticsPage() {
  const [stats, setStats] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    analyticsAPI.getDashboard()
      .then((res) => setStats(res.data.data))
      .catch(console.error)
      .finally(() => setLoading(false));
  }, []);

  if (loading) return (
    <DashboardLayout title="Analytics">
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {Array.from({ length: 4 }).map((_, i) => (
          <div key={i} className="glass rounded-2xl border border-white/10 h-64 shimmer" />
        ))}
      </div>
    </DashboardLayout>
  );

  const overview = stats?.overview || {};

  return (
    <DashboardLayout title="Analytics">
      <div className="space-y-6">
        {/* Header */}
        <div>
          <h2 className="text-2xl font-bold">Infrastructure Analytics</h2>
          <p className="text-muted-foreground text-sm">Real-time insights for Bhopal's urban infrastructure</p>
        </div>

        {/* KPI Cards */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          {[
            { label: 'Total Complaints', value: overview.totalComplaints, icon: AlertTriangle, color: 'text-orange-500', bg: 'bg-orange-500/10' },
            { label: 'Resolved', value: overview.resolvedComplaints, icon: CheckCircle, color: 'text-green-500', bg: 'bg-green-500/10' },
            { label: 'Resolution Rate', value: `${overview.resolutionRate}%`, icon: TrendingUp, color: 'text-blue-500', bg: 'bg-blue-500/10' },
            { label: 'Avg Fix Time', value: `${overview.avgResolutionTime}d`, icon: BarChart3, color: 'text-purple-500', bg: 'bg-purple-500/10' },
          ].map((card, i) => (
            <motion.div key={i} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.05 }}
              className="glass rounded-xl p-4 border border-white/10">
              <div className={`w-9 h-9 rounded-lg ${card.bg} flex items-center justify-center mb-3`}>
                <card.icon className={`w-4.5 h-4.5 ${card.color}`} />
              </div>
              <p className="text-2xl font-bold">{card.value}</p>
              <p className="text-xs text-muted-foreground mt-0.5">{card.label}</p>
            </motion.div>
          ))}
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {/* Weekly Trend */}
          <div className="glass rounded-2xl border border-white/10 p-5">
            <h3 className="font-semibold mb-4">Weekly Complaint Trend</h3>
            <ResponsiveContainer width="100%" height={220}>
              <AreaChart data={stats?.weeklyTrend || []}>
                <defs>
                  <linearGradient id="colorCount" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#3b82f6" stopOpacity={0.3} />
                    <stop offset="95%" stopColor="#3b82f6" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.05)" />
                <XAxis dataKey="date" tick={{ fontSize: 10, fill: '#94a3b8' }} />
                <YAxis tick={{ fontSize: 10, fill: '#94a3b8' }} />
                <Tooltip contentStyle={{ background: '#0f172a', border: '1px solid rgba(255,255,255,0.1)', borderRadius: '8px', fontSize: '12px' }} />
                <Area type="monotone" dataKey="count" stroke="#3b82f6" fill="url(#colorCount)" strokeWidth={2} name="Complaints" />
              </AreaChart>
            </ResponsiveContainer>
          </div>

          {/* Category Breakdown */}
          <div className="glass rounded-2xl border border-white/10 p-5">
            <h3 className="font-semibold mb-4">Issues by Category</h3>
            <ResponsiveContainer width="100%" height={220}>
              <PieChart>
                <Pie data={stats?.categoryBreakdown || []} dataKey="count" nameKey="category" cx="50%" cy="50%" outerRadius={80} label={({ category }) => category?.split('_')[0]}>
                  {(stats?.categoryBreakdown || []).map((_: any, i: number) => (
                    <Cell key={i} fill={COLORS[i % COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip contentStyle={{ background: '#0f172a', border: '1px solid rgba(255,255,255,0.1)', borderRadius: '8px', fontSize: '12px' }} />
              </PieChart>
            </ResponsiveContainer>
          </div>

          {/* Severity Breakdown */}
          <div className="glass rounded-2xl border border-white/10 p-5">
            <h3 className="font-semibold mb-4">Severity Distribution</h3>
            <ResponsiveContainer width="100%" height={220}>
              <BarChart data={stats?.severityBreakdown || []}>
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.05)" />
                <XAxis dataKey="severity" tick={{ fontSize: 11, fill: '#94a3b8' }} />
                <YAxis tick={{ fontSize: 11, fill: '#94a3b8' }} />
                <Tooltip contentStyle={{ background: '#0f172a', border: '1px solid rgba(255,255,255,0.1)', borderRadius: '8px', fontSize: '12px' }} />
                <Bar dataKey="count" name="Count" radius={[4, 4, 0, 0]}>
                  {(stats?.severityBreakdown || []).map(({ severity }: any, i: number) => (
                    <Cell key={i} fill={
                      severity === 'CRITICAL' ? '#ef4444' :
                      severity === 'HIGH' ? '#f97316' :
                      severity === 'MEDIUM' ? '#eab308' : '#22c55e'
                    } />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>

          {/* Top Wards */}
          <div className="glass rounded-2xl border border-white/10 p-5">
            <h3 className="font-semibold mb-4">Most Affected Wards</h3>
            <div className="space-y-3">
              {(stats?.wardBreakdown || []).map(({ ward, count }: any, i: number) => {
                const max = Math.max(...(stats?.wardBreakdown || []).map((w: any) => w.count));
                return (
                  <div key={i}>
                    <div className="flex justify-between text-sm mb-1">
                      <span className="text-muted-foreground">{ward || 'Unknown'}</span>
                      <span className="font-medium">{count}</span>
                    </div>
                    <div className="h-2 bg-muted rounded-full">
                      <motion.div initial={{ width: 0 }} animate={{ width: `${(count / max) * 100}%` }}
                        transition={{ delay: i * 0.1 + 0.3 }}
                        className="h-full rounded-full bg-gradient-to-r from-blue-500 to-purple-500" />
                    </div>
                  </div>
                );
              })}
              {(!stats?.wardBreakdown || stats.wardBreakdown.length === 0) && (
                <p className="text-muted-foreground text-sm text-center py-8">No data available</p>
              )}
            </div>
          </div>
        </div>
      </div>
    </DashboardLayout>
  );
}
