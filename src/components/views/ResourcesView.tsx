'use client';

import React, { useEffect, useState, useCallback } from 'react';
import { motion } from 'framer-motion';
import { useAppStore } from '@/lib/store';
import { api } from '@/lib/api';
import type { Resource, Category, Pagination } from '@/types';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Skeleton } from '@/components/ui/skeleton';
import {
  Search,
  Download,
  Eye,
  Star,
  Bookmark,
  ChevronLeft,
  ChevronRight,
  SlidersHorizontal,
  BookOpen,
} from 'lucide-react';
import { getFileTypeConfig } from '@/lib/helpers';

export default function ResourcesView() {
  const { setView, user } = useAppStore();
  const [resources, setResources] = useState<Resource[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [pagination, setPagination] = useState<Pagination>({ page: 1, limit: 12, total: 0, pages: 0 });
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [category, setCategory] = useState('all');
  const [fileType, setFileType] = useState('all');
  const [sort, setSort] = useState('newest');
  const [savedIds, setSavedIds] = useState<Set<number>>(new Set());

  const fetchResources = useCallback(async (page = 1) => {
    setLoading(true);
    try {
      const params: Record<string, string | number> = { page, limit: 12 };
      if (search) params.search = search;
      if (category !== 'all') params.categoryId = category;
      if (fileType !== 'all') params.fileType = fileType;
      if (sort) params.sort = sort;

      const data = await api.getResources(params);
      setResources(data.resources || []);
      setPagination(data.pagination);
      // Fetch categories separately
      if (categories.length === 0) {
        try {
          const cats = await api.getCategories();
          setCategories(Array.isArray(cats) ? cats : []);
        } catch {
          // ignore
        }
      }
    } catch {
      setResources([]);
    } finally {
      setLoading(false);
    }
  }, [search, category, fileType, sort, categories.length]);

  useEffect(() => {
    fetchResources(1);
  }, [fetchResources]);

  useEffect(() => {
    if (user) {
      api.getSavedResources().then((data) => {
        const ids = new Set((data as unknown as { id: number; resourceId: number }[]).map((s) => s.resourceId));
        setSavedIds(ids);
      }).catch(() => {});
    }
  }, [user]);

  const handleSave = async (resourceId: number, e: React.MouseEvent) => {
    e.stopPropagation();
    try {
      if (savedIds.has(resourceId)) {
        await api.unsaveResource(resourceId);
        setSavedIds((prev) => { const next = new Set(prev); next.delete(resourceId); return next; });
      } else {
        await api.saveResource(resourceId);
        setSavedIds((prev) => new Set(prev).add(resourceId));
      }
    } catch {
      // silent
    }
  };

  const handleDownload = async (resourceId: number, e: React.MouseEvent) => {
    e.stopPropagation();
    try {
      await api.downloadResource(resourceId);
    } catch {
      // silent
    }
  };

  const fileTypes = ['all', 'pdf', 'ppt', 'pptx', 'doc', 'docx', 'mp4', 'jpg', 'png', 'zip'];

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-foreground">Resources</h1>
          <p className="text-muted-foreground text-sm">Discover and download study materials</p>
        </div>
        <Button onClick={() => setView('upload')} className="bg-teal-600 hover:bg-teal-700 text-white">
          <BookOpen className="size-4" /> Upload Resource
        </Button>
      </div>

      {/* Filter Bar */}
      <Card>
        <CardContent className="p-4">
          <div className="flex flex-col sm:flex-row gap-3">
            <div className="relative flex-1">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 size-4 text-muted-foreground" />
              <Input
                placeholder="Search resources..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                className="pl-9"
              />
            </div>
            <Select value={category} onValueChange={setCategory}>
              <SelectTrigger className="w-full sm:w-[180px]">
                <SlidersHorizontal className="size-4" />
                <SelectValue placeholder="Category" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Categories</SelectItem>
                {categories.map((c) => (
                  <SelectItem key={c.id} value={String(c.id)}>{c.name}</SelectItem>
                ))}
              </SelectContent>
            </Select>
            <Select value={fileType} onValueChange={setFileType}>
              <SelectTrigger className="w-full sm:w-[150px]">
                <SelectValue placeholder="File Type" />
              </SelectTrigger>
              <SelectContent>
                {fileTypes.map((ft) => (
                  <SelectItem key={ft} value={ft}>
                    {ft === 'all' ? 'All Types' : ft.toUpperCase()}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
            <Select value={sort} onValueChange={setSort}>
              <SelectTrigger className="w-full sm:w-[150px]">
                <SelectValue placeholder="Sort by" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="newest">Newest</SelectItem>
                <SelectItem value="popular">Most Popular</SelectItem>
                <SelectItem value="top-rated">Top Rated</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </CardContent>
      </Card>

      {/* Resource Grid */}
      {loading ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {[1, 2, 3, 4, 5, 6].map((i) => (
            <Card key={i}>
              <CardContent className="p-4 space-y-3">
                <Skeleton className="h-6 w-20" />
                <Skeleton className="h-5 w-3/4" />
                <Skeleton className="h-4 w-full" />
                <Skeleton className="h-4 w-1/2" />
                <div className="flex gap-2">
                  <Skeleton className="h-8 w-20" />
                  <Skeleton className="h-8 w-20" />
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      ) : resources.length === 0 ? (
        <Card>
          <CardContent className="p-12 text-center">
            <BookOpen className="size-12 mx-auto text-muted-foreground/50 mb-4" />
            <h3 className="text-lg font-semibold text-foreground mb-2">No resources found</h3>
            <p className="text-muted-foreground text-sm mb-4">Try adjusting your filters or search terms.</p>
            <Button onClick={() => setView('upload')} variant="outline">
              Upload a Resource
            </Button>
          </CardContent>
        </Card>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {resources.map((resource, i) => {
            const cfg = getFileTypeConfig(resource.fileType);
            return (
              <motion.div
                key={resource.id}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: i * 0.05 }}
              >
                <Card
                  className="hover:shadow-md transition-all cursor-pointer h-full"
                  onClick={() => setView('resource-detail', resource.id)}
                >
                  <CardContent className="p-4">
                    <div className="flex items-start gap-3 mb-3">
                      <div className={`w-10 h-10 rounded-lg ${cfg.bgClass} flex items-center justify-center shrink-0`}>
                        <cfg.icon className={`size-5 ${cfg.textClass}`} />
                      </div>
                      <div className="flex-1 min-w-0">
                        <h3 className="font-semibold text-foreground text-sm leading-snug line-clamp-2">{resource.title}</h3>
                        <p className="text-xs text-muted-foreground mt-0.5 line-clamp-1">{resource.description || 'No description'}</p>
                      </div>
                    </div>

                    <div className="flex flex-wrap gap-1.5 mb-3">
                      {resource.categoryName && (
                        <Badge variant="secondary" className="text-xs">{resource.categoryName}</Badge>
                      )}
                      <Badge variant="outline" className="text-xs">{resource.fileType.toUpperCase()}</Badge>
                    </div>

                    <div className="flex items-center gap-3 text-xs text-muted-foreground mb-3">
                      <span className="flex items-center gap-1"><Download className="size-3" /> {resource.downloadCount}</span>
                      <span className="flex items-center gap-1"><Eye className="size-3" /> {resource.viewCount}</span>
                      <span className="flex items-center gap-1"><Star className="size-3 text-amber-400" /> {resource.ratingAvg.toFixed(1)}</span>
                    </div>

                    <div className="flex items-center justify-between">
                      <span className="text-xs text-muted-foreground">
                        by {resource.uploaderName || 'Unknown'}
                      </span>
                      <div className="flex gap-1.5">
                        <Button
                          size="sm"
                          variant="ghost"
                          className="size-8 p-0"
                          onClick={(e) => handleSave(resource.id, e)}
                        >
                          <Bookmark className={`size-4 ${savedIds.has(resource.id) ? 'fill-teal-600 text-teal-600' : ''}`} />
                        </Button>
                        <Button
                          size="sm"
                          variant="ghost"
                          className="size-8 p-0"
                          onClick={(e) => handleDownload(resource.id, e)}
                        >
                          <Download className="size-4" />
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

      {/* Pagination */}
      {pagination.pages > 1 && (
        <div className="flex items-center justify-center gap-2">
          <Button
            variant="outline"
            size="sm"
            disabled={pagination.page <= 1}
            onClick={() => fetchResources(pagination.page - 1)}
          >
            <ChevronLeft className="size-4" /> Previous
          </Button>
          <span className="text-sm text-muted-foreground">
            Page {pagination.page} of {pagination.pages}
          </span>
          <Button
            variant="outline"
            size="sm"
            disabled={pagination.page >= pagination.pages}
            onClick={() => fetchResources(pagination.page + 1)}
          >
            Next <ChevronRight className="size-4" />
          </Button>
        </div>
      )}
    </div>
  );
}
