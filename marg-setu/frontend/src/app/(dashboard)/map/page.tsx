'use client';

import { useEffect, useState } from 'react';
import dynamic from 'next/dynamic';
import { motion } from 'framer-motion';
import { MapPin, AlertTriangle, Wind, Construction, Filter } from 'lucide-react';
import DashboardLayout from '@/components/layout/DashboardLayout';
import { complaintAPI, trafficAPI, pollutionAPI } from '@/lib/api';
import { Button } from '@/components/ui/button';
import { cn, mapSeverityToColor } from '@/lib/utils';

// Dynamically import map to avoid SSR issues
const MapView = dynamic(() => import('@/components/map/MapView'), { ssr: false, loading: () => (
  <div className="w-full h-full flex items-center justify-center bg-muted rounded-2xl">
    <div className="text-center">
      <MapPin className="w-10 h-10 mx-auto mb-2 text-muted-foreground animate-pulse" />
      <p className="text-muted-foreground">Loading Map...</p>
    </div>
  </div>
) });

const legend = [
  { color: '#ef4444', label: 'Critical' },
  { color: '#f97316', label: 'High' },
  { color: '#eab308', label: 'Medium' },
  { color: '#22c55e', label: 'Low / Safe' },
];

const filters = [
  { key: 'complaints', label: 'Complaints', icon: AlertTriangle },
  { key: 'traffic', label: 'Traffic', icon: Construction },
  { key: 'pollution', label: 'Pollution', icon: Wind },
];

export default function MapPage() {
  const [complaints, setComplaints] = useState<any[]>([]);
  const [trafficAlerts, setTrafficAlerts] = useState<any[]>([]);
  const [pollutionData, setPollutionData] = useState<any[]>([]);
  const [activeFilters, setActiveFilters] = useState<string[]>(['complaints', 'traffic', 'pollution']);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const load = async () => {
      try {
        const [c, t, p] = await Promise.all([
          complaintAPI.getMapData(),
          trafficAPI.getAlerts(),
          pollutionAPI.getHeatmap(),
        ]);
        setComplaints(c.data.data || []);
        setTrafficAlerts(t.data.data || []);
        setPollutionData(p.data.data || []);
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    };
    load();
  }, []);

  const toggleFilter = (key: string) => {
    setActiveFilters((prev) =>
      prev.includes(key) ? prev.filter((f) => f !== key) : [...prev, key]
    );
  };

  const markers = [
    ...(activeFilters.includes('complaints') ? complaints.map((c) => ({
      id: c.id, lat: c.latitude, lng: c.longitude,
      color: mapSeverityToColor(c.severity),
      title: c.title, type: 'complaint', data: c,
    })) : []),
    ...(activeFilters.includes('traffic') ? trafficAlerts.map((t) => ({
      id: t.id, lat: t.latitude, lng: t.longitude,
      color: '#f97316', title: t.title, type: 'traffic', data: t,
    })) : []),
    ...(activeFilters.includes('pollution') ? pollutionData.map((p) => ({
      id: p.id || Math.random(), lat: p.latitude, lng: p.longitude,
      color: '#a855f7', title: `AQI: ${p.aqiLevel || '?'}`, type: 'pollution', data: p,
    })) : []),
  ];

  return (
    <DashboardLayout title="Live Map">
      <div className="flex flex-col gap-4 h-full">
        {/* Controls */}
        <div className="flex flex-wrap items-center gap-3">
          <div className="flex items-center gap-2 flex-wrap">
            {filters.map((f) => (
              <button key={f.key} onClick={() => toggleFilter(f.key)}
                className={cn(
                  'flex items-center gap-1.5 px-3 py-1.5 rounded-lg border text-sm font-medium transition-all',
                  activeFilters.includes(f.key)
                    ? 'border-primary bg-primary/10 text-primary'
                    : 'border-border text-muted-foreground hover:border-primary/50'
                )}>
                <f.icon className="w-3.5 h-3.5" />
                {f.label}
              </button>
            ))}
          </div>
          <div className="ml-auto flex items-center gap-3 text-xs text-muted-foreground">
            {legend.map((l) => (
              <div key={l.label} className="flex items-center gap-1.5">
                <span className="w-3 h-3 rounded-full" style={{ background: l.color }} />
                {l.label}
              </div>
            ))}
          </div>
        </div>

        {/* Map */}
        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="flex-1 rounded-2xl overflow-hidden border border-border/50 min-h-[500px]">
          {!loading && (
            <MapView
              center={[23.2599, 77.4126]}
              zoom={13}
              markers={markers}
            />
          )}
          {loading && (
            <div className="w-full h-full flex items-center justify-center bg-muted/30 rounded-2xl min-h-[500px]">
              <div className="text-center">
                <MapPin className="w-10 h-10 mx-auto mb-2 text-blue-500 animate-pulse" />
                <p className="text-muted-foreground">Loading map data...</p>
              </div>
            </div>
          )}
        </motion.div>

        {/* Stats bar */}
        <div className="grid grid-cols-3 gap-3">
          {[
            { label: 'Active Issues', value: complaints.length, color: 'text-orange-500', icon: AlertTriangle },
            { label: 'Traffic Alerts', value: trafficAlerts.length, color: 'text-red-500', icon: Construction },
            { label: 'Pollution Points', value: pollutionData.length, color: 'text-purple-500', icon: Wind },
          ].map((s, i) => (
            <div key={i} className="glass rounded-xl p-3 border border-white/10 flex items-center gap-3">
              <s.icon className={`w-5 h-5 ${s.color}`} />
              <div>
                <p className="text-lg font-bold">{s.value}</p>
                <p className="text-xs text-muted-foreground">{s.label}</p>
              </div>
            </div>
          ))}
        </div>
      </div>
    </DashboardLayout>
  );
}
