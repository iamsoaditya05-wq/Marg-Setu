'use client';

import { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { Activity, AlertTriangle, MapPin, Clock, Construction } from 'lucide-react';
import DashboardLayout from '@/components/layout/DashboardLayout';
import { trafficAPI } from '@/lib/api';
import { severityColor, timeAgo, cn } from '@/lib/utils';

export default function TrafficPage() {
  const [alerts, setAlerts] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    trafficAPI.getAlerts()
      .then((res) => setAlerts(res.data.data))
      .catch(console.error)
      .finally(() => setLoading(false));
  }, []);

  const critical = alerts.filter((a) => a.severity === 'CRITICAL');
  const high = alerts.filter((a) => a.severity === 'HIGH');
  const others = alerts.filter((a) => !['CRITICAL', 'HIGH'].includes(a.severity));

  return (
    <DashboardLayout title="Traffic">
      <div className="space-y-6">
        <div>
          <h2 className="text-2xl font-bold">Traffic & Road Alerts</h2>
          <p className="text-muted-foreground text-sm">Live traffic diversions, closures, and hazard alerts for Bhopal</p>
        </div>

        {/* Stats */}
        <div className="grid grid-cols-3 gap-4">
          {[
            { label: 'Critical Alerts', value: critical.length, color: 'text-red-500', bg: 'bg-red-500/10', icon: AlertTriangle },
            { label: 'High Priority', value: high.length, color: 'text-orange-500', bg: 'bg-orange-500/10', icon: Construction },
            { label: 'Total Active', value: alerts.length, color: 'text-blue-500', bg: 'bg-blue-500/10', icon: Activity },
          ].map((s, i) => (
            <div key={i} className="glass rounded-xl p-4 border border-white/10">
              <div className={`w-9 h-9 rounded-lg ${s.bg} flex items-center justify-center mb-2`}>
                <s.icon className={`w-4.5 h-4.5 ${s.color}`} />
              </div>
              <p className="text-2xl font-bold">{s.value}</p>
              <p className="text-xs text-muted-foreground">{s.label}</p>
            </div>
          ))}
        </div>

        {/* Live ticker */}
        {critical.length > 0 && (
          <div className="flex items-center gap-3 p-3 rounded-xl bg-red-500/10 border border-red-500/20">
            <AlertTriangle className="w-4 h-4 text-red-500 flex-shrink-0 animate-pulse" />
            <div className="overflow-hidden">
              <p className="text-sm text-red-400 font-medium animate-marquee whitespace-nowrap">
                🚨 CRITICAL: {critical.map((a) => a.title).join(' | ')}
              </p>
            </div>
          </div>
        )}

        {/* Alert list */}
        {loading ? (
          <div className="space-y-3">
            {Array.from({ length: 4 }).map((_, i) => <div key={i} className="glass rounded-xl h-24 shimmer border border-white/10" />)}
          </div>
        ) : (
          <div className="space-y-3">
            {alerts.map((alert, i) => (
              <motion.div key={alert.id} initial={{ opacity: 0, x: -10 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: i * 0.05 }}
                className="glass rounded-xl border border-white/10 p-4">
                <div className="flex items-start gap-3">
                  <div className={cn('w-9 h-9 rounded-lg flex items-center justify-center flex-shrink-0', {
                    'bg-red-500/10': alert.severity === 'CRITICAL',
                    'bg-orange-500/10': alert.severity === 'HIGH',
                    'bg-yellow-500/10': alert.severity === 'MEDIUM',
                    'bg-green-500/10': alert.severity === 'LOW',
                  })}>
                    <Construction className={cn('w-4 h-4', {
                      'text-red-500': alert.severity === 'CRITICAL',
                      'text-orange-500': alert.severity === 'HIGH',
                      'text-yellow-500': alert.severity === 'MEDIUM',
                      'text-green-500': alert.severity === 'LOW',
                    })} />
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center justify-between gap-2">
                      <h4 className="font-medium text-sm">{alert.title}</h4>
                      <span className={cn('text-xs px-2 py-0.5 rounded-full border', severityColor(alert.severity))}>
                        {alert.severity}
                      </span>
                    </div>
                    {alert.description && <p className="text-xs text-muted-foreground mt-1">{alert.description}</p>}
                    <div className="flex items-center gap-3 mt-2 text-xs text-muted-foreground">
                      {alert.address && <span className="flex items-center gap-1"><MapPin className="w-3 h-3" />{alert.address}</span>}
                      <span className="flex items-center gap-1"><Clock className="w-3 h-3" />{timeAgo(alert.createdAt)}</span>
                      {alert.endsAt && <span className="flex items-center gap-1 text-orange-500"><Clock className="w-3 h-3" />Ends {timeAgo(alert.endsAt)}</span>}
                    </div>
                  </div>
                </div>
              </motion.div>
            ))}
          </div>
        )}

        {!loading && alerts.length === 0 && (
          <div className="text-center py-16 text-muted-foreground">
            <Activity className="w-12 h-12 mx-auto mb-3 opacity-40" />
            <p>No active traffic alerts</p>
            <p className="text-sm mt-1">All roads in Bhopal are clear 🎉</p>
          </div>
        )}
      </div>
    </DashboardLayout>
  );
}
