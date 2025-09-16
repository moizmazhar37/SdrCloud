
import * as React from 'react';
import { AutomationTemplatesPageContent } from '@/components/admin/automation-templates-page-content';
import { ReusableFlowsSkeleton } from '@/components/admin/reusable-flows-skeleton';
import { getFlowTemplates } from '@/lib/data';

export default async function AutomationTemplatesPage() {
    const templates = await getFlowTemplates();
    return (
        <React.Suspense fallback={<ReusableFlowsSkeleton />}>
            <AutomationTemplatesPageContent initialTemplates={templates} />
        </React.Suspense>
    );
}
