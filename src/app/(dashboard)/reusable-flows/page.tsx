
import * as React from 'react';
import { getReusableFlows } from '@/lib/data';
import { ReusableFlowsPageContent } from '@/components/admin/reusable-flows-page-content';
import { ReusableFlowsSkeleton } from '@/components/admin/reusable-flows-skeleton';

export default async function ReusableFlowsPage() {
    const flowsData = await getReusableFlows();

    return (
        <React.Suspense fallback={<ReusableFlowsSkeleton />}>
            <ReusableFlowsPageContent initialFlows={flowsData} />
        </React.Suspense>
    );
}
