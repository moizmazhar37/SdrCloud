
'use client';

import * as React from 'react';
import { BillingContent } from '@/components/billing/billing-page-content';
import { useRole } from '@/hooks/use-role';
import { BillingPageSkeleton } from '@/components/billing/billing-page-skeleton';

export default function BillingSettingsPage() {
    const { isLoading } = useRole();

    if (isLoading) {
        return <BillingPageSkeleton />;
    }

    return (
        <React.Suspense fallback={<BillingPageSkeleton />}>
            <BillingContent />
        </React.Suspense>
    )
}

    