
'use client';

import React from 'react';
import { CustomerWizard } from '@/components/admin/customer-wizard';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { useRole } from '@/hooks/use-role';
import { useRouter } from 'next/navigation';
import { checkPermission } from '@/lib/rbac';
import { motion } from 'framer-motion';

export default function NewAccountPage() {
    const { role } = useRole();
    const router = useRouter();
    const hasPermission = checkPermission('/accounts/new', role);

    React.useEffect(() => {
        if (!hasPermission) {
            router.replace('/dashboard');
        }
    }, [hasPermission, router]);

    if (!hasPermission) {
        return (
            <div className="space-y-6">
                <div className="mb-6">
                <h1 className="text-3xl font-bold tracking-tight">Access Denied</h1>
                <p className="text-muted-foreground mt-1">
                    You do not have permission to view this page.
                </p>
                </div>
                <Card>
                <CardHeader>
                    <CardTitle>Permission Required</CardTitle>
                </CardHeader>
                <CardContent>
                    <p>This area is restricted to users with the 'Owner' or 'Admin' role.</p>
                </CardContent>
                </Card>
            </div>
        );
    }

  return (
     <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5 }}
    >
        <CustomerWizard />
    </motion.div>
  );
}
