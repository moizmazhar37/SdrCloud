
'use client';

import * as React from 'react';
import { SaasMetricsDashboard } from '@/components/admin/saas-metrics-dashboard';
import { AdminDashboardSkeleton } from '@/components/admin/admin-dashboard-skeleton';
import { checkPermission } from '@/lib/rbac';
import { useRole } from '@/hooks/use-role';
import { useRouter } from 'next/navigation';
import { Card, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import useGetAdminDashboard from '@/hooks/useGetAdminDashboard';

export default function SaasMetricsPage() {
  const { role, isLoading: isRoleLoading } = useRole();
  const router = useRouter();

  // Use the new hook for fetching dashboard data
  const { data: metrics, loading, error } = useGetAdminDashboard();

  const hasPermission = checkPermission('/saas-metrics', role);

  React.useEffect(() => {
    if (isRoleLoading) return;

    if (!hasPermission) {
      router.replace('/dashboard');
      return;
    }
  }, [role, hasPermission, router, isRoleLoading]);


  if (isRoleLoading || loading) {
    return <AdminDashboardSkeleton />;
  }

  if (error) {
    return (
      <Card>
        <CardHeader>
          <CardTitle>Error Loading Dashboard</CardTitle>
          <CardDescription>Failed to load dashboard data. Please try again later.</CardDescription>
        </CardHeader>
      </Card>
    );
  }

  if (!hasPermission) {
    return (
      <Card>
        <CardHeader>
          <CardTitle>Access Denied</CardTitle>
          <CardDescription>You do not have permission to view this page. Redirecting...</CardDescription>
        </CardHeader>
      </Card>
    );
  }

  if (!metrics) {
    return <AdminDashboardSkeleton />;
  }
  
  return (
    <div className="flex flex-col flex-1 space-y-6 h-full">
       <div className="flex items-center justify-between">
            <div>
                <h1 className="text-3xl font-bold tracking-tight">SaaS Metrics</h1>
                <p className="text-muted-foreground mt-1">
                  An overview of your key business and growth metrics.
                </p>
            </div>
        </div>
      
        <div className="space-y-6 flex-1">
            <SaasMetricsDashboard initialMetrics={metrics} />
        </div>
    </div>
  );
}
