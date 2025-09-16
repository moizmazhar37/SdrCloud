
import * as React from 'react';
import { NotificationsPageContent } from '@/components/admin/notifications-page-content';
import { NotificationsPageSkeleton } from '@/components/admin/notifications-page-skeleton';

export default async function NotificationsPage() {
    // Data fetching logic will be moved to the client component `NotificationsPageContent`
    // to use the `useRole` hook for getting the current user's ID.
    // This page itself remains a server component.
    return (
        <React.Suspense fallback={<NotificationsPageSkeleton />}>
            <NotificationsPageContent />
        </React.Suspense>
    );
}
