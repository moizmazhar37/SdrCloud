
import * as React from 'react';
import { CampaignsPageContent } from '@/components/campaigns/campaigns-page-content';
import { getCampaigns } from '@/lib/data';
import { CampaignsPageSkeleton } from '@/components/campaigns/campaigns-page-skeleton';

// This is now a Server Component
export default async function CampaignsPage() {
  // Fetch data on the server
  const campaignsData = await getCampaigns();

  return (
    <React.Suspense fallback={<CampaignsPageSkeleton />}>
        <CampaignsPageContent initialCampaigns={campaignsData} />
    </React.Suspense>
  );
}
