import * as React from 'react';
import { notFound } from 'next/navigation';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { getLegalDocs } from '@/lib/data/server-data';
import { format } from 'date-fns';

async function getDocumentBySlug(slug: string) {
    const docs = await getLegalDocs();
    const doc = docs.find(d => (d.slug || d.title.toLowerCase().replace(/\s+/g, '-')) === slug && d.status === 'Active');
    return doc;
}

export default async function LegalDocumentPage({ params }: { params: { slug: string }}) {
    const doc = await getDocumentBySlug(params.slug);

    if (!doc) {
        notFound();
    }
    
    return (
        <Card>
            <CardHeader>
                <CardTitle className="text-3xl">{doc.title}</CardTitle>
                <p className="text-sm text-muted-foreground">Last updated on {format(new Date(doc.lastUpdated), 'MMMM dd, yyyy')}</p>
            </CardHeader>
            <CardContent className="prose prose-lg max-w-none pt-6" dangerouslySetInnerHTML={{ __html: doc.content }} />
        </Card>
    )
}

export async function generateStaticParams() {
    const docs = await getLegalDocs();
    const activeDocs = docs.filter(d => d.status === 'Active' && (d.visibility === 'public' || d.visibility === 'both'));

    return activeDocs.map(doc => ({
        slug: doc.slug || doc.title.toLowerCase().replace(/\s+/g, '-'),
    }));
}
