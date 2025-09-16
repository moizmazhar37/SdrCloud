
import * as React from 'react';
import { notFound } from 'next/navigation';
import { ProspectPageSkeleton } from '@/components/prospects/prospect-page-skeleton';
import { ProspectDetails } from '@/components/prospects/prospect-details';
import { getProspect, getCampaign } from '@/lib/data';
import { getUserProfile } from '@/lib/data';
import { onAuthStateChangedHelper } from '@/lib/firebase/auth';
import type { Prospect } from '@/lib/types';

interface SingleProspectPageProps {
  params: { id: string };
}

// This is now a Server Component
export default async function SingleProspectPage({ params }: SingleProspectPageProps) {
  const { id } = params;

  // Fetch the prospect data on the server.
  const prospectData = await getProspect(id);

  if (!prospectData) {
    notFound();
    return null;
  }
  
  // In a real app with server-side auth, we'd get the user's session here.
  // For now, we continue to rely on the client-side useRole hook for permission checks in the details component,
  // but the initial data load is now server-side.
  
  return (
    <React.Suspense fallback={<ProspectPageSkeleton />}>
      <ProspectDetails prospect={prospectData as Prospect} />
    </React.Suspense>
  );
}
