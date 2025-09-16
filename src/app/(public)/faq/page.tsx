
'use client';

import * as React from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import Link from 'next/link';
import { getFaqPageContent } from '@/lib/data/client-data';
import FaqSearch from '@/components/website/faq-search';
import { Skeleton } from '@/components/ui/skeleton';
import type { FaqPageFormValues } from '@/lib/types';

function FaqPageSkeleton() {
    return (
        <div className="container mx-auto px-4 sm:px-6 lg:px-8 py-20 md:py-24 animate-pulse">
            <div className="text-center mb-12 space-y-4">
                 <Skeleton className="h-12 w-3/4 mx-auto" />
                 <Skeleton className="h-6 w-1/2 mx-auto" />
            </div>
            <Card className="max-w-4xl mx-auto">
                <CardHeader>
                    <Skeleton className="h-8 w-1/2" />
                    <Skeleton className="h-4 w-3/4" />
                </CardHeader>
                <CardContent>
                    <Skeleton className="h-48 w-full" />
                </CardContent>
            </Card>
        </div>
    );
}

export default function FaqPage() {
    const [faqContent, setFaqContent] = React.useState<FaqPageFormValues | null>(null);

    React.useEffect(() => {
        async function loadContent() {
            const data = await getFaqPageContent();
            setFaqContent(data);
        }
        loadContent();
    }, []);
    
    if (!faqContent || !faqContent.faqs) {
      return <FaqPageSkeleton />;
    }

    return (
        <div className="container mx-auto px-4 sm:px-6 lg:px-8 py-20 md:py-24">
        <div className="text-center mb-12">
            <h1 className="text-4xl md:text-5xl font-extrabold tracking-tight">Frequently Asked Questions</h1>
            <p className="mt-4 max-w-2xl mx-auto text-lg md:text-xl text-muted-foreground">
            Find answers to common questions about SDRCloud.AI.
            </p>
        </div>
        <Card className="max-w-4xl mx-auto">
            <CardHeader>
                <CardTitle>Help & Support</CardTitle>
                <CardDescription>
                    If you cannot find an answer here, please <Link href="/contact" className="text-primary hover:underline">contact our support team</Link>.
                </CardDescription>
            </CardHeader>
            <CardContent>
               <FaqSearch allFaqs={faqContent.faqs} />
            </CardContent>
        </Card>
        </div>
    );
}
