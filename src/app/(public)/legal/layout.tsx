
'use client';

import * as React from 'react';
import Link from 'next/link';
import type { LegalDocument } from '@/lib/types';
import { cn } from '@/lib/utils';
import { Gavel, ShieldCheck, Accessibility } from 'lucide-react';
import { Skeleton } from '@/components/ui/skeleton';
import { usePathname } from 'next/navigation';
import { getLegalDocs } from '@/lib/data/client-data';

function LegalSidebar() {
    const pathname = usePathname();
    const [docs, setDocs] = React.useState<LegalDocument[]>([]);
    const [loading, setLoading] = React.useState(true);

    React.useEffect(() => {
        async function loadDocs() {
            setLoading(true);
            const allDocs = await getLegalDocs();
            const activeDocs = allDocs.filter(d => d.status === 'Active' && (d.visibility === 'public' || d.visibility === 'both'));
            setDocs(activeDocs);
            setLoading(false);
        }
        loadDocs();
    }, []);

    const getIcon = (title: string) => {
        if (title.toLowerCase().includes('accessibility')) return <Accessibility className="h-4 w-4 mr-2" />;
        if (title.toLowerCase().includes('privacy')) return <ShieldCheck className="h-4 w-4 mr-2" />;
        return <Gavel className="h-4 w-4 mr-2" />;
    }
    
    if (loading) {
        return <LegalSidebarSkeleton />
    }

    return (
        <nav className="flex flex-col gap-2">
            {docs.map(doc => {
                const slug = doc.slug || doc.title.toLowerCase().replace(/\s+/g, '-');
                const href = `/legal/${slug}`;
                const isActive = pathname === href;

                return (
                    <Link
                        key={doc.id}
                        href={href}
                        className={cn(
                            'flex items-center rounded-md px-3 py-2 text-sm font-medium transition-colors',
                            isActive ? 'bg-muted font-semibold text-foreground' : 'text-muted-foreground hover:bg-muted hover:text-foreground'
                        )}
                    >
                        {getIcon(doc.title)}
                        {doc.title}
                    </Link>
                )
            })}
        </nav>
    );
}

function LegalSidebarSkeleton() {
    return (
        <div className="space-y-2">
            {[...Array(3)].map((_, i) => (
                <Skeleton key={i} className="h-9 w-full" />
            ))}
        </div>
    )
}

export default function LegalLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="container mx-auto px-4 sm:px-6 lg:px-8 py-16 md:py-20">
       <div className="text-center mb-12">
        <h1 className="text-4xl md:text-5xl font-extrabold tracking-tight text-foreground">
          Legal Center
        </h1>
        <p className="mt-4 max-w-2xl mx-auto text-lg md:text-xl text-muted-foreground">
          Our policies and terms for using SDRCloud.AI.
        </p>
      </div>
      <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
        <aside className="md:col-span-1">
            <React.Suspense fallback={<LegalSidebarSkeleton />}>
                <LegalSidebar />
            </React.Suspense>
        </aside>
        <main className="md:col-span-3">
          {children}
        </main>
      </div>
    </div>
  );
}
