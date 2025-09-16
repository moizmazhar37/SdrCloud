
'use client';
import { AppShell } from "@/components/layout/app-shell";
import * as React from 'react';
import { useRouter, usePathname } from 'next/navigation';
import { Skeleton } from '@/components/ui/skeleton';
import { useBreadcrumbs, BreadcrumbProvider } from '@/hooks/use-breadcrumbs';
import { getAuthUser, onAuthStateChanged, AuthUser } from '@/lib/auth';
import { RoleProvider } from '@/hooks/use-role';

function ShellContent({ children }: { children: React.ReactNode }) {
  const router = useRouter();
  const pathname = usePathname();
  const { setBreadcrumbs } = useBreadcrumbs();
  const [user, setUser] = React.useState<AuthUser | null>(null);
  const [isLoading, setIsLoading] = React.useState(true);

  React.useEffect(() => {
    const unsubscribe = onAuthStateChanged((authUser) => {
      setUser(authUser);
      setIsLoading(false);

      if (!authUser) {
        router.push('/login');
      }
    });

    return () => unsubscribe();
  }, [router]);

  // Reset breadcrumbs on every navigation
  React.useEffect(() => {
    setBreadcrumbs([]);
  }, [pathname, setBreadcrumbs]);

  if (isLoading) {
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

  if (!user) {
    // User is not authenticated, redirect should already be happening
    return null;
  }

  return (
    <AppShell user={user}>{children}</AppShell>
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
