

'use client';
import * as React from 'react';
import { HomePageEditor } from '@/components/website/home-page-editor';
import { getHomePageContent } from '@/lib/data/client-data';
import type { HomePageFormValues } from '@/lib/types';
import { Skeleton } from '@/components/ui/skeleton';

function HomePageEditorSkeleton() {
    return (
        <div className="flex flex-col h-full animate-pulse">
            <div className="flex items-center justify-between pb-4 border-b">
                <div>
                    <Skeleton className="h-8 w-72" />
                    <Skeleton className="h-4 w-96 mt-2" />
                </div>
                <div className="flex gap-2">
                    <Skeleton className="h-10 w-32" />
                    <Skeleton className="h-10 w-40" />
                </div>
            </div>
            <div className="flex-1 grid grid-cols-1 lg:grid-cols-2 gap-6 overflow-hidden pt-4">
                <div className="h-full lg:col-span-1 space-y-4">
                    <Skeleton className="h-12 w-full" />
                    <Skeleton className="h-12 w-full" />
                    <Skeleton className="h-12 w-full" />
                </div>
                 <div className="h-full bg-muted rounded-lg lg:col-span-1 p-6 space-y-4">
                    <Skeleton className="h-8 w-3/4" />
                     <Skeleton className="h-4 w-full" />
                     <Skeleton className="h-4 w-full" />
                      <Skeleton className="h-4 w-5/6" />
                 </div>
            </div>
        </div>
    )
}


export default function HomePage() {
  const [content, setContent] = React.useState<HomePageFormValues | null>(null);

  React.useEffect(() => {
    async function loadContent() {
        const data = await getHomePageContent();
        setContent(data);
    }
    loadContent();
  }, []);
  
  if (!content) {
    return <HomePageEditorSkeleton />;
  }

  return (
    <React.Suspense fallback={<HomePageEditorSkeleton />}>
      <HomePageEditor content={content} />
    </React.Suspense>
  );
}

