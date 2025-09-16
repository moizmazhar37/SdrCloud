
'use client';

import * as React from 'react';
import { useRouter } from 'next/navigation';

// This page is a redirect to the correct accounts page.
export default function CustomersPageRedirect() {
    const router = useRouter();
    React.useEffect(() => {
        router.replace('/accounts');
    }, [router]);
    return null;
}
