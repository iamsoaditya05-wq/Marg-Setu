'use client';

import { motion } from 'framer-motion';
import Link from 'next/link';
import {
  MapPin, AlertTriangle, BarChart3, Zap, Shield, Users,
  ArrowRight, CheckCircle, Activity, Wind, Construction,
  ChevronRight, Star, Phone, Mail
} from 'lucide-react';
import { Button } from '@/components/ui/button';

const features = [
  { icon: AlertTriangle, title: 'Smart Reporting', desc: 'AI-powered issue detection for potholes, waterlogging, broken drainage with GPS tagging', color: 'text-orange-500', bg: 'bg-orange-500/10' },
  { icon: MapPin, title: 'GIS Live Map', desc: 'Interactive map showing all incidents, projects, and pollution hotspots with color coding', color: 'text-blue-500', bg: 'bg-blue-500/10' },
  { icon: Activity, title: 'Traffic Intelligence', desc: 'Real-time traffic diversions, alternate routes, and congestion prediction', color: 'text-green-500', bg: 'bg-green-500/10' },
  { icon: Wind, title: 'Pollution Monitor', desc: 'Live AQI, PM2.5, PM10 heatmaps with pollution alerts for residents', color: 'text-purple-500', bg: 'bg-purple-500/10' },
  { icon: Construction, title: 'Project Tracker', desc: 'Track ongoing road projects, budgets, timelines, and contractor progress', color: 'text-yellow-500', bg: 'bg-yellow-500/10' },
  { icon: Zap, title: 'AI Priority Engine', desc: 'Auto-prioritizes complaints based on severity, traffic, and proximity to hospitals', color: 'text-red-500', bg: 'bg-red-500/10' },
];

const stats = [
  { value: '2,400+', label: 'Issues Reported', icon: AlertTriangle },
  { value: '89%', label: 'Resolution Rate', icon: CheckCircle },
  { value: '50K+', label: 'Citizens Engaged', icon: Users },
  { value: '4.2 days', label: 'Avg Resolution', icon: Zap },
];

const roles = [
  { title: 'Citizen', desc: 'Report issues, track status, earn rewards', color: 'from-blue-500 to-cyan-500', items: ['Report potholes & flooding', 'Upload photo evidence', 'View complaint status', 'Earn reward points'] },
  { title: 'Municipal Officer', desc: 'Review, assign and track resolutions', color: 'from-purple-500 to-pink-500', items: ['Verify complaints', 'Assign repair teams', 'Update statuses', 'Analytics dashboard'] },
  { title: 'Contractor', desc: 'Receive tasks and update progress', color: 'from-orange-500 to-red-500', items: ['View assigned tasks', 'Upload work progress', 'Update completion dates', 'Progress reporting'] },
];

export default function HomePage() {
  return (
    <div className="min-h-screen smart-city-bg">
      {/* Navbar */}
      <nav className="sticky top-0 z-50 glass-dark border-b border-white/10">
        <div className="container mx-auto px-4 py-4 flex items-center justify-between">
          <motion.div initial={{ opacity: 0, x: -20 }} animate={{ opacity: 1, x: 0 }} className="flex items-center gap-2">
            <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-blue-500 to-orange-500 flex items-center justify-center">
              <MapPin className="w-5 h-5 text-white" />
            </div>
            <div>
              <span className="font-bold text-xl gradient-text">Marg Setu</span>
              <p className="text-[10px] text-muted-foreground leading-none">Smart Bhopal Infrastructure</p>
            </div>
          </motion.div>
          <div className="hidden md:flex items-center gap-6">
            <Link href="#features" className="text-sm text-muted-foreground hover:text-foreground transition-colors">Features</Link>
            <Link href="#about" className="text-sm text-muted-foreground hover:text-foreground transition-colors">About</Link>
            <Link href="/login">
              <Button variant="ghost" size="sm">Login</Button>
            </Link>
            <Link href="/register">
              <Button size="sm" className="bg-gradient-to-r from-blue-600 to-blue-500 hover:from-blue-500 hover:to-blue-600">
                Get Started <ArrowRight className="ml-1 w-4 h-4" />
              </Button>
            </Link>
          </div>
          <Link href="/login" className="md:hidden">
            <Button size="sm">Login</Button>
          </Link>
        </div>
      </nav>

      {/* Hero */}
      <section className="container mx-auto px-4 py-20 text-center relative">
        <motion.div initial={{ opacity: 0, y: 30 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.7 }}>
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full border border-blue-500/30 bg-blue-500/10 text-blue-400 text-sm mb-6">
            <span className="w-2 h-2 bg-blue-400 rounded-full animate-pulse" />
            Live — Bhopal Smart City Initiative
          </div>
          <h1 className="text-5xl md:text-7xl font-extrabold mb-6 leading-tight">
            <span className="gradient-text">Marg Setu</span>
            <br />
            <span className="text-foreground text-3xl md:text-4xl font-semibold">Smart Infrastructure Monitor</span>
          </h1>
          <p className="text-muted-foreground text-lg md:text-xl max-w-2xl mx-auto mb-10 leading-relaxed">
            Empowering citizens to report road damage, pollution, and traffic issues while connecting them
            with municipal authorities for faster resolution across Bhopal.
          </p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <Link href="/register">
              <Button size="lg" className="px-8 bg-gradient-to-r from-blue-600 to-blue-500 hover:from-blue-500 hover:to-blue-600 shadow-lg shadow-blue-500/25">
                Report an Issue <ChevronRight className="ml-1 w-5 h-5" />
              </Button>
            </Link>
            <Link href="/dashboard/map">
              <Button size="lg" variant="outline" className="px-8 border-white/20">
                View Live Map <MapPin className="ml-1 w-5 h-5" />
              </Button>
            </Link>
          </div>
        </motion.div>

        {/* Floating stats */}
        <motion.div initial={{ opacity: 0, y: 40 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.4, duration: 0.7 }}
          className="mt-16 grid grid-cols-2 md:grid-cols-4 gap-4 max-w-3xl mx-auto">
          {stats.map((stat, i) => (
            <div key={i} className="glass rounded-2xl p-4 text-center">
              <stat.icon className="w-5 h-5 mx-auto mb-2 text-blue-400" />
              <div className="text-2xl font-bold text-foreground">{stat.value}</div>
              <div className="text-xs text-muted-foreground">{stat.label}</div>
            </div>
          ))}
        </motion.div>
      </section>

      {/* Features */}
      <section id="features" className="container mx-auto px-4 py-20">
        <motion.div initial={{ opacity: 0 }} whileInView={{ opacity: 1 }} viewport={{ once: true }} className="text-center mb-12">
          <h2 className="text-3xl md:text-4xl font-bold mb-4">Everything You Need</h2>
          <p className="text-muted-foreground text-lg max-w-xl mx-auto">
            A complete platform for urban infrastructure management in Bhopal
          </p>
        </motion.div>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {features.map((f, i) => (
            <motion.div key={i} initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }}
              transition={{ delay: i * 0.1 }} viewport={{ once: true }}
              whileHover={{ y: -4, transition: { duration: 0.2 } }}
              className="glass rounded-2xl p-6 border border-white/10 cursor-default">
              <div className={`w-12 h-12 rounded-xl ${f.bg} flex items-center justify-center mb-4`}>
                <f.icon className={`w-6 h-6 ${f.color}`} />
              </div>
              <h3 className="font-semibold text-lg mb-2">{f.title}</h3>
              <p className="text-muted-foreground text-sm leading-relaxed">{f.desc}</p>
            </motion.div>
          ))}
        </div>
      </section>

      {/* Roles */}
      <section className="container mx-auto px-4 py-20">
        <motion.div initial={{ opacity: 0 }} whileInView={{ opacity: 1 }} viewport={{ once: true }} className="text-center mb-12">
          <h2 className="text-3xl md:text-4xl font-bold mb-4">Built for Everyone</h2>
          <p className="text-muted-foreground text-lg">Tailored experiences for all stakeholders</p>
        </motion.div>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {roles.map((role, i) => (
            <motion.div key={i} initial={{ opacity: 0, scale: 0.95 }} whileInView={{ opacity: 1, scale: 1 }}
              transition={{ delay: i * 0.15 }} viewport={{ once: true }}
              className="glass rounded-2xl p-6 border border-white/10">
              <div className={`inline-block px-3 py-1 rounded-full bg-gradient-to-r ${role.color} text-white text-sm font-medium mb-4`}>
                {role.title}
              </div>
              <p className="text-muted-foreground text-sm mb-4">{role.desc}</p>
              <ul className="space-y-2">
                {role.items.map((item, j) => (
                  <li key={j} className="flex items-center gap-2 text-sm">
                    <CheckCircle className="w-4 h-4 text-green-500 flex-shrink-0" />
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            </motion.div>
          ))}
        </div>
      </section>

      {/* CTA */}
      <section className="container mx-auto px-4 py-20">
        <motion.div initial={{ opacity: 0, scale: 0.95 }} whileInView={{ opacity: 1, scale: 1 }} viewport={{ once: true }}
          className="rounded-3xl bg-gradient-to-br from-blue-600 to-blue-800 p-12 text-center text-white relative overflow-hidden">
          <div className="absolute inset-0 bg-grid-pattern opacity-10" />
          <div className="relative z-10">
            <Shield className="w-12 h-12 mx-auto mb-4 opacity-80" />
            <h2 className="text-3xl md:text-4xl font-bold mb-4">Help Build a Better Bhopal</h2>
            <p className="text-blue-100 text-lg mb-8 max-w-xl mx-auto">
              Join thousands of citizens making their neighborhoods safer and cleaner through collective action.
            </p>
            <Link href="/register">
              <Button size="lg" className="bg-white text-blue-700 hover:bg-blue-50 px-10 font-semibold">
                Join Marg Setu Today <ArrowRight className="ml-2 w-5 h-5" />
              </Button>
            </Link>
          </div>
        </motion.div>
      </section>

      {/* Footer */}
      <footer className="border-t border-border/50 py-10">
        <div className="container mx-auto px-4 flex flex-col md:flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-blue-500 to-orange-500 flex items-center justify-center">
              <MapPin className="w-4 h-4 text-white" />
            </div>
            <span className="font-semibold">Marg Setu</span>
          </div>
          <p className="text-muted-foreground text-sm text-center">
            © 2025 Marg Setu — Smart Bhopal Infrastructure Monitor. Built with ❤️ for Bhopal.
          </p>
          <div className="flex items-center gap-4 text-muted-foreground">
            <div className="flex items-center gap-1 text-sm"><Phone className="w-4 h-4" /> 1800-XXX-XXXX</div>
            <div className="flex items-center gap-1 text-sm"><Mail className="w-4 h-4" /> help@margsetu.in</div>
          </div>
        </div>
      </footer>
    </div>
  );
}
