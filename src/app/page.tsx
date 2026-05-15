'use client';

import React, { useEffect } from 'react';
import { useAppStore } from '@/lib/store';
import AppShell from '@/components/layout/AppShell';
import { Loader2 } from 'lucide-react';

export default function Home() {
  const { isLoading, initialize } = useAppStore();

  useEffect(() => {
    initialize();
  }, [initialize]);

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-background">
        <div className="flex flex-col items-center gap-4">
          <div className="w-12 h-12 rounded-xl bg-teal-600 flex items-center justify-center">
            <Loader2 className="size-6 text-white animate-spin" />
          </div>
          <p className="text-sm text-muted-foreground">Loading EduShare...</p>
        </div>
      </div>
    );
  }

  return <AppShell />;
}
