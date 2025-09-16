
import * as React from 'react';
import { notFound } from 'next/navigation';
import { EditUserForm } from '@/components/admin/edit-user-form';
import { getUserProfile } from '@/lib/data';
import { getCustomers } from '@/lib/data';
import { EditUserPageSkeleton } from '@/components/admin/edit-user-form';

interface EditUserPageProps {
    params: { id: string }
}

export default async function EditUserPage({ params }: EditUserPageProps) {
  const { id } = params;
  
  const [memberData, customerData] = await Promise.all([
      getUserProfile(id),
      getCustomers(),
  ]);
  
  if (!memberData) {
      notFound();
      return;
  }

  return (
    <React.Suspense fallback={<EditUserPageSkeleton />}>
      <EditUserForm 
          initialUser={memberData}
          allCustomers={customerData}
      />
    </React.Suspense>
  );
}
