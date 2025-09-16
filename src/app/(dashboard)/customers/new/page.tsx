
'use client';

import * as React from 'react';
import { useRouter } from 'next/navigation';

// This page is a redirect to the correct accounts page.
export default function NewCustomerPageRedirect() {
    const router = useRouter();
    React.useEffect(() => {
        router.replace('/accounts/new');
    }, [router]);
    return null;
}
