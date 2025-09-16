
'use client';

import * as React from 'react';
import { SaasMetricsDashboard } from '@/components/admin/saas-metrics-dashboard';
import { AdminDashboardSkeleton } from '@/components/admin/admin-dashboard-skeleton';
import { calculateSaaSMetrics } from '@/lib/saas-metrics';
import { useRole } from '@/hooks/use-role';
import { useRouter } from 'next/navigation';
import { UserDashboard } from '@/components/dashboard/user-dashboard';

export default function DashboardPage() {
  const [metrics, setMetrics] = React.useState<any | null>(null);
  const [loading, setLoading] = React.useState(true);
  const { role, isLoading: isRoleLoading } = useRole();
  const router = useRouter();

  const isAdminRole = role === 'Owner' || role === 'Admin' || role === 'Team Owner' || role === 'Team Admin';
  const isCustomerRole = role === 'Customer Admin' || role === 'Customer User';

  React.useEffect(() => {
    if (isRoleLoading) return;

    if (isAdminRole) {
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
    } else {
        setLoading(false);
    }

  }, [role, isRoleLoading, isAdminRole]);


  if (isRoleLoading || (isAdminRole && (loading || !metrics))) {
    return <AdminDashboardSkeleton />;
  }
  
  if (isCustomerRole) {
      return <UserDashboard />;
  }
  
  return (
    <div className="flex flex-col flex-1 space-y-6 h-full">
       <div className="flex items-center justify-between">
            <div>
                <h1 className="text-3xl font-bold tracking-tight">Dashboard</h1>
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
