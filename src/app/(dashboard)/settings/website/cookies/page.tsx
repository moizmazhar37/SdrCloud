
'use client';
import * as React from 'react';
import { getCookieBannerContent } from '@/lib/data';
import { Skeleton } from '@/components/ui/skeleton';
import { CookieEditor } from '@/components/website/cookie-editor';
import type { CookieBannerFormValues } from '@/lib/types';

function CookieEditorSkeleton() {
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
                   <Skeleton className="h-12 w-full" />
                   <Skeleton className="h-48 w-full" />
                   <Skeleton className="h-48 w-full" />
                </div>
                 <div className="h-full bg-muted rounded-lg lg:col-span-1 flex items-center justify-center p-6">
                    <Skeleton className="h-48 w-full" />
                 </div>
            </div>
        </div>
    )
}

export default function Page() {
    const [content, setContent] = React.useState<CookieBannerFormValues | null>(null);

    React.useEffect(() => {
        async function loadContent() {
            const data = await getCookieBannerContent();
            setContent(data);
        }
        loadContent();
    }, []);

    if (!content) {
        return <CookieEditorSkeleton />;
    }

    return (
        <React.Suspense fallback={<CookieEditorSkeleton />}>
            <CookieEditor content={content} />
        </React.Suspense>
    )
}
