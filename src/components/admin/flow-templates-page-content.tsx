

'use client';

import * as React from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { useBreadcrumbs } from '@/hooks/use-breadcrumbs';
import { useRole } from '@/hooks/use-role';
import { checkPermission } from '@/lib/rbac';
import { useRouter } from 'next/navigation';
import { Bot, Cpu, Workflow, HelpCircle, FileText, PlusCircle, Repeat } from 'lucide-react';
import type { LucideIcon } from 'lucide-react';
import type { FlowTemplate } from '@/lib/types';
import Link from 'next/link';

const iconMap: { [key: string]: LucideIcon } = {
  Bot,
  Cpu,
  Workflow,
  HelpCircle,
  FileText,
};

interface FlowTemplatesPageContentProps {
    initialTemplates: FlowTemplate[];
}

export function FlowTemplatesPageContent({ initialTemplates }: FlowTemplatesPageContentProps) {
  const { setBreadcrumbs } = useBreadcrumbs();
  const { role } = useRole();
  const router = useRouter();
  
  const hasPermission = checkPermission('/automation-flows', role);

  React.useEffect(() => {
    setBreadcrumbs([
        { label: 'Automation', href: '/automation-flows' },
    ]);
     if (!hasPermission) {
        router.replace('/dashboard');
    }
  }, [setBreadcrumbs, hasPermission, router]);


  if (!hasPermission) {
    return (
        <Card>
            <CardHeader>
                <CardTitle>Access Denied</CardTitle>
                <CardDescription>You do not have permission to view this page.</CardDescription>
            </CardHeader>
        </Card>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
            <h1 className="text-3xl font-bold tracking-tight">Automation</h1>
            <p className="text-muted-foreground mt-1">
              Select a template to create a new reusable flow for your AI agents.
            </p>
        </div>
         <Button variant="outline" asChild>
            <Link href="/reusable-flows">
                <Repeat className="mr-2 h-4 w-4" /> View My Automation Flows
            </Link>
        </Button>
      </div>
      <Card>
        <CardHeader>
          <CardTitle>Available Templates</CardTitle>
          <CardDescription>
            These are the core AI processes available in the system.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="divide-y border rounded-md">
            {initialTemplates.map((flow) => {
              const Icon = iconMap[flow.icon] || Workflow;
              return (
                 <div key={flow.id} className="flex items-center justify-between p-4">
                    <div className="flex items-center gap-4">
                        <div className="bg-muted p-3 rounded-lg">
                            <Icon className="h-5 w-5 text-muted-foreground" />
                        </div>
                        <div>
                            <p className="font-semibold">{flow.name}</p>
                            <p className="text-sm text-muted-foreground">{flow.description}</p>
                        </div>
                    </div>
                     <Button asChild>
                        <Link href={`/reusable-flows/new?template=${flow.id}`}>
                            <PlusCircle className="mr-2 h-4 w-4" /> Create flow
                        </Link>
                    </Button>
                </div>
              )
            })}
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
