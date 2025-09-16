
'use client';

import * as React from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { useBreadcrumbs } from '@/hooks/use-breadcrumbs';
import { useRole } from '@/hooks/use-role';
import { checkPermission } from '@/lib/rbac';
import { useRouter } from 'next/navigation';
import { timeAgo } from '@/lib/saas-metrics';
import { cn } from '@/lib/utils';
import { Check, CheckCheck, Megaphone, Users, CheckCircle as CheckCircleIcon, AlertTriangle, Info, Bot, LucideIcon } from 'lucide-react';
import Link from 'next/link';
import { getSystemNotifications, updateSystemNotification } from '@/lib/data';
import type { SystemNotification } from '@/lib/types';
import { NotificationsPageSkeleton } from './notifications-page-skeleton';

const iconMap: { [key: string]: LucideIcon } = {
    Megaphone, Users, CheckCircleIcon, AlertTriangle, Info, Bot
};

export function NotificationsPageContent() {
  const [notifications, setNotifications] = React.useState<SystemNotification[]>([]);
  const [isLoading, setIsLoading] = React.useState(true);
  const { setBreadcrumbs } = useBreadcrumbs();
  const { role, userProfile } = useRole();
  const router = useRouter();

  const hasPermission = checkPermission('/notifications', role);

  const fetchNotifications = React.useCallback(async () => {
    if (userProfile) {
        setIsLoading(true);
        const fetchedNotifications = await getSystemNotifications(userProfile.id);
        setNotifications(fetchedNotifications);
        setIsLoading(false);
    }
  }, [userProfile]);

  React.useEffect(() => {
    setBreadcrumbs([{ label: 'Notifications', href: '/notifications' }]);
    if (!hasPermission) {
      router.replace('/dashboard');
    }
  }, [setBreadcrumbs, hasPermission, router]);

  React.useEffect(() => {
      fetchNotifications();
  }, [fetchNotifications]);

  const handleMarkAsRead = async (id: string) => {
    await updateSystemNotification(id, { isRead: true });
    fetchNotifications();
  };

  const handleMarkAllAsRead = async () => {
    const unreadIds = notifications.filter(n => !n.isRead).map(n => n.id);
    await Promise.all(unreadIds.map(id => updateSystemNotification(id, { isRead: true })));
    fetchNotifications();
  };

  const unreadCount = notifications.filter(n => !n.isRead).length;

  if (isLoading) {
    return <NotificationsPageSkeleton />;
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

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Notifications</h1>
          <p className="text-muted-foreground mt-1">
            {unreadCount > 0 ? `You have ${unreadCount} unread notifications.` : 'All caught up!'}
          </p>
        </div>
        <Button onClick={handleMarkAllAsRead} disabled={unreadCount === 0}>
          <CheckCheck className="mr-2 h-4 w-4" />
          Mark All as Read
        </Button>
      </div>
      <Card>
        <CardContent className="p-0">
          <div className="divide-y">
            {notifications.map((notification) => {
              const IconComponent = iconMap[notification.icon] || Info;
              return (
              <div
                key={notification.id}
                className={cn(
                  'flex items-start gap-4 p-4 transition-colors',
                  !notification.isRead
                    ? 'bg-card hover:bg-muted'
                    : 'bg-secondary/40 hover:bg-secondary'
                )}
              >
                <div className="mt-1 flex h-8 w-8 items-center justify-center rounded-full bg-secondary">
                  <IconComponent className="h-5 w-5 text-secondary-foreground" />
                </div>
                <div className="flex-1">
                  <p className="font-semibold">{notification.title}</p>
                  <p className="text-sm text-muted-foreground">{notification.description}</p>
                  <div className="mt-2 flex items-center gap-4 text-xs text-muted-foreground">
                    <span>{timeAgo(notification.timestamp)}</span>
                    {notification.link && (
                      <Link href={notification.link} className="font-semibold text-primary hover:underline">
                        View Details
                      </Link>
                    )}
                  </div>
                </div>
                {!notification.isRead && (
                  <Button
                    variant="ghost"
                    size="sm"
                    className="flex items-center gap-1 text-xs"
                    onClick={() => handleMarkAsRead(notification.id)}
                  >
                    <Check className="h-4 w-4" /> Mark as Read
                  </Button>
                )}
              </div>
            )})}
            {notifications.length === 0 && (
                <div className="p-8 text-center text-muted-foreground">
                    You have no notifications.
                </div>
            )}
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
