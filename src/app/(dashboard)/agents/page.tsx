
import * as React from 'react';
import { AgentsPageContent } from '@/components/agents/agents-page-content';
import { getAgents } from '@/lib/data';
import { AgentsPageSkeleton } from '@/components/agents/agents-page-skeleton';
import { getCampaigns } from '@/lib/data';
import { getUsers } from '@/lib/data';

// This is now a Server Component. It can be async.
export default async function AgentsPage() {

    // Fetch all data on the server in parallel.
    const [agentsData, campaignsData, usersData] = await Promise.all([
        getAgents(),
        getCampaigns(),
        getUsers()
    ]);

    return (
        <React.Suspense fallback={<AgentsPageSkeleton />}>
            <AgentsPageContent 
                initialAgents={agentsData} 
                campaigns={campaignsData} 
                users={usersData} 
            />
        </React.Suspense>
    );
}
