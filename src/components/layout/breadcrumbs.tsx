
'use client';

import * as React from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { ChevronRight, LayoutDashboard } from 'lucide-react';
import type { Breadcrumb } from '@/hooks/use-breadcrumbs';
import { cn } from '@/lib/utils';

const capitalize = (s: string) => {
  if (!s) return '';
  return s.charAt(0).toUpperCase() + s.slice(1);
}

const formatBreadcrumb = (crumb: string) => {
    if (crumb === 'website') return 'Website CMS'
    if (crumb === 'automation-templates') return 'Manage Automations'
    if (crumb === 'notification-settings') return 'Manage Notifications'
    return crumb.replace(/-/g, ' ').split(' ').map(capitalize).join(' ');
}

export function Breadcrumbs({ homePath, customLabels = [] }: { homePath: string, customLabels?: Breadcrumb[] }) {
  const pathname = usePathname();
  const customLabelsMap = new Map(customLabels.map(item => [item.href, item.label]));

  const breadcrumbs = React.useMemo(() => {
    const pathSegments = pathname.split('/').filter(Boolean);
    const crumbs: { href: string; label: string }[] = [];

    // Don't show any breadcrumbs on the home page itself
    if (pathname === homePath || pathSegments.length < 2) {
        return [];
    }
    
    // Logic for settings pages
    if (pathname.startsWith('/settings')) {
        crumbs.push({ href: '/settings', label: 'Settings' });
        if (pathSegments.length > 1) {
            let currentPath = '/settings';
            pathSegments.slice(1).forEach(segment => {
                currentPath += `/${segment}`;
                 const label = customLabelsMap.get(currentPath) || formatBreadcrumb(segment);
                 if (!crumbs.some(c => c.href === currentPath)) {
                    crumbs.push({ href: currentPath, label });
                 }
            });
        }
    } else if (pathSegments.length > 0 && `/${pathSegments[0]}` !== homePath) {
         pathSegments.forEach((segment, index) => {
            const subSegments = pathSegments.slice(0, index + 1);
            const currentPath = `/${subSegments.join('/')}`;

            const label = customLabelsMap.get(currentPath) || formatBreadcrumb(segment);
            if (!crumbs.some(c => c.href === currentPath)) {
              crumbs.push({ href: currentPath, label });
            }
        });
    }

    return crumbs;
  }, [pathname, customLabelsMap, homePath]);
  
  const isOnHomePage = pathname === homePath;

  return (
    <nav aria-label="Breadcrumb" className="hidden items-center text-sm md:flex overflow-hidden">
      <ol className="flex items-center space-x-1.5 text-muted-foreground whitespace-nowrap">
        <li>
            {isOnHomePage ? (
                 <span className="flex items-center gap-1.5 p-1 rounded-md text-foreground" aria-current="page">
                    <LayoutDashboard className="h-4 w-4" />
                    <span>Dashboard</span>
                </span>
            ) : (
                <Link href={homePath} className="flex items-center gap-1.5 p-1 rounded-md hover:bg-muted transition-colors">
                    <LayoutDashboard className="h-4 w-4" />
                    <span>Dashboard</span>
                </Link>
            )}
        </li>
        {breadcrumbs.map((crumb, index) => {
          const isLast = index === breadcrumbs.length - 1;
          return (
            <React.Fragment key={crumb.href}>
              <li>
                <ChevronRight className="h-4 w-4" />
              </li>
              <li className={cn(isLast && "truncate")}>
                {isLast ? (
                  <span className="font-semibold text-foreground" aria-current="page">{crumb.label}</span>
                ) : (
                  <Link href={crumb.href} className="hover:text-primary transition-colors">
                    {crumb.label}
                  </Link>
                )}
              </li>
            </React.Fragment>
          );
        })}
      </ol>
    </nav>
  );
}
