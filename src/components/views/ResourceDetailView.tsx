'use client';

import React, { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { useAppStore } from '@/lib/store';
import { api } from '@/lib/api';
import type { Resource } from '@/types';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Avatar, AvatarFallback } from '@/components/ui/avatar';
import { Skeleton } from '@/components/ui/skeleton';
import { Textarea } from '@/components/ui/textarea';
import {
  ArrowLeft,
  Download,
  Eye,
  Star,
  Bookmark,
  User,
  Calendar,
  HardDrive,
  Tag,
  BookOpen,
} from 'lucide-react';
import { formatFileSize, getFileTypeConfig, getInitials } from '@/lib/helpers';
import { format } from 'date-fns';
import { toast } from 'sonner';

export default function ResourceDetailView() {
  const { selectedResourceId, setView, user } = useAppStore();
  const [resource, setResource] = useState<Resource | null>(null);
  const [loading, setLoading] = useState(true);
  const [saved, setSaved] = useState(false);
  const [userRating, setUserRating] = useState(0);
  const [hoverRating, setHoverRating] = useState(0);
  const [review, setReview] = useState('');
  const [submittingRating, setSubmittingRating] = useState(false);

  useEffect(() => {
    if (!selectedResourceId) return;
    setLoading(true);
    api.getResource(selectedResourceId).then((data) => {
      setResource(data as unknown as Resource);
    }).catch(() => {
      setResource(null);
    }).finally(() => setLoading(false));

    // Check if saved
    if (user) {
      api.getSavedResources().then((data) => {
        const savedList = data as unknown as { resourceId: number }[];
        setSaved(savedList.some((s) => s.resourceId === selectedResourceId));
      }).catch(() => {});
    }
  }, [selectedResourceId, user]);

  const handleDownload = async () => {
    if (!resource) return;
    try {
      await api.downloadResource(resource.id);
      toast.success('Download started!');
    } catch {
      toast.error('Download failed');
    }
  };

  const handleSave = async () => {
    if (!resource) return;
    try {
      if (saved) {
        await api.unsaveResource(resource.id);
        setSaved(false);
        toast.success('Removed from saved');
      } else {
        await api.saveResource(resource.id);
        setSaved(true);
        toast.success('Saved to bookmarks');
      }
    } catch {
      toast.error('Failed to update bookmarks');
    }
  };

  const handleRate = async () => {
    if (!resource || userRating === 0) return;
    setSubmittingRating(true);
    try {
      await api.rateResource(resource.id, userRating, review || undefined);
      toast.success('Rating submitted!');
      setReview('');
      // Refresh resource
      const data = await api.getResource(resource.id);
      setResource(data as unknown as Resource);
    } catch {
      toast.error('Failed to submit rating');
    } finally {
      setSubmittingRating(false);
    }
  };

  if (loading) {
    return (
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-6 space-y-4">
        <Skeleton className="h-8 w-24" />
        <Skeleton className="h-64 w-full" />
        <Skeleton className="h-32 w-full" />
      </div>
    );
  }

  if (!resource) {
    return (
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-6 text-center">
        <BookOpen className="size-12 mx-auto text-muted-foreground/50 mb-4" />
        <h2 className="text-xl font-semibold mb-2">Resource not found</h2>
        <Button onClick={() => setView('resources')} variant="outline">
          <ArrowLeft className="size-4" /> Back to Resources
        </Button>
      </div>
    );
  }

  const cfg = getFileTypeConfig(resource.fileType);
  const tags = resource.tags ? (typeof resource.tags === 'string' ? JSON.parse(resource.tags as string) : resource.tags) : [];

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-6 space-y-6">
      {/* Back Button */}
      <Button variant="ghost" onClick={() => setView('resources')} className="gap-2">
        <ArrowLeft className="size-4" /> Back to Resources
      </Button>

      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4 }}
      >
        <Card>
          <CardContent className="p-6">
            <div className="flex items-start gap-4 mb-6">
              <div className={`w-16 h-16 rounded-xl ${cfg.bgClass} flex items-center justify-center shrink-0`}>
                <cfg.icon className={`size-8 ${cfg.textClass}`} />
              </div>
              <div className="flex-1 min-w-0">
                <h1 className="text-2xl font-bold text-foreground mb-1">{resource.title}</h1>
                <p className="text-muted-foreground">{resource.description || 'No description provided.'}</p>
              </div>
            </div>

            {/* Info Grid */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 mb-6">
              <div className="flex items-center gap-2 text-sm">
                <User className="size-4 text-muted-foreground" />
                <div>
                  <p className="text-muted-foreground text-xs">Uploaded by</p>
                  <p className="font-medium">{resource.uploaderName || 'Unknown'}</p>
                </div>
              </div>
              <div className="flex items-center gap-2 text-sm">
                <Calendar className="size-4 text-muted-foreground" />
                <div>
                  <p className="text-muted-foreground text-xs">Uploaded on</p>
                  <p className="font-medium">{format(new Date(resource.createdAt), 'MMM d, yyyy')}</p>
                </div>
              </div>
              <div className="flex items-center gap-2 text-sm">
                <HardDrive className="size-4 text-muted-foreground" />
                <div>
                  <p className="text-muted-foreground text-xs">File size</p>
                  <p className="font-medium">{formatFileSize(resource.fileSize)}</p>
                </div>
              </div>
              <div className="flex items-center gap-2 text-sm">
                <Tag className="size-4 text-muted-foreground" />
                <div>
                  <p className="text-muted-foreground text-xs">File type</p>
                  <p className="font-medium">{resource.fileType.toUpperCase()}</p>
                </div>
              </div>
            </div>

            {/* Details */}
            <div className="space-y-3 mb-6">
              {resource.categoryName && (
                <div className="flex items-center gap-2">
                  <span className="text-sm text-muted-foreground w-20">Category:</span>
                  <Badge variant="secondary">{resource.categoryName}</Badge>
                </div>
              )}
              {resource.semester && (
                <div className="flex items-center gap-2">
                  <span className="text-sm text-muted-foreground w-20">Semester:</span>
                  <Badge variant="outline">{resource.semester}</Badge>
                </div>
              )}
              {resource.subject && (
                <div className="flex items-center gap-2">
                  <span className="text-sm text-muted-foreground w-20">Subject:</span>
                  <span className="text-sm font-medium">{resource.subject}</span>
                </div>
              )}
              {tags.length > 0 && (
                <div className="flex items-center gap-2 flex-wrap">
                  <span className="text-sm text-muted-foreground w-20">Tags:</span>
                  {tags.map((tag: string, i: number) => (
                    <Badge key={i} variant="outline" className="text-xs">{tag}</Badge>
                  ))}
                </div>
              )}
            </div>

            {/* Stats */}
            <div className="flex items-center gap-6 mb-6 text-sm">
              <span className="flex items-center gap-1.5"><Download className="size-4 text-muted-foreground" /> <strong>{resource.downloadCount}</strong> downloads</span>
              <span className="flex items-center gap-1.5"><Eye className="size-4 text-muted-foreground" /> <strong>{resource.viewCount}</strong> views</span>
              <span className="flex items-center gap-1.5"><Star className="size-4 text-amber-400" /> <strong>{resource.ratingAvg.toFixed(1)}</strong> rating</span>
            </div>

            {/* Actions */}
            <div className="flex flex-wrap gap-3">
              <Button onClick={handleDownload} className="bg-teal-600 hover:bg-teal-700 text-white">
                <Download className="size-4" /> Download
              </Button>
              <Button variant="outline" onClick={handleSave}>
                <Bookmark className={`size-4 ${saved ? 'fill-teal-600 text-teal-600' : ''}`} />
                {saved ? 'Saved' : 'Save'}
              </Button>
            </div>
          </CardContent>
        </Card>
      </motion.div>

      {/* Uploader Info */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4, delay: 0.1 }}
      >
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center gap-3">
              <Avatar>
                <AvatarFallback className="bg-teal-100 dark:bg-teal-900/30 text-teal-700 dark:text-teal-300">
                  {getInitials(resource.uploaderName || 'U')}
                </AvatarFallback>
              </Avatar>
              <div>
                <p className="font-semibold text-foreground">{resource.uploaderName || 'Unknown User'}</p>
                <p className="text-xs text-muted-foreground">Resource Contributor</p>
              </div>
            </div>
          </CardContent>
        </Card>
      </motion.div>

      {/* Rate This Resource */}
      {user && (
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4, delay: 0.2 }}
        >
          <Card>
            <CardContent className="p-6">
              <h3 className="text-lg font-semibold text-foreground mb-4">Rate this Resource</h3>
              <div className="flex items-center gap-1 mb-4">
                {[1, 2, 3, 4, 5].map((star) => (
                  <button
                    key={star}
                    type="button"
                    className="p-0.5 hover:scale-110 transition-transform"
                    onMouseEnter={() => setHoverRating(star)}
                    onMouseLeave={() => setHoverRating(0)}
                    onClick={() => setUserRating(star)}
                  >
                    <Star
                      className={`size-7 ${
                        star <= (hoverRating || userRating)
                          ? 'text-amber-400 fill-amber-400'
                          : 'text-gray-300 dark:text-gray-600'
                      }`}
                    />
                  </button>
                ))}
                <span className="ml-2 text-sm text-muted-foreground">
                  {userRating > 0 ? `${userRating} star${userRating > 1 ? 's' : ''}` : 'Select a rating'}
                </span>
              </div>
              <Textarea
                placeholder="Write an optional review..."
                value={review}
                onChange={(e) => setReview(e.target.value)}
                className="mb-4"
                rows={3}
              />
              <Button
                onClick={handleRate}
                disabled={userRating === 0 || submittingRating}
                className="bg-teal-600 hover:bg-teal-700 text-white"
              >
                {submittingRating ? 'Submitting...' : 'Submit Rating'}
              </Button>
            </CardContent>
          </Card>
        </motion.div>
      )}
    </div>
  );
}
