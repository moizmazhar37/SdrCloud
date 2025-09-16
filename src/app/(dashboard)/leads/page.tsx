
'use client';

import React from 'react';
import { useRouter } from 'next/navigation';

export default function LeadsPage() {
  const router = useRouter();

  React.useEffect(() => {
    router.replace('/identified-visitors');
  }, [router]);

  return null;
}
