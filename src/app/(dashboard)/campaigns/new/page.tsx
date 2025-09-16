
'use client';

import * as React from 'react';
import { CampaignWizard } from '@/components/campaigns/campaign-wizard';
import { useRole } from '@/hooks/use-role';
import { useRouter } from 'next/navigation';
import { checkPermission } from '@/lib/rbac';
import { Card, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { getCampaigns } from '@/lib/data';
import type { Campaign } from '@/lib/types';
import { NewAgentPageSkeleton } from '@/components/agents/new-agent-page-skeleton';

export default function NewCampaignPage() {
    const { role } = useRole();
    const router = useRouter();
    const [campaigns, setCampaigns] = React.useState<Campaign[]>([]);
    const [isLoading, setIsLoading] = React.useState(true);
    const hasPermission = checkPermission('/campaigns/new', role);

    React.useEffect(() => {
        if (!hasPermission) {
            router.replace('/dashboard');
        } else {
            async function fetchCampaigns() {
                const fetchedCampaigns = await getCampaigns();
                setCampaigns(fetchedCampaigns);
                setIsLoading(false);
            }
            fetchCampaigns();
        }
    }, [hasPermission, router]);

    if (!hasPermission) {
        return (
            <Card>
                <CardHeader>
                    <CardTitle>Access Denied</CardTitle>
                    <CardDescription>You do not have permission to create campaigns.</CardDescription>
                </CardHeader>
            </Card>
        );
    }

    if (isLoading) {
        return <NewAgentPageSkeleton />;
    }
    
  return (
    <CampaignWizard allCampaigns={campaigns} />
  );
}
