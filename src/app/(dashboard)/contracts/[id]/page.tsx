
import * as React from 'react';
import { notFound } from 'next/navigation';
import { ContractEditor } from '@/components/admin/contract-editor';
import { getCustomers, type Customer } from '@/lib/data';
import { getContract, getDefaultContractData } from '@/lib/data';
import { ContractEditorSkeleton } from '@/components/admin/contract-editor-skeleton';
import type { ContractFormValues } from '@/lib/types';

interface ContractEditorPageProps {
  params: { id: string };
}

export default async function Page({ params }: ContractEditorPageProps) {
  const { id } = params;
  
  const allCustomers = await getCustomers();
  const customer = allCustomers.find(c => c.id === id);

  if (!customer) {
    notFound();
    return null;
  }

  const savedData = await getContract(customer.id);
  const contractData = savedData || await getDefaultContractData(customer.agentCount, customer.creditsUsed);

  const processedData: ContractFormValues = {
      ...contractData,
      effectiveDate: new Date(contractData.effectiveDate),
  };

  return (
    <React.Suspense fallback={<ContractEditorSkeleton />}>
      <ContractEditor customer={customer} initialContractData={processedData} />
    </React.Suspense>
  )
}
