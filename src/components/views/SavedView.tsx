'use client';

import React, { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { useAppStore } from '@/lib/store';
import { api } from '@/lib/api';
import type { SavedResource } from '@/types';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Skeleton } from '@/components/ui/skeleton';
import {
  Bookmark,
  Download,
  Eye,
  Star,
  FolderOpen,
  Trash2,
} from 'lucide-react';
import { getFileTypeConfig } from '@/lib/helpers';

export default function SavedView() {
  const { setView } = useAppStore();
  const [saved, setSaved] = useState<SavedResource[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api.getSavedResources().then((data) => {
      setSaved(Array.isArray(data) ? (data as unknown as SavedResource[]) : []);
    }).catch(() => {
      setSaved([]);
    }).finally(() => setLoading(false));
  }, []);

  const handleUnsave = async (resourceId: number) => {
    try {
      await api.unsaveResource(resourceId);
      setSaved((prev) => prev.filter((s) => s.resourceId !== resourceId));
    } catch {
      // silent
    }
  };

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-6 space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-foreground">Saved Resources</h1>
        <p className="text-muted-foreground text-sm">Your bookmarked study materials</p>
      </div>

      {loading ? (
        <div className="space-y-4">
          {[1, 2, 3].map((i) => (
            <Skeleton key={i} className="h-24 w-full" />
          ))}
        </div>
      ) : saved.length === 0 ? (
        <Card>
          <CardContent className="p-12 text-center">
            <Bookmark className="size-12 mx-auto text-muted-foreground/50 mb-4" />
            <h3 className="text-lg font-semibold text-foreground mb-2">No saved resources</h3>
            <p className="text-muted-foreground text-sm mb-4">Save resources to access them quickly later.</p>
            <Button variant="outline" onClick={() => setView('resources')}>
              Browse Resources
            </Button>
          </CardContent>
        </Card>
      ) : (
        <div className="space-y-3">
          {saved.map((item, i) => {
            const resource = item.resource;
            if (!resource) return null;
            const cfg = getFileTypeConfig(resource.fileType);

            return (
              <motion.div
                key={item.id}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: i * 0.05 }}
              >
                <Card className="hover:shadow-md transition-shadow">
                  <CardContent className="p-4">
                    <div className="flex items-center gap-4">
                      <div className={`w-10 h-10 rounded-lg ${cfg.bgClass} flex items-center justify-center shrink-0`}>
                        <cfg.icon className={`size-5 ${cfg.textClass}`} />
                      </div>
                      <div
                        className="flex-1 min-w-0 cursor-pointer"
                        onClick={() => setView('resource-detail', resource.id)}
                      >
                        <h3 className="font-semibold text-foreground text-sm">{resource.title}</h3>
                        <div className="flex items-center gap-3 text-xs text-muted-foreground mt-1">
                          <span className="flex items-center gap-1">
                            <FolderOpen className="size-3" /> {item.folderName}
                          </span>
                          <span className="flex items-center gap-1">
                            <Download className="size-3" /> {resource.downloadCount}
                          </span>
                          <span className="flex items-center gap-1">
                            <Eye className="size-3" /> {resource.viewCount}
                          </span>
                          <span className="flex items-center gap-1">
                            <Star className="size-3" /> {resource.ratingAvg.toFixed(1)}
                          </span>
                        </div>
                      </div>
                      <div className="flex items-center gap-2">
                        <Badge variant="outline" className="text-xs">{resource.fileType.toUpperCase()}</Badge>
                        <Button
                          variant="ghost"
                          size="sm"
                          className="text-red-500 hover:text-red-600"
                          onClick={() => handleUnsave(resource.id)}
                        >
                          <Trash2 className="size-4" />
                        </Button>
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
