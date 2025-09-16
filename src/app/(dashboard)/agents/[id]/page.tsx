
import * as React from 'react';
import { notFound } from 'next/navigation';
import { AgentDetails } from '@/components/agents/agent-details';
import { getAgent, getProspectsByCampaign } from '@/lib/data';
import { AgentDetailsSkeleton } from '@/components/agents/agent-details-skeleton';

type AgentDetailsPageProps = {
  params: { id: string };
};

// This is now a Server Component that fetches all necessary data.
export default async function AgentDetailsPage({ params }: AgentDetailsPageProps) {
  const { id } = params;
  
  const agentData = await getAgent(id);

  if (!agentData) {
    notFound();
    return null;
  }
  
  // Fetch prospects using the campaignId from the agent data
  const prospectsData = await getProspectsByCampaign(agentData.campaignId);

  return (
    <React.Suspense fallback={<AgentDetailsSkeleton />}>
      <AgentDetails initialAgent={agentData} initialProspects={prospectsData} />
    </React.Suspense>
  );
}
