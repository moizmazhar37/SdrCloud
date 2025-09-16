
import * as React from 'react';
import { CustomerList } from '@/components/admin/customer-list';
import { CustomerListSkeleton } from '@/components/admin/customer-list-skeleton';

// This is now a Server Component
export default async function AccountsPage() {
    // Data fetching will now happen inside CustomerList which can be a server component
    // or a client component that fetches data. For this structure, we'll keep CustomerList
    // as it is, assuming it handles its own data or is passed data from a higher-level
    // server component if one existed. This page itself doesn't need to fetch data.
    // The main optimization is removing the client-side role check and redirection logic,
    // which should be handled by middleware or the layout.
    return (
        <React.Suspense fallback={<CustomerListSkeleton />}>
             <CustomerList />
        </React.Suspense>
    );
}
