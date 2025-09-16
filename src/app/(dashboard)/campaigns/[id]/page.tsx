
import * as React from 'react';
import { notFound } from 'next/navigation';
import { CampaignDetailsSkeleton } from '@/components/campaigns/campaign-details-skeleton';
import { getCampaign } from '@/lib/data';
import { getAgentsByCampaign } from '@/lib/data';
import { CampaignDetails } from '@/components/campaigns/campaign-details';

// This is now a Server Component
export default async function CampaignDetailsPage({ params }: { params: { id: string } }) {
  const { id } = params;
  
  // Fetch all data on the server in parallel.
  const [campaignData, agentsData] = await Promise.all([
    getCampaign(id),
    getAgentsByCampaign(id)
  ]);
  
  if (!campaignData) {
    notFound();
    return null;
  }

  return (
    <React.Suspense fallback={<CampaignDetailsSkeleton />}>
      <CampaignDetails initialCampaign={campaignData} initialAgents={agentsData} />
    </React.Suspense>
  )
}
