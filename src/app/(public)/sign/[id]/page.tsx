
import * as React from 'react';
import { notFound } from 'next/navigation';
import { getCustomers, type Customer } from '@/lib/data';
import { getContract } from '@/lib/data';
import { ContractPreview } from '@/components/admin/contract-preview';
import type { ContractFormValues } from '@/lib/types';
import { SignContractPageContent } from '../sign-contract-client-page';
import { Skeleton } from '@/components/ui/skeleton';

function SignPageSkeleton() {
    return (
      <div className="container mx-auto px-4 sm:px-6 lg:px-8 py-12 animate-pulse">
        <Skeleton className="h-[80vh] w-full" />
        <Skeleton className="h-32 w-full mt-8" />
      </div>
    );
  }

export default async function Page({ params }: { params: { id: string } }) {
  const allCustomers = await getCustomers();
  const customer = allCustomers.find(c => c.id === params.id);
  
  if (!customer) {
    notFound();
    return;
  }
  
  const contractData = await getContract(customer.id);
  if (!contractData) {
      notFound();
      return;
  }

  return (
      <React.Suspense fallback={<SignPageSkeleton />}>
        <SignContractPageContent customer={customer} contractData={contractData} />
      </React.Suspense>
  )
}
