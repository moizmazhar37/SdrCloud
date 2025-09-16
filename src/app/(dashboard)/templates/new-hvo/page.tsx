
'use client';

import * as React from 'react';
import { HvoTemplateWizard } from '@/components/templates/hvo-template-wizard';
import { useBreadcrumbs } from '@/hooks/use-breadcrumbs';
import { useRole } from '@/hooks/use-role';
import { useRouter } from 'next/navigation';
import { checkPermission } from '@/lib/rbac';
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from '@/components/ui/card';

export default function NewHvoTemplatePage() {
  const { setBreadcrumbs } = useBreadcrumbs();
  const { role } = useRole();
  const router = useRouter();
  const hasPermission = checkPermission('/templates', role);

  React.useEffect(() => {
    setBreadcrumbs([
      { label: 'Templates', href: '/templates' },
      { label: 'New HVO Template', href: '/templates/new-hvo' },
    ]);
  }, [setBreadcrumbs]);

  if (!hasPermission) {
    return (
      <Card>
        <CardHeader>
          <CardTitle>Access Denied</CardTitle>
          <CardDescription>You do not have permission to create templates.</CardDescription>
        </CardHeader>
        <CardContent>
          <p>Redirecting to your dashboard...</p>
        </CardContent>
      </Card>
    );
  }

  return <HvoTemplateWizard />;
}
