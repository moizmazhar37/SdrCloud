
'use client';

import * as React from 'react';
import { DemoLeadsDashboard } from '@/components/admin/demo-leads-dashboard';
import { LeadsDashboardSkeleton } from '@/components/admin/leads-dashboard-skeleton';
import { useRole } from '@/hooks/use-role';
import { useRouter } from 'next/navigation';

export default function IdentifiedVisitorsPage() {
    const { role, isLoading } = useRole();
    const router = useRouter();
    const hasPermission = role === 'Owner' || role === 'Admin' || role === 'Team Owner' || role === 'Team Admin' || role === 'Customer Admin' || role === 'Customer User';

    React.useEffect(() => {
        if (!isLoading && !hasPermission) {
            router.replace('/dashboard');
        }
    }, [isLoading, hasPermission, router]);

    if (isLoading) {
        return <LeadsDashboardSkeleton />;
    }
    
    if (!hasPermission) {
        return null;
    }

    return (
       <DemoLeadsDashboard initialTab="visitors" />
    )
}
