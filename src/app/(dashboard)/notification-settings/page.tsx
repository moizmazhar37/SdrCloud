
'use client';

import * as React from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { useBreadcrumbs } from '@/hooks/use-breadcrumbs';
import { useRole } from '@/hooks/use-role';
import { checkPermission } from '@/lib/rbac';
import { useRouter } from 'next/navigation';
import { PlusCircle, Edit, Mail, Bell, AlertTriangle, CheckCircle as CheckCircleIcon, BarChart, Users, LucideIcon } from 'lucide-react';
import type { SystemNotification } from '@/lib/types';
import { getSystemNotificationTemplates, updateSystemNotification, createSystemNotification } from '@/lib/data';
import { NotificationEditor } from '@/components/admin/notification-editor';
import { Skeleton } from '@/components/ui/skeleton';
import { Badge } from '@/components/ui/badge';

const iconMap: { [key: string]: LucideIcon } = {
  Mail,
  Bell,
  AlertTriangle,
  CheckCircleIcon,
  BarChart,
  Users
};

function NotificationsSettingsSkeleton() {
    return (
        <div className="space-y-6 animate-pulse">
            <div className="flex items-center justify-between mb-6">
                <div>
                    <Skeleton className="h-8 w-64" />
                    <Skeleton className="h-4 w-96 mt-2" />
                </div>
                <Skeleton className="h-10 w-40" />
            </div>
            <Card>
                <CardHeader>
                    <Skeleton className="h-6 w-56" />
                    <Skeleton className="h-4 w-80" />
                </CardHeader>
                <CardContent className="p-0">
                <div className="divide-y">
                    {[...Array(3)].map((_, i) => (
                    <div key={i} className="flex items-center justify-between p-4">
                        <div className="flex items-center gap-3">
                            <Skeleton className="h-5 w-5" />
                            <div className="space-y-1">
                                <Skeleton className="h-5 w-40" />
                                <Skeleton className="h-4 w-48" />
                            </div>
                        </div>
                        <div className="flex items-center gap-4">
                            <Skeleton className="h-6 w-20 rounded-full" />
                            <Skeleton className="h-6 w-20 rounded-full" />
                            <Skeleton className="h-9 w-24" />
                        </div>
                    </div>
                    ))}
                </div>
                </CardContent>
            </Card>
        </div>
    )
}

function NotificationsSettingsPageContent() {
  const [templates, setTemplates] = React.useState<SystemNotification[]>([]);
  const [selectedTemplate, setSelectedTemplate] = React.useState<SystemNotification | null>(null);
  const [isEditorOpen, setIsEditorOpen] = React.useState(false);
  const [isLoading, setIsLoading] = React.useState(true);
  const { setBreadcrumbs } = useBreadcrumbs();
  const { role, isReadOnly } = useRole();
  const canWrite = (role === 'Owner' || role === 'Admin') && !isReadOnly;

  const fetchTemplates = React.useCallback(async () => {
    setIsLoading(true);
    const fetchedTemplates = await getSystemNotificationTemplates();
    setTemplates(fetchedTemplates);
    setIsLoading(false);
  }, []);

  React.useEffect(() => {
    setBreadcrumbs([
        { label: 'Notification Settings', href: '/notification-settings' },
    ]);
    fetchTemplates();
  }, [setBreadcrumbs, fetchTemplates]);

  const handleEdit = (template: SystemNotification) => {
    setSelectedTemplate(template);
    setIsEditorOpen(true);
  };
  
  const handleCreateNew = () => {
    setSelectedTemplate(null);
    setIsEditorOpen(true);
  };
  
  const handleSave = async (updatedTemplate: SystemNotification) => {
    if (updatedTemplate.id) {
        await updateSystemNotification(updatedTemplate.id, updatedTemplate);
    } else {
        // This is a simplified creation, a real app would need a proper ID system
        await createSystemNotification({ ...updatedTemplate, id: `template-${Date.now()}` });
    }
    await fetchTemplates();
    setIsEditorOpen(false);
    setSelectedTemplate(null);
  };
  
  if (isLoading) {
      return <NotificationsSettingsSkeleton />
  }

  if (isEditorOpen) {
    return (
        <NotificationEditor 
            template={selectedTemplate}
            onSave={handleSave}
            onCancel={() => setIsEditorOpen(false)}
        />
    )
  }
  
  return (
    <>
      <div className="flex items-center justify-between mb-6">
        <div>
            <h1 className="text-3xl font-bold tracking-tight">Notification Templates</h1>
            <p className="text-muted-foreground mt-1">
              Manage the email and in-app alerts sent to users.
            </p>
        </div>
        <Button onClick={handleCreateNew} disabled={!canWrite}>
            <PlusCircle className="mr-2 h-4 w-4" />
            Add New Template
        </Button>
      </div>
      <Card>
        <CardHeader>
          <CardTitle>All Notification Templates</CardTitle>
          <CardDescription>
            These are automated system notifications sent based on specific triggers.
          </CardDescription>
        </CardHeader>
        <CardContent className="p-0">
          <div className="divide-y">
            {templates.map((template) => {
              const Icon = iconMap[template.icon] || Bell;
              return (
                <div key={template.id} className="flex items-center justify-between p-4">
                    <div className="flex items-center gap-3">
                         <Icon className="h-5 w-5 text-muted-foreground" />
                        <div>
                            <p className="font-semibold">{template.title}</p>
                            <p className="text-sm text-muted-foreground">{template.description}</p>
                        </div>
                    </div>
                    <div className="flex items-center gap-4">
                        <Badge variant={template.channel === 'Email' ? 'secondary' : 'outline'}>{template.channel}</Badge>
                         <Badge variant={template.status === 'Active' ? 'default' : 'secondary'}>{template.status}</Badge>
                        <Button variant="outline" size="sm" onClick={() => handleEdit(template)} disabled={!canWrite}>
                           <Edit className="mr-2 h-3 w-3" /> Edit
                        </Button>
                    </div>
                </div>
            )})}
          </div>
        </CardContent>
      </Card>
    </>
  );
}

export default function Page() {
    const { role, isLoading: isRoleLoading } = useRole();
    const router = useRouter();
    const hasPermission = checkPermission('/notification-settings', role);

     React.useEffect(() => {
        if (!isRoleLoading && !hasPermission) {
            router.replace('/dashboard');
        }
    }, [isRoleLoading, hasPermission, router]);

    if (isRoleLoading) {
        return <NotificationsSettingsSkeleton />;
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

    return <NotificationsSettingsPageContent />;
}
