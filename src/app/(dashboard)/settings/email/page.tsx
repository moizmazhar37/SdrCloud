
'use client';

import * as React from 'react';
import { EmailSetup } from '@/components/settings/email-setup';
import { useRole } from '@/hooks/use-role';
import { useRouter } from 'next/navigation';
import { Card, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Skeleton } from '@/components/ui/skeleton';
import { checkPermission } from '@/lib/rbac';
import { useBreadcrumbs } from '@/hooks/use-breadcrumbs';

function EmailSettingsSkeleton() {
    return (
        <div className="space-y-6 animate-pulse">
            <div className="flex items-center justify-between">
                <div>
                    <Skeleton className="h-8 w-64" />
                    <Skeleton className="h-4 w-96 mt-2" />
                </div>
            </div>
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                <div className="lg:col-span-2 space-y-6">
                    <Skeleton className="h-48 w-full" />
                    <Skeleton className="h-64 w-full" />
                </div>
                <div className="lg:col-span-1">
                    <Skeleton className="h-72 w-full" />
                </div>
            </div>
        </div>
    )
}

export default function EmailSettingsPage() {
    const { role, isLoading } = useRole();
    const router = useRouter();
    const { setBreadcrumbs } = useBreadcrumbs();
    const hasPermission = checkPermission('/settings/email', role);

    React.useEffect(() => {
        setBreadcrumbs([
            { label: 'Settings', href: '/settings' },
            { label: 'Email Setup', href: '/settings/email' },
        ]);
        if (!isLoading && !hasPermission) {
            router.replace('/dashboard');
        }
    }, [isLoading, hasPermission, router, setBreadcrumbs]);

    if (isLoading) {
        return <EmailSettingsSkeleton />;
    }

    if (!hasPermission) {
        return (
            <Card>
                <CardHeader>
                    <CardTitle>Access Denied</CardTitle>
                    <CardDescription>You do not have permission to view this page.</CardDescription>
                </CardHeader>
            </Card>
        );
    }

    return <EmailSetup />;
}
