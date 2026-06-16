'use client';

import { useState, useRef } from 'react';
import { useRouter } from 'next/navigation';
import { motion } from 'framer-motion';
import { useDispatch, useSelector } from 'react-redux';
import { MapPin, Upload, AlertTriangle, X, CheckCircle, Crosshair, Loader2 } from 'lucide-react';
import DashboardLayout from '@/components/layout/DashboardLayout';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { createComplaint } from '@/store/slices/complaintSlice';
import { AppDispatch, RootState } from '@/store';
import { cn } from '@/lib/utils';

const categories = [
  { value: 'POTHOLE', label: 'Pothole', emoji: '🕳️' },
  { value: 'DAMAGED_ROAD', label: 'Damaged Road', emoji: '🛣️' },
  { value: 'BROKEN_DRAINAGE', label: 'Broken Drainage', emoji: '💧' },
  { value: 'WATERLOGGING', label: 'Waterlogging', emoji: '🌊' },
  { value: 'CONSTRUCTION_BLOCKAGE', label: 'Construction Block', emoji: '🚧' },
  { value: 'ROAD_CLOSURE', label: 'Road Closure', emoji: '🚫' },
  { value: 'POLLUTION', label: 'Pollution', emoji: '💨' },
  { value: 'GARBAGE', label: 'Garbage', emoji: '🗑️' },
  { value: 'OTHER', label: 'Other', emoji: '📍' },
];

const severities = [
  { value: 'LOW', label: 'Low', color: 'border-green-500 text-green-500', bg: 'bg-green-500' },
  { value: 'MEDIUM', label: 'Medium', color: 'border-yellow-500 text-yellow-500', bg: 'bg-yellow-500' },
  { value: 'HIGH', label: 'High', color: 'border-orange-500 text-orange-500', bg: 'bg-orange-500' },
  { value: 'CRITICAL', label: 'Critical', color: 'border-red-500 text-red-500', bg: 'bg-red-500' },
];

export default function ReportIssuePage() {
  const router = useRouter();
  const dispatch = useDispatch<AppDispatch>();
  const { loading, error } = useSelector((s: RootState) => s.complaints);
  const fileRef = useRef<HTMLInputElement>(null);

  const [form, setForm] = useState({
    title: '', description: '', category: '', severity: 'MEDIUM',
    latitude: '', longitude: '', address: '', ward: '',
  });
  const [images, setImages] = useState<File[]>([]);
  const [previews, setPreviews] = useState<string[]>([]);
  const [locating, setLocating] = useState(false);
  const [submitted, setSubmitted] = useState(false);

  const getLocation = () => {
    setLocating(true);
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        setForm((prev) => ({
          ...prev,
          latitude: pos.coords.latitude.toString(),
          longitude: pos.coords.longitude.toString(),
        }));
        setLocating(false);
      },
      () => {
        // Bhopal center as fallback
        setForm((prev) => ({ ...prev, latitude: '23.2599', longitude: '77.4126' }));
        setLocating(false);
      }
    );
  };

  const handleImages = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files || []).slice(0, 5);
    setImages(files);
    setPreviews(files.map((f) => URL.createObjectURL(f)));
  };

  const removeImage = (i: number) => {
    setImages((prev) => prev.filter((_, idx) => idx !== i));
    setPreviews((prev) => prev.filter((_, idx) => idx !== i));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.latitude || !form.longitude) {
      alert('Please set your location first');
      return;
    }
    const fd = new FormData();
    Object.entries(form).forEach(([k, v]) => fd.append(k, v));
    images.forEach((img) => fd.append('images', img));

    const result = await dispatch(createComplaint(fd));
    if (createComplaint.fulfilled.match(result)) {
      setSubmitted(true);
      setTimeout(() => router.push('/dashboard'), 2000);
    }
  };

  if (submitted) {
    return (
      <DashboardLayout title="Report Issue">
        <div className="flex flex-col items-center justify-center min-h-[60vh]">
          <motion.div initial={{ scale: 0 }} animate={{ scale: 1 }} className="text-center">
            <div className="w-20 h-20 rounded-full bg-green-500/10 flex items-center justify-center mx-auto mb-4">
              <CheckCircle className="w-10 h-10 text-green-500" />
            </div>
            <h2 className="text-2xl font-bold mb-2">Issue Reported!</h2>
            <p className="text-muted-foreground">+10 reward points earned. Redirecting to dashboard...</p>
          </motion.div>
        </div>
      </DashboardLayout>
    );
  }

  return (
    <DashboardLayout title="Report Issue">
      <div className="max-w-2xl mx-auto">
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}>
          <div className="mb-6">
            <h2 className="text-2xl font-bold mb-1">Report a Road Issue</h2>
            <p className="text-muted-foreground text-sm">Help improve Bhopal's infrastructure by reporting issues in your area</p>
          </div>

          {error && (
            <div className="mb-4 p-3 rounded-lg bg-red-500/10 border border-red-500/20 text-red-500 text-sm">
              {error}
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-6">
            {/* Category */}
            <div className="glass rounded-2xl border border-white/10 p-5">
              <Label className="text-base font-semibold mb-3 block">Issue Type *</Label>
              <div className="grid grid-cols-3 sm:grid-cols-4 md:grid-cols-5 gap-2">
                {categories.map((cat) => (
                  <button key={cat.value} type="button"
                    onClick={() => setForm({ ...form, category: cat.value })}
                    className={cn(
                      'flex flex-col items-center gap-1 p-3 rounded-xl border text-xs font-medium transition-all',
                      form.category === cat.value
                        ? 'border-primary bg-primary/10 text-primary'
                        : 'border-border hover:border-primary/50 hover:bg-accent text-muted-foreground'
                    )}>
                    <span className="text-xl">{cat.emoji}</span>
                    <span className="text-center leading-tight">{cat.label}</span>
                  </button>
                ))}
              </div>
            </div>

            {/* Title & Description */}
            <div className="glass rounded-2xl border border-white/10 p-5 space-y-4">
              <div className="space-y-1.5">
                <Label htmlFor="title">Issue Title *</Label>
                <Input id="title" placeholder="e.g., Large pothole near DB City mall"
                  value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })}
                  required className="bg-background/50" />
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="description">Description *</Label>
                <textarea id="description" placeholder="Describe the issue in detail..."
                  value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })}
                  required rows={4}
                  className="w-full px-3 py-2 rounded-md border border-input bg-background/50 text-sm resize-none focus:outline-none focus:ring-2 focus:ring-ring" />
              </div>
            </div>

            {/* Severity */}
            <div className="glass rounded-2xl border border-white/10 p-5">
              <Label className="text-base font-semibold mb-3 block">Severity Level</Label>
              <div className="grid grid-cols-4 gap-2">
                {severities.map((sev) => (
                  <button key={sev.value} type="button"
                    onClick={() => setForm({ ...form, severity: sev.value })}
                    className={cn(
                      'py-2.5 px-3 rounded-xl border text-sm font-medium transition-all',
                      form.severity === sev.value
                        ? `${sev.color} bg-current/10`
                        : 'border-border text-muted-foreground hover:border-primary/50'
                    )}>
                    {sev.label}
                  </button>
                ))}
              </div>
            </div>

            {/* Location */}
            <div className="glass rounded-2xl border border-white/10 p-5 space-y-3">
              <Label className="text-base font-semibold block">Location *</Label>
              <Button type="button" onClick={getLocation} variant="outline" disabled={locating} className="w-full">
                {locating ? <Loader2 className="w-4 h-4 mr-2 animate-spin" /> : <Crosshair className="w-4 h-4 mr-2" />}
                {locating ? 'Getting Location...' : 'Use My Current Location'}
              </Button>
              {form.latitude && (
                <div className="flex items-center gap-2 text-sm text-green-500">
                  <MapPin className="w-4 h-4" />
                  <span>Location set: {parseFloat(form.latitude).toFixed(4)}, {parseFloat(form.longitude).toFixed(4)}</span>
                </div>
              )}
              <Input placeholder="Street Address (optional)" value={form.address}
                onChange={(e) => setForm({ ...form, address: e.target.value })} className="bg-background/50" />
              <Input placeholder="Ward / Area" value={form.ward}
                onChange={(e) => setForm({ ...form, ward: e.target.value })} className="bg-background/50" />
            </div>

            {/* Images */}
            <div className="glass rounded-2xl border border-white/10 p-5">
              <Label className="text-base font-semibold mb-3 block">Photos (up to 5)</Label>
              <button type="button" onClick={() => fileRef.current?.click()}
                className="w-full border-2 border-dashed border-border hover:border-primary/50 rounded-xl p-8 text-center transition-all">
                <Upload className="w-8 h-8 mx-auto mb-2 text-muted-foreground" />
                <p className="text-sm text-muted-foreground">Click to upload photos</p>
                <p className="text-xs text-muted-foreground mt-1">JPEG, PNG, WebP up to 5MB each</p>
              </button>
              <input ref={fileRef} type="file" multiple accept="image/*" onChange={handleImages} className="hidden" />
              {previews.length > 0 && (
                <div className="grid grid-cols-3 gap-2 mt-3">
                  {previews.map((src, i) => (
                    <div key={i} className="relative rounded-lg overflow-hidden aspect-square">
                      <img src={src} alt="" className="w-full h-full object-cover" />
                      <button type="button" onClick={() => removeImage(i)}
                        className="absolute top-1 right-1 w-5 h-5 rounded-full bg-red-500 text-white flex items-center justify-center">
                        <X className="w-3 h-3" />
                      </button>
                    </div>
                  ))}
                </div>
              )}
            </div>

            <Button type="submit" disabled={loading || !form.category || !form.title || !form.description}
              className="w-full bg-gradient-to-r from-blue-600 to-blue-500 h-12 text-base font-semibold">
              {loading ? <><Loader2 className="w-5 h-5 mr-2 animate-spin" /> Submitting...</> : <>
                <AlertTriangle className="w-5 h-5 mr-2" /> Submit Report
              </>}
            </Button>
          </form>
        </motion.div>
      </div>
    </DashboardLayout>
  );
}
