
'use client';

import * as React from 'react';
import { useRouter } from 'next/navigation';

// This page is a redirect to the correct website settings page.
export default function LegalSettingsRedirectPage() {
    const router = useRouter();
    React.useEffect(() => {
        router.replace('/settings/website/legal');
    }, [router]);
    return null;
}
