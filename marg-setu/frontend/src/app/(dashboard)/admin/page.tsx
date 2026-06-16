'use client';

import { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { Users, Plus, Search, Shield, Edit2, ToggleLeft, Zap } from 'lucide-react';
import DashboardLayout from '@/components/layout/DashboardLayout';
import { adminAPI } from '@/lib/api';
import { cn, formatDate, timeAgo } from '@/lib/utils';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';

const roleColors: Record<string, string> = {
  ADMIN: 'text-red-500 bg-red-500/10',
  MUNICIPAL_OFFICER: 'text-blue-500 bg-blue-500/10',
  CONTRACTOR: 'text-orange-500 bg-orange-500/10',
  CITIZEN: 'text-green-500 bg-green-500/10',
};

export default function AdminPage() {
  const [users, setUsers] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');

  useEffect(() => {
    const params = search ? { search } : {};
    adminAPI.getUsers(params)
      .then((res) => setUsers(res.data.data))
      .catch(console.error)
      .finally(() => setLoading(false));
  }, [search]);

  return (
    <DashboardLayout title="Admin Panel">
      <div className="space-y-6">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-2xl font-bold">Admin Panel</h2>
            <p className="text-muted-foreground text-sm">Manage users, departments, and system settings</p>
          </div>
          <Button size="sm" className="bg-gradient-to-r from-blue-600 to-blue-500">
            <Plus className="w-4 h-4 mr-1.5" /> Add User
          </Button>
        </div>

        {/* Stats */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          {Object.entries(roleColors).map(([role, cls]) => {
            const count = users.filter((u) => u.role === role).length;
            return (
              <div key={role} className="glass rounded-xl p-4 border border-white/10">
                <p className="text-2xl font-bold">{count}</p>
                <p className={cn('text-xs font-medium mt-1 px-2 py-0.5 rounded-full inline-block', cls)}>
                  {role.replace('_', ' ')}
                </p>
              </div>
            );
          })}
        </div>

        {/* Search */}
        <div className="relative">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
          <Input placeholder="Search users by name or email..." value={search}
            onChange={(e) => setSearch(e.target.value)} className="pl-10 bg-background/50" />
        </div>

        {/* Users table */}
        <div className="glass rounded-2xl border border-white/10 overflow-hidden">
          <div className="p-4 border-b border-border/30">
            <h3 className="font-semibold">All Users ({users.length})</h3>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-border/30 bg-muted/20">
                  <th className="text-left px-4 py-3 font-medium text-muted-foreground">User</th>
                  <th className="text-left px-4 py-3 font-medium text-muted-foreground">Role</th>
                  <th className="text-left px-4 py-3 font-medium text-muted-foreground hidden md:table-cell">Ward</th>
                  <th className="text-left px-4 py-3 font-medium text-muted-foreground hidden md:table-cell">Reports</th>
                  <th className="text-left px-4 py-3 font-medium text-muted-foreground hidden lg:table-cell">Points</th>
                  <th className="text-left px-4 py-3 font-medium text-muted-foreground">Status</th>
                  <th className="text-left px-4 py-3 font-medium text-muted-foreground">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border/20">
                {loading ? (
                  Array.from({ length: 5 }).map((_, i) => (
                    <tr key={i}>
                      {Array.from({ length: 7 }).map((_, j) => (
                        <td key={j} className="px-4 py-3"><div className="h-4 bg-muted/40 rounded shimmer" /></td>
                      ))}
                    </tr>
                  ))
                ) : users.map((user) => (
                  <motion.tr key={user.id} initial={{ opacity: 0 }} animate={{ opacity: 1 }}
                    className="hover:bg-accent/30 transition-colors">
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-2.5">
                        <div className="w-8 h-8 rounded-full bg-gradient-to-br from-blue-500 to-purple-500 flex items-center justify-center text-white text-xs font-semibold flex-shrink-0">
                          {user.name[0]}
                        </div>
                        <div>
                          <p className="font-medium">{user.name}</p>
                          <p className="text-xs text-muted-foreground">{user.email}</p>
                        </div>
                      </div>
                    </td>
                    <td className="px-4 py-3">
                      <span className={cn('text-xs px-2 py-0.5 rounded-full font-medium', roleColors[user.role] || '')}>
                        {user.role.replace('_', ' ')}
                      </span>
                    </td>
                    <td className="px-4 py-3 text-muted-foreground hidden md:table-cell">{user.ward || '—'}</td>
                    <td className="px-4 py-3 hidden md:table-cell">{user._count?.complaints ?? 0}</td>
                    <td className="px-4 py-3 hidden lg:table-cell">
                      <span className="flex items-center gap-1 text-yellow-500"><Zap className="w-3 h-3" />{user.rewardPoints}</span>
                    </td>
                    <td className="px-4 py-3">
                      <span className={cn('text-xs px-2 py-0.5 rounded-full', user.isActive ? 'text-green-500 bg-green-500/10' : 'text-red-500 bg-red-500/10')}>
                        {user.isActive ? 'Active' : 'Inactive'}
                      </span>
                    </td>
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-1">
                        <button className="p-1.5 rounded-lg hover:bg-accent transition-colors text-muted-foreground hover:text-foreground">
                          <Edit2 className="w-3.5 h-3.5" />
                        </button>
                        <button className="p-1.5 rounded-lg hover:bg-accent transition-colors text-muted-foreground hover:text-foreground">
                          <ToggleLeft className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </td>
                  </motion.tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </DashboardLayout>
  );
}
