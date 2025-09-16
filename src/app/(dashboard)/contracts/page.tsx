
import * as React from 'react';
import { ContractsListSkeleton } from '@/components/admin/contracts-list-skeleton';
import { getCustomers } from '@/lib/data';
import { ContractsPageContent } from '@/components/admin/contracts-page-content';
import { getContracts } from '@/lib/data';
import type { Customer, CustomerContract } from '@/lib/types';
import { subDays } from 'date-fns';

const generateContractData = (customers: Customer[], contracts: Record<string, any>): CustomerContract[] => {
    return customers.map((customer, index) => {
        const contract = contracts[customer.id];
        const hasContract = !!contract;
        
        const signatureStatus = hasContract ? (index % 4 === 0 ? 'Signed' : index % 4 === 1 ? 'Sent' : 'N/A') : 'N/A';
        const views = signatureStatus === 'Sent' ? 12 : signatureStatus === 'Signed' ? 5 : 0;
        const lastViewed = signatureStatus === 'Sent' ? subDays(new Date(), 2).toISOString() : signatureStatus === 'Signed' ? subDays(new Date(), 1).toISOString() : null;

        return {
            ...customer,
            contractStatus: hasContract ? 'Created' : 'Pending',
            signatureStatus: signatureStatus,
            views: views,
            lastViewed: lastViewed,
            renewalDate: subDays(new Date(), -30).toISOString(),
        };
    });
};


export default async function ContractsPage() {
    const customers = await getCustomers();
    const contracts = await getContracts();
    const customerContracts = generateContractData(customers, contracts);

    return (
        <React.Suspense fallback={<ContractsListSkeleton />}>
            <ContractsPageContent initialContracts={customerContracts} />
        </React.Suspense>
    )
}
