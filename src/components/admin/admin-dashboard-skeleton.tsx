
'use client';

import { Card, CardContent, CardHeader } from '@/components/ui/card';
import { Skeleton } from '@/components/ui/skeleton';

export function AdminDashboardSkeleton() {
  return (
    <div className="flex flex-col flex-1 space-y-6 h-full animate-pulse">
      <div className="flex items-center justify-between">
        <div>
          <Skeleton className="h-8 w-48" />
          <Skeleton className="h-4 w-72 mt-2" />
        </div>
      </div>
       <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
          <Card><CardHeader className="flex flex-row items-center justify-between pb-2"><Skeleton className="h-4 w-32" /><Skeleton className="h-4 w-4" /></CardHeader><CardContent><Skeleton className="h-8 w-24" /><Skeleton className="h-3 w-32 mt-1" /></CardContent></Card>
          <Card><CardHeader className="flex flex-row items-center justify-between pb-2"><Skeleton className="h-4 w-32" /><Skeleton className="h-4 w-4" /></CardHeader><CardContent><Skeleton className="h-8 w-24" /><Skeleton className="h-3 w-32 mt-1" /></CardContent></Card>
          <Card><CardHeader className="flex flex-row items-center justify-between pb-2"><Skeleton className="h-4 w-32" /><Skeleton className="h-4 w-4" /></CardHeader><CardContent><Skeleton className="h-8 w-24" /><Skeleton className="h-3 w-32 mt-1" /></CardContent></Card>
          <Card><CardHeader className="flex flex-row items-center justify-between pb-2"><Skeleton className="h-4 w-32" /><Skeleton className="h-4 w-4" /></CardHeader><CardContent><Skeleton className="h-8 w-24" /><Skeleton className="h-3 w-32 mt-1" /></CardContent></Card>
       </div>
       <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <Card><CardHeader><Skeleton className="h-6 w-1/2" /><Skeleton className="h-4 w-1/3 mt-2" /></CardHeader><CardContent><Skeleton className="h-[200px] w-full" /></CardContent></Card>
          <Card><CardHeader><Skeleton className="h-6 w-1/2" /><Skeleton className="h-4 w-1/3 mt-2" /></CardHeader><CardContent><Skeleton className="h-[200px] w-full" /></CardContent></Card>
      </div>
       <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <Card><CardHeader><Skeleton className="h-6 w-1/2" /><Skeleton className="h-4 w-1/3 mt-2" /></CardHeader><CardContent><Skeleton className="h-[200px] w-full" /></CardContent></Card>
            <Card><CardHeader><Skeleton className="h-6 w-1/2" /><Skeleton className="h-4 w-1/3 mt-2" /></CardHeader><CardContent><Skeleton className="h-[200px] w-full" /></CardContent></Card>
       </div>
       <Card><CardHeader><Skeleton className="h-6 w-1/2" /><Skeleton className="h-4 w-1/3 mt-2" /></CardHeader><CardContent><Skeleton className="h-[200px] w-full" /></CardContent></Card>
    </div>
  );
}
