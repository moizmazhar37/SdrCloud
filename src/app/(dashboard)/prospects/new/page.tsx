
import * as React from 'react';
import { getCampaigns } from '@/lib/data';
import { getAgents } from '@/lib/data';
import { NewProspectPageContent } from '@/components/prospects/new-prospect-page-content';
import { NewProspectPageSkeleton } from '@/components/prospects/new-prospect-page-skeleton';

export default async function NewProspectPage() {
  const [campaignsData, agentsData] = await Promise.all([
    getCampaigns(),
    getAgents()
  ]);

  return (
      <React.Suspense fallback={<NewProspectPageSkeleton />}>
        <NewProspectPageContent campaigns={campaignsData} agents={agentsData} />
      </React.Suspense>
  );
}
