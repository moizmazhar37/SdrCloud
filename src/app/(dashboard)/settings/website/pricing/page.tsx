
'use client';
import * as React from 'react';
import { getPricingPageContent } from '@/lib/data';
import { Skeleton } from '@/components/ui/skeleton';
import type { PricingPageFormValues } from '@/lib/types';
import { PricingEditor } from '@/components/website/pricing-editor';

function PageSkeleton() {
    return (
        <div className="flex flex-col h-full animate-pulse">
            <div className="flex items-center justify-between pb-4 border-b">
                <div>
                    <Skeleton className="h-8 w-64" />
                    <Skeleton className="h-4 w-96 mt-2" />
                </div>
                <div className="flex gap-2">
                    <Skeleton className="h-10 w-32" />
                    <Skeleton className="h-10 w-40" />
                </div>
            </div>
             <div className="flex-1 grid grid-cols-1 lg:grid-cols-2 gap-6 overflow-hidden pt-4">
                <div className="h-full lg:col-span-1 space-y-4">
                    <Skeleton className="h-48 w-full" />
                    <Skeleton className="h-64 w-full" />
                </div>
                 <div className="h-full bg-muted rounded-lg lg:col-span-1 p-6 space-y-4">
                    <Skeleton className="h-8 w-3/4" />
                     <Skeleton className="h-4 w-full" />
                     <Skeleton className="h-4 w-full" />
                      <Skeleton className="h-4 w-5/6" />
                 </div>
            </div>
        </div>
    );
}


export default function Page() {
    const [content, setContent] = React.useState<PricingPageFormValues | null>(null);

    React.useEffect(() => {
        async function loadContent() {
            const data = await getPricingPageContent();
            const formattedContent = {
                ...data,
                tiers: data.tiers.map(t => ({...t, features: (t.features || []).map(f => (typeof f === 'string' ? {value: f} : f))}))
            };
            setContent(formattedContent as PricingPageFormValues);
        }
        loadContent();
    }, []);

    if (!content) {
        return <PageSkeleton />;
    }
    
    return (
        <React.Suspense fallback={<PageSkeleton />}>
            <PricingEditor content={content} />
        </React.Suspense>
    )
}
