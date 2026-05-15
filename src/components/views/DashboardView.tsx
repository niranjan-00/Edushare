'use client';

import React, { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { useAppStore } from '@/lib/store';
import { api } from '@/lib/api';
import type { Resource, Notification, DashboardStats } from '@/types';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Avatar, AvatarFallback } from '@/components/ui/avatar';
import { Badge } from '@/components/ui/badge';
import { Skeleton } from '@/components/ui/skeleton';
import {
  Upload,
  Download,
  Star,
  Users,
  FileText,
  Bell,
  ArrowRight,
  Search,
  BookOpen,
  TrendingUp,
} from 'lucide-react';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';
import { format } from 'date-fns';
import { getInitials, getFileTypeConfig } from '@/lib/helpers';

const fadeInUp = {
  hidden: { opacity: 0, y: 20 },
  visible: { opacity: 1, y: 0, transition: { duration: 0.4 } },
};

export default function DashboardView() {
  const { user, setView } = useAppStore();
  const [stats, setStats] = useState<DashboardStats | null>(null);
  const [recentUploads, setRecentUploads] = useState<Resource[]>([]);
  const [recentNotifications, setRecentNotifications] = useState<Notification[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api.getDashboard().then((data) => {
      setStats(data.stats);
      setRecentUploads(data.recentUploads || []);
      setRecentNotifications(data.recentNotifications || []);
    }).catch(() => {
      // Use defaults
      setStats({ uploads: 0, downloads: 0, avgRating: 0, groups: 0, saved: 0, unreadNotifications: 0 });
    }).finally(() => setLoading(false));
  }, []);

  const chartData = [
    { name: 'Mon', uploads: 2 },
    { name: 'Tue', uploads: 5 },
    { name: 'Wed', uploads: 3 },
    { name: 'Thu', uploads: 7 },
    { name: 'Fri', uploads: 4 },
    { name: 'Sat', uploads: 1 },
    { name: 'Sun', uploads: 6 },
  ];

  const statCards = [
    { title: 'My Uploads', value: stats?.uploads ?? 0, icon: Upload, color: 'text-teal-600 dark:text-teal-400 bg-teal-100 dark:bg-teal-900/30' },
    { title: 'My Downloads', value: stats?.downloads ?? 0, icon: Download, color: 'text-emerald-600 dark:text-emerald-400 bg-emerald-100 dark:bg-emerald-900/30' },
    { title: 'Avg Rating', value: stats?.avgRating ? stats.avgRating.toFixed(1) : '0.0', icon: Star, color: 'text-amber-600 dark:text-amber-400 bg-amber-100 dark:bg-amber-900/30' },
    { title: 'Study Groups', value: stats?.groups ?? 0, icon: Users, color: 'text-purple-600 dark:text-purple-400 bg-purple-100 dark:bg-purple-900/30' },
  ];

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 space-y-6">
      {/* Welcome Banner */}
      <motion.div variants={fadeInUp} initial="hidden" animate="visible">
        <Card className="bg-gradient-to-r from-teal-600 to-emerald-500 text-white border-0 overflow-hidden">
          <CardContent className="p-6">
            <div className="flex items-center gap-4">
              <Avatar className="size-14 border-2 border-white/30">
                <AvatarFallback className="bg-white/20 text-white font-bold text-lg">
                  {getInitials(user?.fullName || user?.username || 'U')}
                </AvatarFallback>
              </Avatar>
              <div>
                <h1 className="text-2xl font-bold">Welcome back, {user?.fullName || user?.username}!</h1>
                <p className="text-teal-100 mt-1">Ready to learn and share today? Check out what&apos;s new.</p>
              </div>
            </div>
          </CardContent>
        </Card>
      </motion.div>

      {/* Stats Grid */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {statCards.map((stat, i) => (
          <motion.div
            key={stat.title}
            variants={fadeInUp}
            initial="hidden"
            animate="visible"
            transition={{ delay: i * 0.1 }}
          >
            <Card className="hover:shadow-md transition-shadow">
              <CardContent className="p-4">
                {loading ? (
                  <div className="space-y-2">
                    <Skeleton className="h-10 w-10 rounded-lg" />
                    <Skeleton className="h-6 w-16" />
                    <Skeleton className="h-4 w-24" />
                  </div>
                ) : (
                  <>
                    <div className={`w-10 h-10 rounded-lg ${stat.color} flex items-center justify-center mb-3`}>
                      <stat.icon className="size-5" />
                    </div>
                    <div className="text-2xl font-bold text-foreground">{stat.value}</div>
                    <div className="text-sm text-muted-foreground">{stat.title}</div>
                  </>
                )}
              </CardContent>
            </Card>
          </motion.div>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Upload Activity Chart */}
        <motion.div variants={fadeInUp} initial="hidden" animate="visible" transition={{ delay: 0.3 }}>
          <Card className="h-full">
            <CardHeader className="pb-2">
              <CardTitle className="text-base flex items-center gap-2">
                <TrendingUp className="size-4 text-teal-600" />
                Upload Activity
              </CardTitle>
            </CardHeader>
            <CardContent className="p-4">
              <div className="h-48">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={chartData}>
                    <CartesianGrid strokeDasharray="3 3" stroke="var(--border)" />
                    <XAxis dataKey="name" tick={{ fontSize: 12 }} stroke="var(--muted-foreground)" />
                    <YAxis tick={{ fontSize: 12 }} stroke="var(--muted-foreground)" />
                    <Tooltip
                      contentStyle={{
                        backgroundColor: 'var(--popover)',
                        border: '1px solid var(--border)',
                        borderRadius: '8px',
                        fontSize: '12px',
                      }}
                    />
                    <Bar dataKey="uploads" fill="#0D9488" radius={[4, 4, 0, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </CardContent>
          </Card>
        </motion.div>

        {/* Recent Uploads */}
        <motion.div variants={fadeInUp} initial="hidden" animate="visible" transition={{ delay: 0.4 }}>
          <Card className="h-full">
            <CardHeader className="pb-2">
              <div className="flex items-center justify-between">
                <CardTitle className="text-base flex items-center gap-2">
                  <FileText className="size-4 text-teal-600" />
                  Recent Uploads
                </CardTitle>
                <Button variant="ghost" size="sm" onClick={() => setView('resources')}>
                  View all <ArrowRight className="size-3 ml-1" />
                </Button>
              </div>
            </CardHeader>
            <CardContent className="p-4">
              {loading ? (
                <div className="space-y-3">
                  {[1, 2, 3].map((i) => (
                    <Skeleton key={i} className="h-12 w-full" />
                  ))}
                </div>
              ) : recentUploads.length > 0 ? (
                <div className="space-y-3 max-h-48 overflow-y-auto">
                  {recentUploads.slice(0, 5).map((r) => {
                    const cfg = getFileTypeConfig(r.fileType);
                    return (
                      <div
                        key={r.id}
                        className="flex items-center gap-3 p-2 rounded-lg hover:bg-muted/50 cursor-pointer transition-colors"
                        onClick={() => setView('resource-detail', r.id)}
                      >
                        <div className={`w-8 h-8 rounded ${cfg.bgClass} flex items-center justify-center shrink-0`}>
                          <cfg.icon className={`size-4 ${cfg.textClass}`} />
                        </div>
                        <div className="flex-1 min-w-0">
                          <p className="text-sm font-medium truncate">{r.title}</p>
                          <p className="text-xs text-muted-foreground">{format(new Date(r.createdAt), 'MMM d, yyyy')}</p>
                        </div>
                      </div>
                    );
                  })}
                </div>
              ) : (
                <div className="text-center py-8 text-muted-foreground">
                  <Upload className="size-8 mx-auto mb-2 opacity-50" />
                  <p className="text-sm">No uploads yet</p>
                </div>
              )}
            </CardContent>
          </Card>
        </motion.div>

        {/* Recent Notifications */}
        <motion.div variants={fadeInUp} initial="hidden" animate="visible" transition={{ delay: 0.5 }}>
          <Card className="h-full">
            <CardHeader className="pb-2">
              <div className="flex items-center justify-between">
                <CardTitle className="text-base flex items-center gap-2">
                  <Bell className="size-4 text-teal-600" />
                  Notifications
                </CardTitle>
                <Button variant="ghost" size="sm" onClick={() => setView('notifications')}>
                  View all <ArrowRight className="size-3 ml-1" />
                </Button>
              </div>
            </CardHeader>
            <CardContent className="p-4">
              {loading ? (
                <div className="space-y-3">
                  {[1, 2, 3].map((i) => (
                    <Skeleton key={i} className="h-12 w-full" />
                  ))}
                </div>
              ) : recentNotifications.length > 0 ? (
                <div className="space-y-3 max-h-48 overflow-y-auto">
                  {recentNotifications.slice(0, 5).map((n) => (
                    <div key={n.id} className="flex items-start gap-3 p-2 rounded-lg hover:bg-muted/50">
                      <div className={`w-2 h-2 rounded-full mt-2 shrink-0 ${n.isRead ? 'bg-gray-300' : 'bg-teal-500'}`} />
                      <div className="flex-1 min-w-0">
                        <p className="text-sm font-medium">{n.title}</p>
                        <p className="text-xs text-muted-foreground truncate">{n.message}</p>
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="text-center py-8 text-muted-foreground">
                  <Bell className="size-8 mx-auto mb-2 opacity-50" />
                  <p className="text-sm">No notifications</p>
                </div>
              )}
            </CardContent>
          </Card>
        </motion.div>
      </div>

      {/* Quick Actions */}
      <motion.div variants={fadeInUp} initial="hidden" animate="visible" transition={{ delay: 0.6 }}>
        <Card>
          <CardContent className="p-4">
            <h3 className="text-sm font-semibold text-muted-foreground mb-3">Quick Actions</h3>
            <div className="flex flex-wrap gap-3">
              <Button onClick={() => setView('upload')} className="bg-teal-600 hover:bg-teal-700 text-white">
                <Upload className="size-4" /> Upload Resource
              </Button>
              <Button variant="outline" onClick={() => setView('resources')}>
                <Search className="size-4" /> Browse Resources
              </Button>
              <Button variant="outline" onClick={() => setView('groups')}>
                <Users className="size-4" /> Join a Group
              </Button>
              <Button variant="outline" onClick={() => setView('ai-search')}>
                <BookOpen className="size-4" /> AI Search
              </Button>
            </div>
          </CardContent>
        </Card>
      </motion.div>
    </div>
  );
}
