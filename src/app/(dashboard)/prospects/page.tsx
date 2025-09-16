
import * as React from 'react';
import { ProspectsPageContent } from '@/components/prospects/prospects-page-content';
import { getProspects } from '@/lib/data';
import { getAgents } from '@/lib/data';
import { getCampaigns } from '@/lib/data';
import { ProspectsPageSkeleton } from '@/components/prospects/prospects-page-skeleton';

// This is now a Server Component
export default async function ProspectsPage() {
    
    // Fetch all necessary data on the server in parallel
    const [prospects, agents, campaigns] = await Promise.all([
        getProspects(),
        getAgents(),
        getCampaigns(),
    ]);

    return (
        <React.Suspense fallback={<ProspectsPageSkeleton />}>
            <ProspectsPageContent initialData={{ prospects, agents, campaigns }} />
        </React.Suspense>
    );
}
