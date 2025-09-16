
'use client';

import * as React from 'react';
import { getWatchDemoPageContent } from '@/lib/data/client-data';
import { WatchDemoClientPage } from '@/components/website/watch-demo-client-page';
import { Skeleton } from '@/components/ui/skeleton';
import type { WatchDemoPageFormValues } from '@/lib/types';

function WatchDemoPageSkeleton() {
    return (
         <div className="relative min-h-screen bg-secondary animate-pulse">
             <div className="py-12 md:py-16">
                 <div className="mx-auto px-4 sm:px-6 lg:px-8 max-w-7xl">
                     <div className="grid grid-cols-1 md:grid-cols-5 gap-8">
                         <div className="md:col-span-3">
                             <Skeleton className="w-full aspect-video" />
                         </div>
                         <div className="md:col-span-2">
                             <Skeleton className="w-full h-[60vh]" />
                         </div>
                     </div>
                 </div>
             </div>
         </div>
    )
}

export default function WatchDemoPage() {
    const [content, setContent] = React.useState<WatchDemoPageFormValues | null>(null);

    React.useEffect(() => {
        async function loadContent() {
            const data = await getWatchDemoPageContent();
            setContent(data);
        }
        loadContent();
    }, []);
    
    if (!content || !content.gate) {
      return <WatchDemoPageSkeleton />;
    }
    
    return <WatchDemoClientPage content={content} />;
}
