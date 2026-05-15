'use client';

import React, { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { useAppStore } from '@/lib/store';
import { api } from '@/lib/api';
import type { Resource, User, AdminDashboardData } from '@/types';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Skeleton } from '@/components/ui/skeleton';
import {
  Users,
  FileText,
  Clock,
  Download,
  Shield,
  CheckCircle,
  XCircle,
  Ban,
  Unlock,
  Activity,
} from 'lucide-react';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';
import { format } from 'date-fns';
import { toast } from 'sonner';

export default function AdminView() {
  const { user } = useAppStore();
  const [data, setData] = useState<AdminDashboardData | null>(null);
  const [pendingResources, setPendingResources] = useState<Resource[]>([]);
  const [allUsers, setAllUsers] = useState<User[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    Promise.all([
      api.getAdminDashboard(),
      api.getAdminResources('pending'),
      api.getAdminUsers(),
    ]).then(([d, r, u]) => {
      setData(d as unknown as AdminDashboardData);
      setPendingResources(Array.isArray(r) ? (r as unknown as Resource[]) : []);
      setAllUsers(Array.isArray(u) ? (u as unknown as User[]) : []);
    }).catch(() => {}).finally(() => setLoading(false));
  }, []);

  if (user?.role !== 'admin') {
    return (
      <div className="max-w-5xl mx-auto px-4 py-12 text-center">
        <Shield className="size-12 mx-auto text-muted-foreground/50 mb-4" />
        <h2 className="text-xl font-semibold mb-2">Access Denied</h2>
        <p className="text-muted-foreground">You need admin privileges to view this page.</p>
      </div>
    );
  }

  const handleApprove = async (id: number) => {
    try {
      await api.approveResource(id);
      setPendingResources((prev) => prev.filter((r) => r.id !== id));
      toast.success('Resource approved');
    } catch { toast.error('Failed to approve'); }
  };

  const handleReject = async (id: number) => {
    try {
      await api.rejectResource(id);
      setPendingResources((prev) => prev.filter((r) => r.id !== id));
      toast.success('Resource rejected');
    } catch { toast.error('Failed to reject'); }
  };

  const handleToggleBan = async (userId: number) => {
    try {
      await api.toggleUserBan(userId);
      setAllUsers((prev) =>
        prev.map((u) => (u.id === userId ? { ...u, isActive: !u.isActive } : u))
      );
      toast.success('User status updated');
    } catch { toast.error('Failed to update user'); }
  };

  const stats = data?.stats;
  const typeDistribution = data?.typeDistribution || {};
  const chartData = Object.entries(typeDistribution).map(([name, count]) => ({ name: name.toUpperCase(), count: count as number }));
  const recentActivity = data?.recentActivity || [];

  const statCards = [
    { title: 'Total Users', value: stats?.users ?? 0, icon: Users, color: 'text-teal-600 bg-teal-100 dark:bg-teal-900/30' },
    { title: 'Resources', value: stats?.resources ?? 0, icon: FileText, color: 'text-emerald-600 bg-emerald-100 dark:bg-emerald-900/30' },
    { title: 'Pending', value: stats?.pending ?? 0, icon: Clock, color: 'text-amber-600 bg-amber-100 dark:bg-amber-900/30' },
    { title: 'Downloads', value: stats?.downloads ?? 0, icon: Download, color: 'text-sky-600 bg-sky-100 dark:bg-sky-900/30' },
    { title: 'Groups', value: stats?.groups ?? 0, icon: Users, color: 'text-purple-600 bg-purple-100 dark:bg-purple-900/30' },
  ];

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-foreground flex items-center gap-2">
          <Shield className="size-6 text-teal-600" /> Admin Panel
        </h1>
        <p className="text-muted-foreground text-sm">Manage resources, users, and platform activity</p>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-4">
        {statCards.map((stat, i) => (
          <motion.div key={stat.title} initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.05 }}>
            <Card>
              <CardContent className="p-4">
                {loading ? (
                  <Skeleton className="h-16 w-full" />
                ) : (
                  <>
                    <div className={`w-9 h-9 rounded-lg ${stat.color} flex items-center justify-center mb-2`}>
                      <stat.icon className="size-4" />
                    </div>
                    <div className="text-xl font-bold">{stat.value}</div>
                    <div className="text-xs text-muted-foreground">{stat.title}</div>
                  </>
                )}
              </CardContent>
            </Card>
          </motion.div>
        ))}
      </div>

      <Tabs defaultValue="resources">
        <TabsList>
          <TabsTrigger value="resources">Pending Resources</TabsTrigger>
          <TabsTrigger value="users">Users</TabsTrigger>
          <TabsTrigger value="activity">Activity</TabsTrigger>
        </TabsList>

        <TabsContent value="resources" className="mt-4">
          <Card>
            <CardHeader className="pb-2">
              <CardTitle className="text-base">Pending Approvals ({pendingResources.length})</CardTitle>
            </CardHeader>
            <CardContent className="p-4">
              {pendingResources.length === 0 ? (
                <div className="text-center py-8 text-muted-foreground">
                  <CheckCircle className="size-8 mx-auto mb-2 opacity-50" />
                  <p className="text-sm">No pending resources</p>
                </div>
              ) : (
                <div className="space-y-3 max-h-96 overflow-y-auto">
                  {pendingResources.map((r) => (
                    <div key={r.id} className="flex items-center justify-between p-3 rounded-lg border">
                      <div className="flex-1 min-w-0">
                        <p className="font-medium text-sm">{r.title}</p>
                        <p className="text-xs text-muted-foreground">
                          {r.uploaderName || 'Unknown'} · {format(new Date(r.createdAt), 'MMM d, yyyy')} · {r.fileType.toUpperCase()}
                        </p>
                      </div>
                      <div className="flex gap-2 ml-4">
                        <Button size="sm" className="bg-emerald-600 hover:bg-emerald-700 text-white" onClick={() => handleApprove(r.id)}>
                          <CheckCircle className="size-3.5" /> Approve
                        </Button>
                        <Button size="sm" variant="destructive" onClick={() => handleReject(r.id)}>
                          <XCircle className="size-3.5" /> Reject
                        </Button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>

          {/* Type Distribution Chart */}
          {chartData.length > 0 && (
            <Card className="mt-4">
              <CardHeader className="pb-2">
                <CardTitle className="text-base">Resource Type Distribution</CardTitle>
              </CardHeader>
              <CardContent className="p-4">
                <div className="h-64">
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart data={chartData}>
                      <CartesianGrid strokeDasharray="3 3" stroke="var(--border)" />
                      <XAxis dataKey="name" tick={{ fontSize: 12 }} stroke="var(--muted-foreground)" />
                      <YAxis tick={{ fontSize: 12 }} stroke="var(--muted-foreground)" />
                      <Tooltip contentStyle={{ backgroundColor: 'var(--popover)', border: '1px solid var(--border)', borderRadius: '8px', fontSize: '12px' }} />
                      <Bar dataKey="count" fill="#0D9488" radius={[4, 4, 0, 0]} />
                    </BarChart>
                  </ResponsiveContainer>
                </div>
              </CardContent>
            </Card>
          )}
        </TabsContent>

        <TabsContent value="users" className="mt-4">
          <Card>
            <CardHeader className="pb-2">
              <CardTitle className="text-base">All Users ({allUsers.length})</CardTitle>
            </CardHeader>
            <CardContent className="p-4">
              <div className="space-y-2 max-h-96 overflow-y-auto">
                {allUsers.map((u) => (
                  <div key={u.id} className="flex items-center justify-between p-3 rounded-lg border">
                    <div className="flex items-center gap-3">
                      <div className="w-8 h-8 rounded-full bg-teal-100 dark:bg-teal-900/30 flex items-center justify-center text-teal-700 dark:text-teal-300 text-sm font-bold">
                        {(u.fullName || u.username)[0].toUpperCase()}
                      </div>
                      <div>
                        <p className="font-medium text-sm">{u.fullName || u.username}</p>
                        <p className="text-xs text-muted-foreground">@{u.username} · {u.email}</p>
                      </div>
                    </div>
                    <div className="flex items-center gap-2">
                      <Badge variant="secondary" className="capitalize text-xs">{u.role}</Badge>
                      {u.isActive ? (
                        <Button size="sm" variant="outline" className="text-red-500" onClick={() => handleToggleBan(u.id)}>
                          <Ban className="size-3.5" /> Ban
                        </Button>
                      ) : (
                        <Button size="sm" variant="outline" className="text-emerald-600" onClick={() => handleToggleBan(u.id)}>
                          <Unlock className="size-3.5" /> Unban
                        </Button>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="activity" className="mt-4">
          <Card>
            <CardHeader className="pb-2">
              <CardTitle className="text-base">Recent Activity</CardTitle>
            </CardHeader>
            <CardContent className="p-4">
              {recentActivity.length === 0 ? (
                <div className="text-center py-8 text-muted-foreground">
                  <Activity className="size-8 mx-auto mb-2 opacity-50" />
                  <p className="text-sm">No recent activity</p>
                </div>
              ) : (
                <div className="space-y-3 max-h-96 overflow-y-auto">
                  {recentActivity.map((log) => (
                    <div key={log.id} className="flex items-start gap-3 p-2 rounded-lg hover:bg-muted/50">
                      <div className="w-8 h-8 rounded-full bg-muted flex items-center justify-center shrink-0">
                        <Activity className="size-4 text-muted-foreground" />
                      </div>
                      <div className="flex-1 min-w-0">
                        <p className="text-sm font-medium">{log.action}</p>
                        <p className="text-xs text-muted-foreground">
                          {log.details || ''} · {format(new Date(log.createdAt), 'MMM d, yyyy h:mm a')}
                        </p>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
}
