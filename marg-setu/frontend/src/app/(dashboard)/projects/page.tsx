'use client';

import { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { FolderKanban, Calendar, DollarSign, ChevronRight, Construction } from 'lucide-react';
import DashboardLayout from '@/components/layout/DashboardLayout';
import { projectAPI } from '@/lib/api';
import { formatDate, formatCurrency, cn } from '@/lib/utils';

const statusColors: Record<string, string> = {
  PLANNED: 'text-blue-500 bg-blue-500/10',
  IN_PROGRESS: 'text-orange-500 bg-orange-500/10',
  COMPLETED: 'text-green-500 bg-green-500/10',
  ON_HOLD: 'text-yellow-500 bg-yellow-500/10',
  CANCELLED: 'text-red-500 bg-red-500/10',
};

export default function ProjectsPage() {
  const [projects, setProjects] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    projectAPI.getAll()
      .then((res) => setProjects(res.data.data))
      .catch(console.error)
      .finally(() => setLoading(false));
  }, []);

  return (
    <DashboardLayout title="Projects">
      <div className="space-y-6">
        <div>
          <h2 className="text-2xl font-bold">Infrastructure Projects</h2>
          <p className="text-muted-foreground text-sm">Track ongoing road and drainage development projects in Bhopal</p>
        </div>

        {loading ? (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {Array.from({ length: 4 }).map((_, i) => (
              <div key={i} className="glass rounded-2xl border border-white/10 h-48 shimmer" />
            ))}
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {projects.map((project, i) => (
              <motion.div key={project.id} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.05 }}
                className="glass rounded-2xl border border-white/10 p-5 hover:border-primary/30 transition-all">
                <div className="flex items-start justify-between mb-3">
                  <div className="flex items-center gap-2">
                    <div className="w-9 h-9 rounded-xl bg-orange-500/10 flex items-center justify-center">
                      <Construction className="w-5 h-5 text-orange-500" />
                    </div>
                    <div>
                      <h3 className="font-semibold text-sm leading-tight">{project.projectName}</h3>
                      <span className={cn('text-xs px-2 py-0.5 rounded-full', statusColors[project.status] || '')}>
                        {project.status.replace('_', ' ')}
                      </span>
                    </div>
                  </div>
                </div>

                <p className="text-sm text-muted-foreground mb-4 line-clamp-2">{project.description || 'No description'}</p>

                {/* Progress bar */}
                <div className="mb-3">
                  <div className="flex justify-between text-xs text-muted-foreground mb-1.5">
                    <span>Progress</span>
                    <span className="font-semibold text-foreground">{project.progress}%</span>
                  </div>
                  <div className="h-2 bg-muted rounded-full overflow-hidden">
                    <motion.div initial={{ width: 0 }} animate={{ width: `${project.progress}%` }}
                      transition={{ delay: i * 0.1 + 0.3, duration: 0.8 }}
                      className="h-full rounded-full bg-gradient-to-r from-blue-500 to-orange-500" />
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-2 text-xs text-muted-foreground">
                  <div className="flex items-center gap-1"><DollarSign className="w-3.5 h-3.5" />{formatCurrency(project.budget)}</div>
                  <div className="flex items-center gap-1 justify-end"><FolderKanban className="w-3.5 h-3.5" />{project.contractor}</div>
                  <div className="flex items-center gap-1"><Calendar className="w-3.5 h-3.5" />{formatDate(project.startDate)}</div>
                  <div className="flex items-center gap-1 justify-end"><Calendar className="w-3.5 h-3.5" />Due {formatDate(project.endDate)}</div>
                </div>

                {/* Milestones */}
                {project.milestones?.length > 0 && (
                  <div className="mt-3 pt-3 border-t border-border/30">
                    <p className="text-xs text-muted-foreground mb-2">Milestones</p>
                    <div className="space-y-1">
                      {project.milestones.slice(0, 3).map((m: any) => (
                        <div key={m.id} className="flex items-center gap-2 text-xs">
                          <div className={cn('w-2 h-2 rounded-full flex-shrink-0', m.completed ? 'bg-green-500' : 'bg-muted-foreground')} />
                          <span className={m.completed ? 'line-through text-muted-foreground' : ''}>{m.title}</span>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </motion.div>
            ))}
          </div>
        )}

        {!loading && projects.length === 0 && (
          <div className="text-center py-16 text-muted-foreground">
            <Construction className="w-12 h-12 mx-auto mb-3 opacity-40" />
            <p>No projects found</p>
          </div>
        )}
      </div>
    </DashboardLayout>
  );
}
