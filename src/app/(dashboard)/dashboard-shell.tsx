
'use client';
import { AppShell } from "@/components/layout/app-shell";
import * as React from 'react';
import { useRouter, usePathname } from 'next/navigation';
import { Skeleton } from '@/components/ui/skeleton';
import { useBreadcrumbs, BreadcrumbProvider } from '@/hooks/use-breadcrumbs';
import { useRole, RoleProvider } from "@/hooks/use-role";

function ShellContent({ children }: { children: React.ReactNode }) {
  const router = useRouter();
  const pathname = usePathname();
  const { setBreadcrumbs } = useBreadcrumbs();
  const { userProfile, isLoading, firebaseUser } = useRole();

  React.useEffect(() => {
    if (!isLoading && !firebaseUser) {
        router.push('/login');
    }
  }, [isLoading, firebaseUser, router]);

  // Reset breadcrumbs on every navigation
  React.useEffect(() => {
    setBreadcrumbs([]);
  }, [pathname, setBreadcrumbs]);

  if (isLoading || !userProfile) {
    return (
        <div className="flex h-screen w-screen items-center justify-center">
            <div className="flex flex-col items-center space-y-4">
                <Skeleton className="h-12 w-12 rounded-full" />
                <div className="space-y-2">
                    <Skeleton className="h-4 w-[250px]" />
                    <Skeleton className="h-4 w-[200px]" />
                </div>
            </div>
        </div>
    )
  }

  return (
    <AppShell user={userProfile}>{children}</AppShell>
  );
}

export function DashboardShell({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <RoleProvider>
      <BreadcrumbProvider>
        <ShellContent>{children}</ShellContent>
      </BreadcrumbProvider>
    </RoleProvider>
  );
}
