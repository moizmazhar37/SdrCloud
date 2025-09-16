
'use client';

import * as React from 'react';
import { OwnerAnalyticsDashboard } from './owner-analytics-dashboard';
import { Skeleton } from '@/components/ui/skeleton';
import { Card, CardHeader, CardContent } from '@/components/ui/card';
import { SaasMetricsDashboard } from './saas-metrics-dashboard';

export function AdminDashboardSkeleton() {
  return (
    <div className="flex flex-col flex-1 space-y-6 h-full animate-pulse">
      <div className="flex items-center justify-between">
        <div>
          <Skeleton className="h-8 w-48" />
          <Skeleton className="h-4 w-72 mt-2" />
        </div>
      </div>
       <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <Card><CardHeader><Skeleton className="h-6 w-1/2" /><Skeleton className="h-4 w-1/3 mt-2" /></CardHeader><CardContent><Skeleton className="h-[200px] w-full" /></CardContent></Card>
          <Card><CardHeader><Skeleton className="h-6 w-1/2" /><Skeleton className="h-4 w-1/3 mt-2" /></CardHeader><CardContent><Skeleton className="h-[200px] w-full" /></CardContent></Card>
      </div>
       <Card><CardHeader><Skeleton className="h-6 w-1/2" /><Skeleton className="h-4 w-1/3 mt-2" /></CardHeader><CardContent><Skeleton className="h-[200px] w-full" /></CardContent></Card>
    </div>
  );
}

export function TeamAdminDashboard({ initialMetrics }: { initialMetrics: any }) {
  const pageTitle = 'Team Dashboard';
  const pageDescription = 'Monitor customer accounts and team performance.';

  return (
    <div className="flex flex-col flex-1 space-y-6 h-full">
       <div className="flex items-center justify-between">
            <div>
                <h1 className="text-3xl font-bold tracking-tight">{pageTitle}</h1>
                <p className="text-muted-foreground mt-1">
                {pageDescription}
                </p>
            </div>
        </div>
      
        <div className="space-y-6 flex-1">
            <SaasMetricsDashboard initialMetrics={initialMetrics} />
        </div>
    </div>
  );
}
