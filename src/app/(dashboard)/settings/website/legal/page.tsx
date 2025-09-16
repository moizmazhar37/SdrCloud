
'use client';
import * as React from 'react';
import { Skeleton } from '@/components/ui/skeleton';
import { LegalSettingsPageContent } from '@/components/website/legal-settings-page-content';

function LegalPageSkeleton() {
  return (
    <div className="space-y-6 animate-pulse">
      <div className="flex items-center justify-between mb-6">
        <div>
            <Skeleton className="h-8 w-64" />
            <Skeleton className="h-4 w-96 mt-2" />
        </div>
        <Skeleton className="h-10 w-40" />
      </div>
      <div className="p-0">
          <div className="divide-y">
            {[...Array(3)].map((_, i) => (
              <div key={i} className="flex items-center justify-between p-4">
                  <div className="flex items-center gap-3">
                      <Skeleton className="h-5 w-5" />
                      <div className="space-y-1">
                          <Skeleton className="h-5 w-40" />
                          <Skeleton className="h-4 w-48" />
                      </div>
                  </div>
                  <div className="flex items-center gap-4">
                      <Skeleton className="h-6 w-20 rounded-full" />
                      <Skeleton className="h-6 w-20 rounded-full" />
                      <Skeleton className="h-9 w-24" />
                  </div>
              </div>
            ))}
          </div>
      </div>
    </div>
  )
}

export default function Page() {
    return (
        <React.Suspense fallback={<LegalPageSkeleton />}>
            <LegalSettingsPageContent />
        </React.Suspense>
    )
}
