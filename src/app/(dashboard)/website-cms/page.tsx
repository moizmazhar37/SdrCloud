
'use client';

import { useRouter } from "next/navigation";
import React from "react";

// This page is a redirect to the correct settings page.
export default function WebsiteRedirectPage() {
    const router = useRouter();
    React.useEffect(() => {
        router.replace('/settings/website');
    }, [router]);
    return null;
}
