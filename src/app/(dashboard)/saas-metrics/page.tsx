
'use client';

import * as React from 'react';
import { SaasMetricsDashboard } from '@/components/admin/saas-metrics-dashboard';
import { AdminDashboardSkeleton } from '@/components/admin/admin-dashboard-skeleton';
import { calculateSaaSMetrics } from '@/lib/saas-metrics';
import { checkPermission } from '@/lib/rbac';
import { useRole } from '@/hooks/use-role';
import { useRouter } from 'next/navigation';
import { Card, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';

export default function SaasMetricsPage() {
  const [metrics, setMetrics] = React.useState<any | null>(null);
  const [loading, setLoading] = React.useState(true);
  const { role, isLoading: isRoleLoading } = useRole();
  const router = useRouter();

  const hasPermission = checkPermission('/saas-metrics', role);

  React.useEffect(() => {
    if (isRoleLoading) return;
    
    if (!hasPermission) {
      router.replace('/dashboard');
      return;
    }

    async function fetchMetrics() {
      try {
        setLoading(true);
        const fetchedMetrics = await calculateSaaSMetrics();
        setMetrics(fetchedMetrics);
      } catch (error) {
        console.error("Failed to fetch SaaS metrics:", error);
      } finally {
        setLoading(false);
      }
    }
    
    fetchMetrics();

  }, [role, hasPermission, router, isRoleLoading]);


  if (isRoleLoading || loading || !metrics) {
    return <AdminDashboardSkeleton />;
  }

  if (!hasPermission) {
      return (
        <Card>
            <CardHeader>
                <CardTitle>Access Denied</CardTitle>
                <CardDescription>You do not have permission to view this page. Redirecting...</CardDescription>
            </CardHeader>
        </Card>
      )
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
