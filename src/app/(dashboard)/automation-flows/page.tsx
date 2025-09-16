
import * as React from 'react';
import { getFlowTemplates } from '@/lib/data';
import { FlowTemplatesPageContent } from '@/components/admin/flow-templates-page-content';
import { FlowTemplatesSkeleton } from '@/components/admin/flow-templates-skeleton';

export default async function AutomationFlowsPage() {
    const templatesData = await getFlowTemplates();
    return (
        <React.Suspense fallback={<FlowTemplatesSkeleton />}>
            <FlowTemplatesPageContent initialTemplates={templatesData} />
        </React.Suspense>
    );
}
