
import * as React from 'react';
import { NewAgentPageContent } from '@/components/agents/new-agent-page-content';
import { getCampaigns } from '@/lib/data';
import { getUsers } from '@/lib/data';
import { NewAgentPageSkeleton } from '@/components/agents/new-agent-page-skeleton';

export default async function NewAgentPage() {
  const [campaignsData, usersData] = await Promise.all([
    getCampaigns(),
    getUsers()
  ]);

  return (
    <React.Suspense fallback={<NewAgentPageSkeleton />}>
        <NewAgentPageContent campaigns={campaignsData} users={usersData} />
    </React.Suspense>
  );
}
