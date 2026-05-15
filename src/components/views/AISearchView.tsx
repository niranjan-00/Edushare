'use client';

import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { useAppStore } from '@/lib/store';
import { api } from '@/lib/api';
import type { Resource } from '@/types';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { Skeleton } from '@/components/ui/skeleton';
import {
  Sparkles,
  Search,
  Download,
  Eye,
  Star,
  Bookmark,
  Lightbulb,
  TrendingUp,
  BookOpen,
  Loader2,
} from 'lucide-react';
import { getFileTypeConfig } from '@/lib/helpers';
import { toast } from 'sonner';

interface AIResult {
  insights?: string;
  suggestedCategories?: string[];
  suggestedFileTypes?: string[];
  resources?: Resource[];
}

export default function AISearchView() {
  const { setView, user } = useAppStore();
  const [query, setQuery] = useState('');
  const [searching, setSearching] = useState(false);
  const [results, setResults] = useState<AIResult | null>(null);
  const [recommendations, setRecommendations] = useState<Resource[]>([]);
  const [loadingRecs, setLoadingRecs] = useState(true);
  const [savedIds, setSavedIds] = useState<Set<number>>(new Set());

  useEffect(() => {
    if (user) {
      api.aiRecommend().then((data) => {
        setRecommendations((data as Record<string, unknown>).resources as Resource[] || []);
      }).catch(() => {}).finally(() => setLoadingRecs(false));

      api.getSavedResources().then((data) => {
        const ids = new Set((data as unknown as { resourceId: number }[]).map((s) => s.resourceId));
        setSavedIds(ids);
      }).catch(() => {});
    } else {
      setLoadingRecs(false);
    }
  }, [user]);

  const handleSearch = async () => {
    if (!query.trim()) return;
    setSearching(true);
    setResults(null);
    try {
      const data = await api.aiSearch(query.trim());
      setResults(data as unknown as AIResult);
    } catch {
      toast.error('AI search failed. Please try again.');
    } finally {
      setSearching(false);
    }
  };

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
    } catch { /* silent */ }
  };

  const resourceResults = results?.resources || [];

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-6 space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-foreground flex items-center gap-2">
          <Sparkles className="size-6 text-teal-600" /> AI Search
        </h1>
        <p className="text-muted-foreground text-sm">Find resources with AI-powered intelligence</p>
      </div>

      {/* Search Input */}
      <Card className="border-2 border-teal-200 dark:border-teal-800">
        <CardContent className="p-4">
          <div className="flex gap-2">
            <div className="relative flex-1">
              <Sparkles className="absolute left-3 top-1/2 -translate-y-1/2 size-4 text-teal-500" />
              <Input
                placeholder="Ask anything about educational resources..."
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                className="pl-9 h-11"
                onKeyDown={(e) => { if (e.key === 'Enter') handleSearch(); }}
              />
            </div>
            <Button onClick={handleSearch} className="bg-teal-600 hover:bg-teal-700 text-white h-11 px-6" disabled={searching}>
              {searching ? <Loader2 className="size-4 animate-spin" /> : <Search className="size-4" />}
              Search
            </Button>
          </div>
        </CardContent>
      </Card>

      {/* AI Insights */}
      {results?.insights && (
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}>
          <Card className="bg-gradient-to-r from-teal-50 to-emerald-50 dark:from-teal-950/20 dark:to-emerald-950/20 border-teal-200 dark:border-teal-800">
            <CardContent className="p-4">
              <div className="flex items-start gap-3">
                <div className="w-8 h-8 rounded-lg bg-teal-100 dark:bg-teal-900/30 flex items-center justify-center shrink-0">
                  <Lightbulb className="size-4 text-teal-600" />
                </div>
                <div>
                  <h3 className="font-semibold text-foreground text-sm mb-1">AI Insights</h3>
                  <p className="text-sm text-muted-foreground leading-relaxed">{results.insights}</p>
                  {(results.suggestedCategories?.length ?? 0) > 0 && (
                    <div className="flex flex-wrap gap-1.5 mt-3">
                      {results.suggestedCategories!.map((c) => (
                        <Badge key={c} variant="secondary" className="text-xs">{c}</Badge>
                      ))}
                    </div>
                  )}
                  {(results.suggestedFileTypes?.length ?? 0) > 0 && (
                    <div className="flex flex-wrap gap-1.5 mt-2">
                      {results.suggestedFileTypes!.map((ft) => (
                        <Badge key={ft} variant="outline" className="text-xs">{ft.toUpperCase()}</Badge>
                      ))}
                    </div>
                  )}
                </div>
              </div>
            </CardContent>
          </Card>
        </motion.div>
      )}

      {/* Search Results */}
      {searching && (
        <div className="flex items-center justify-center py-12">
          <Loader2 className="size-8 animate-spin text-teal-600" />
        </div>
      )}

      {resourceResults.length > 0 && (
        <div>
          <h2 className="text-lg font-semibold text-foreground mb-3">Search Results</h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {resourceResults.map((r, i) => {
              const cfg = getFileTypeConfig(r.fileType);
              return (
                <motion.div
                  key={r.id}
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: i * 0.05 }}
                >
                  <Card className="hover:shadow-md transition-shadow cursor-pointer" onClick={() => setView('resource-detail', r.id)}>
                    <CardContent className="p-4">
                      <div className="flex items-start gap-3">
                        <div className={`w-10 h-10 rounded-lg ${cfg.bgClass} flex items-center justify-center shrink-0`}>
                          <cfg.icon className={`size-5 ${cfg.textClass}`} />
                        </div>
                        <div className="flex-1 min-w-0">
                          <h3 className="font-semibold text-sm line-clamp-1">{r.title}</h3>
                          <p className="text-xs text-muted-foreground line-clamp-2 mt-0.5">{r.description || 'No description'}</p>
                          <div className="flex items-center gap-3 text-xs text-muted-foreground mt-2">
                            <span className="flex items-center gap-1"><Download className="size-3" /> {r.downloadCount}</span>
                            <span className="flex items-center gap-1"><Eye className="size-3" /> {r.viewCount}</span>
                            <span className="flex items-center gap-1"><Star className="size-3 text-amber-400" /> {r.ratingAvg.toFixed(1)}</span>
                          </div>
                        </div>
                        <Button size="sm" variant="ghost" className="size-8 p-0" onClick={(e) => handleSave(r.id, e)}>
                          <Bookmark className={`size-4 ${savedIds.has(r.id) ? 'fill-teal-600 text-teal-600' : ''}`} />
                        </Button>
                      </div>
                    </CardContent>
                  </Card>
                </motion.div>
              );
            })}
          </div>
        </div>
      )}

      {/* AI Recommendations (when not searching) */}
      {!searching && !results && (
        <div>
          <h2 className="text-lg font-semibold text-foreground mb-3 flex items-center gap-2">
            <TrendingUp className="size-5 text-teal-600" /> Recommended for You
          </h2>
          {loadingRecs ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {[1, 2, 3, 4].map((i) => <Skeleton key={i} className="h-28" />)}
            </div>
          ) : recommendations.length === 0 ? (
            <Card>
              <CardContent className="p-12 text-center">
                <BookOpen className="size-12 mx-auto text-muted-foreground/50 mb-4" />
                <h3 className="text-lg font-semibold mb-2">No recommendations yet</h3>
                <p className="text-muted-foreground text-sm">Start browsing and downloading resources to get personalized recommendations.</p>
              </CardContent>
            </Card>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {recommendations.map((r, i) => {
                const cfg = getFileTypeConfig(r.fileType);
                return (
                  <motion.div
                    key={r.id}
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: i * 0.05 }}
                  >
                    <Card className="hover:shadow-md transition-shadow cursor-pointer" onClick={() => setView('resource-detail', r.id)}>
                      <CardContent className="p-4">
                        <div className="flex items-start gap-3">
                          <div className={`w-10 h-10 rounded-lg ${cfg.bgClass} flex items-center justify-center shrink-0`}>
                            <cfg.icon className={`size-5 ${cfg.textClass}`} />
                          </div>
                          <div className="flex-1 min-w-0">
                            <h3 className="font-semibold text-sm line-clamp-1">{r.title}</h3>
                            <p className="text-xs text-muted-foreground line-clamp-2 mt-0.5">{r.description || 'No description'}</p>
                            <div className="flex items-center gap-3 text-xs text-muted-foreground mt-2">
                              <span className="flex items-center gap-1"><Download className="size-3" /> {r.downloadCount}</span>
                              <span className="flex items-center gap-1"><Star className="size-3 text-amber-400" /> {r.ratingAvg.toFixed(1)}</span>
                            </div>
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
      )}
    </div>
  );
}
