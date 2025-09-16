
import * as React from 'react';
import { AppUserManagement } from '@/components/admin/app-user-management';
import { AddUserDialog } from '@/components/admin/add-user-dialog';
import { getCustomers } from '@/lib/data';
import { getUsers } from '@/lib/data';
import { TeamListSkeleton } from '@/components/admin/team-list-skeleton';


export default async function UsersPage() {
    const [customers, users] = await Promise.all([
        getCustomers(),
        getUsers(),
    ]);

    const pageTitle = 'User Management';
    const pageDescription = 'Manage all users with access to the application across all roles.';

    return (
        <React.Suspense fallback={<TeamListSkeleton />}>
            <div className="space-y-6">
                <div className="flex items-center justify-between">
                        <div>
                            <h1 className="text-3xl font-bold tracking-tight">{pageTitle}</h1>
                            <p className="text-muted-foreground mt-1">{pageDescription}</p>
                        </div>
                        <div className="flex gap-2">
                            <AddUserDialog allCustomers={customers} />
                        </div>
                    </div>
                <AppUserManagement initialUsers={users} allCustomers={customers} />
            </div>
        </React.Suspense>
    );
}
