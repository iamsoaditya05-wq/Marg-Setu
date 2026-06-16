'use client';

import { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { Wind, AlertTriangle, Plus, Loader2 } from 'lucide-react';
import DashboardLayout from '@/components/layout/DashboardLayout';
import { pollutionAPI } from '@/lib/api';
import { aqiLevel, timeAgo, cn } from '@/lib/utils';
import { Button } from '@/components/ui/button';

const aqiBg: Record<string, string> = {
  Good: 'bg-green-500/10 border-green-500/20',
  Moderate: 'bg-yellow-500/10 border-yellow-500/20',
  'Unhealthy for Sensitive': 'bg-orange-500/10 border-orange-500/20',
  Unhealthy: 'bg-red-500/10 border-red-500/20',
  'Very Unhealthy': 'bg-purple-500/10 border-purple-500/20',
  Hazardous: 'bg-red-900/20 border-red-900/20',
};

export default function PollutionPage() {
  const [reports, setReports] = useState<any[]>([]);
  const [heatmapData, setHeatmapData] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    Promise.all([pollutionAPI.getAll(), pollutionAPI.getHeatmap()])
      .then(([r, h]) => { setReports(r.data.data); setHeatmapData(h.data.data); })
      .catch(console.error)
      .finally(() => setLoading(false));
  }, []);

  const avgAQI = heatmapData.reduce((s, r) => s + (r.aqiLevel || 0), 0) / (heatmapData.length || 1);
  const aqiInfo = aqiLevel(Math.round(avgAQI));

  return (
    <DashboardLayout title="Pollution Monitor">
      <div className="space-y-6">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-2xl font-bold">Pollution Monitor</h2>
            <p className="text-muted-foreground text-sm">Air quality and pollution tracking across Bhopal</p>
          </div>
          <Button size="sm" className="bg-gradient-to-r from-purple-600 to-purple-500">
            <Plus className="w-4 h-4 mr-1.5" /> Report Pollution
          </Button>
        </div>

        {/* AQI Overview */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          {[
            { label: 'Average AQI', value: Math.round(avgAQI) || 'N/A', color: aqiInfo.color, unit: '' },
            { label: 'Active Reports', value: heatmapData.length, color: 'text-orange-500', unit: '' },
            { label: 'Avg PM2.5', value: Math.round(heatmapData.reduce((s, r) => s + (r.pm25 || 0), 0) / (heatmapData.length || 1)) || 'N/A', color: 'text-red-500', unit: 'μg/m³' },
            { label: 'Avg PM10', value: Math.round(heatmapData.reduce((s, r) => s + (r.pm10 || 0), 0) / (heatmapData.length || 1)) || 'N/A', color: 'text-purple-500', unit: 'μg/m³' },
          ].map((stat, i) => (
            <motion.div key={i} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.05 }}
              className="glass rounded-xl p-4 border border-white/10 text-center">
              <p className={`text-2xl font-bold ${stat.color}`}>{stat.value}{stat.unit && <span className="text-xs ml-1 text-muted-foreground">{stat.unit}</span>}</p>
              <p className="text-xs text-muted-foreground mt-1">{stat.label}</p>
              {i === 0 && <p className={`text-xs font-medium mt-1 ${aqiInfo.color}`}>{aqiInfo.label}</p>}
            </motion.div>
          ))}
        </div>

        {/* AQI Scale */}
        <div className="glass rounded-2xl border border-white/10 p-5">
          <h3 className="font-semibold mb-3 text-sm">AQI Scale Reference</h3>
          <div className="flex items-center gap-1">
            {[
              { range: '0-50', label: 'Good', color: 'bg-green-500' },
              { range: '51-100', label: 'Moderate', color: 'bg-yellow-500' },
              { range: '101-150', label: 'Sensitive', color: 'bg-orange-400' },
              { range: '151-200', label: 'Unhealthy', color: 'bg-red-500' },
              { range: '201-300', label: 'Very Unhealthy', color: 'bg-purple-500' },
              { range: '300+', label: 'Hazardous', color: 'bg-red-900' },
            ].map((item, i) => (
              <div key={i} className="flex-1 text-center">
                <div className={`h-3 rounded ${item.color} mb-1`} />
                <p className="text-[9px] text-muted-foreground hidden sm:block">{item.range}</p>
                <p className="text-[9px] text-muted-foreground hidden md:block">{item.label}</p>
              </div>
            ))}
          </div>
        </div>

        {/* Reports List */}
        {loading ? (
          <div className="flex items-center justify-center py-12"><Loader2 className="w-6 h-6 animate-spin text-muted-foreground" /></div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {(reports || []).slice(0, 10).map((report: any, i: number) => {
              const aqi = aqiLevel(report.aqiLevel || 0);
              return (
                <motion.div key={report.id} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.05 }}
                  className={cn('rounded-xl border p-4', aqiBg[aqi.label] || 'bg-muted/30 border-border')}>
                  <div className="flex items-start justify-between mb-2">
                    <div className="flex items-center gap-2">
                      <Wind className="w-4 h-4 text-purple-500" />
                      <span className="text-sm font-medium">{report.type?.replace('_', ' ')}</span>
                    </div>
                    {report.aqiLevel && (
                      <div className="text-right">
                        <span className={`text-lg font-bold ${aqi.color}`}>{report.aqiLevel}</span>
                        <p className="text-[10px] text-muted-foreground">AQI</p>
                      </div>
                    )}
                  </div>
                  <p className="text-xs text-muted-foreground mb-2">{report.address || report.ward || 'Bhopal'}</p>
                  <div className="grid grid-cols-3 gap-2 text-xs">
                    {report.pm25 && <div className="glass rounded p-1 text-center"><p className="font-medium">{report.pm25}</p><p className="text-muted-foreground">PM2.5</p></div>}
                    {report.pm10 && <div className="glass rounded p-1 text-center"><p className="font-medium">{report.pm10}</p><p className="text-muted-foreground">PM10</p></div>}
                    {report.co2 && <div className="glass rounded p-1 text-center"><p className="font-medium">{report.co2}</p><p className="text-muted-foreground">CO₂</p></div>}
                  </div>
                  <p className="text-[10px] text-muted-foreground mt-2">{timeAgo(report.createdAt)}</p>
                </motion.div>
              );
            })}
          </div>
        )}

        {!loading && (reports || []).length === 0 && (
          <div className="text-center py-16 text-muted-foreground">
            <Wind className="w-12 h-12 mx-auto mb-3 opacity-40" />
            <p>No pollution reports</p>
          </div>
        )}
      </div>
    </DashboardLayout>
  );
}
