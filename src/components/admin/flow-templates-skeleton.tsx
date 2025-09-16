
'use client';

import { Card, CardContent, CardHeader } from '@/components/ui/card';
import { Skeleton } from '@/components/ui/skeleton';

export function FlowTemplatesSkeleton() {
    return (
        <div className="space-y-6 animate-pulse">
          <div className="flex items-center justify-between">
            <div>
                <Skeleton className="h-8 w-64" />
                <Skeleton className="h-4 w-96 mt-2" />
            </div>
             <Skeleton className="h-10 w-48" />
          </div>
          <Card>
            <CardHeader>
              <Skeleton className="h-6 w-48" />
              <Skeleton className="h-4 w-72" />
            </CardHeader>
            <CardContent>
              <div className="divide-y border rounded-md">
                {[...Array(3)].map((_, i) => (
                    <div key={i} className="flex items-center justify-between p-4">
                        <div className="flex items-center gap-4">
                            <Skeleton className="h-10 w-10" />
                            <div>
                                <Skeleton className="h-5 w-40" />
                                <Skeleton className="h-4 w-64 mt-1" />
                            </div>
                        </div>
                        <Skeleton className="h-9 w-24" />
                    </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </div>
      );
}
