'use client';

import React, { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { useAppStore } from '@/lib/store';
import { api } from '@/lib/api';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Skeleton } from '@/components/ui/skeleton';
import {
  Bell,
  CheckCheck,
  FileText,
  Users,
  Shield,
  MessageSquare,
  ThumbsUp,
} from 'lucide-react';
import { format } from 'date-fns';
import { toast } from 'sonner';

function getNotifIcon(type: string) {
  switch (type) {
    case 'resource_approved':
    case 'resource_rejected': return FileText;
    case 'group_join': return Users;
    case 'user_banned':
    case 'user_unbanned': return Shield;
    case 'new_rating': return ThumbsUp;
    default: return Bell;
  }
}

export default function NotificationsView() {
  const { notifications, refreshNotifications } = useAppStore();
  const notifs = notifications || [];
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    refreshNotifications().then(() => {}).catch(() => {}).finally(() => setLoading(false));
  }, []);

  const markAsRead = async (id: number) => {
    try {
      await api.markNotificationRead(id);
      refreshNotifications();
    } catch { /* silent */ }
  };

  const markAllRead = async () => {
    try {
      const unread = notifs.filter((n) => !n.isRead);
      await Promise.all(unread.map((n) => api.markNotificationRead(n.id)));
      refreshNotifications();
      toast.success('All notifications marked as read');
    } catch { toast.error('Failed to mark as read'); }
  };

  const unreadCount = notifs.filter((n) => !n.isRead).length;

  return (
    <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 py-6 space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-foreground">Notifications</h1>
          <p className="text-muted-foreground text-sm">
            {unreadCount > 0 ? `${unreadCount} unread` : 'All caught up!'}
          </p>
        </div>
        {unreadCount > 0 && (
          <Button variant="outline" size="sm" onClick={markAllRead}>
            <CheckCheck className="size-4" /> Mark all as read
          </Button>
        )}
      </div>

      {loading ? (
        <div className="space-y-3">
          {[1, 2, 3, 4, 5].map((i) => <Skeleton key={i} className="h-20 w-full" />)}
        </div>
      ) : notifs.length === 0 ? (
        <Card>
          <CardContent className="p-12 text-center">
            <Bell className="size-12 mx-auto text-muted-foreground/50 mb-4" />
            <h3 className="text-lg font-semibold text-foreground mb-2">No notifications</h3>
            <p className="text-muted-foreground text-sm">You&apos;re all caught up! Check back later.</p>
          </CardContent>
        </Card>
      ) : (
        <div className="space-y-2 max-h-[600px] overflow-y-auto">
          {notifs.map((n, i) => {
            const Icon = getNotifIcon(n.type);
            return (
              <motion.div
                key={n.id}
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: i * 0.03 }}
              >
                <Card
                  className={`cursor-pointer transition-colors ${
                    n.isRead ? 'opacity-70' : 'border-l-4 border-l-teal-500'
                  }`}
                  onClick={() => { if (!n.isRead) markAsRead(n.id); }}
                >
                  <CardContent className="p-4">
                    <div className="flex items-start gap-3">
                      <div className={`w-9 h-9 rounded-lg flex items-center justify-center shrink-0 ${
                        n.isRead ? 'bg-muted' : 'bg-teal-100 dark:bg-teal-900/30'
                      }`}>
                        <Icon className={`size-4 ${n.isRead ? 'text-muted-foreground' : 'text-teal-600 dark:text-teal-400'}`} />
                      </div>
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center gap-2">
                          <p className={`text-sm font-medium ${n.isRead ? 'text-muted-foreground' : 'text-foreground'}`}>
                            {n.title}
                          </p>
                          {!n.isRead && <div className="w-2 h-2 rounded-full bg-teal-500 shrink-0" />}
                        </div>
                        {n.message && (
                          <p className="text-xs text-muted-foreground mt-0.5 line-clamp-2">{n.message}</p>
                        )}
                        <p className="text-xs text-muted-foreground mt-1">
                          {format(new Date(n.createdAt), 'MMM d, yyyy h:mm a')}
                        </p>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              </motion.div>
            );
          })}
        </div>
      )}
    </div>
  );
}
