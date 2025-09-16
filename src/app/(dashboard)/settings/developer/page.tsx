
'use client';

import * as React from 'react';
import { useRouter } from 'next/navigation';

export default function DeveloperPage() {
    const router = useRouter();

    React.useEffect(() => {
        // This page is no longer needed with the file-based data store.
        // Redirect users to the main settings page to avoid confusion.
        router.replace('/settings');
    }, [router]);
    
    return null;
}
