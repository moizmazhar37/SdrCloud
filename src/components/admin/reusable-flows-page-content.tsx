

'use client';

import * as React from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { useBreadcrumbs } from '@/hooks/use-breadcrumbs';
import { useRole } from '@/hooks/use-role';
import { checkPermission } from '@/lib/rbac';
import { useRouter } from 'next/navigation';
import { PlusCircle, Repeat } from 'lucide-react';
import type { ReusableFlow } from '@/lib/types';
import Link from 'next/link';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { format } from 'date-fns';
import { ReusableFlowsSkeleton } from './reusable-flows-skeleton';

interface ReusableFlowsPageContentProps {
  initialFlows: ReusableFlow[];
}

export function ReusableFlowsPageContent({ initialFlows }: ReusableFlowsPageContentProps) {
    const { setBreadcrumbs } = useBreadcrumbs();
    const { role, userProfile } = useRole();
    const router = useRouter();

    const hasPermission = checkPermission('/reusable-flows', role);
    
    React.useEffect(() => {
        setBreadcrumbs([
            { label: 'Automation Flows', href: '/reusable-flows' },
        ]);
        if (!hasPermission) {
            router.replace('/dashboard');
        }
    }, [setBreadcrumbs, hasPermission, router]);

    const flowsForRole = React.useMemo(() => {
        if (!userProfile?.companyId) return [];
        return initialFlows.filter(flow => flow.companyId === userProfile.companyId);
    }, [initialFlows, userProfile]);

    if (!hasPermission) {
        return (
            <Card><CardHeader><CardTitle>Access Denied</CardTitle><CardDescription>You do not have permission to view this page.</CardDescription></CardHeader></Card>
        );
    }
    
    if (!userProfile) {
        return <ReusableFlowsSkeleton />;
    }

    return (
        <div className="space-y-6">
        <div className="flex items-center justify-between">
            <div>
                <h1 className="text-3xl font-bold tracking-tight">My Automation Flows</h1>
                <p className="text-muted-foreground mt-1">
                    Manage your custom, reusable flows to be used by AI agents in your campaigns.
                </p>
            </div>
            <Button asChild>
                <Link href="/automation-flows">
                    <PlusCircle className="mr-2 h-4 w-4" />
                    Create New Flow from Template
                </Link>
            </Button>
        </div>
        <Card>
            <CardHeader>
            <CardTitle>Your Flows</CardTitle>
            <CardDescription>
                A list of all flows created for your company.
            </CardDescription>
            </CardHeader>
            <CardContent>
                <Table>
                    <TableHeader>
                        <TableRow>
                            <TableHead>Flow Name</TableHead>
                            <TableHead>Based on Template</TableHead>
                            <TableHead>Agents Using</TableHead>
                            <TableHead>Created</TableHead>
                            <TableHead><span className="sr-only">Actions</span></TableHead>
                        </TableRow>
                    </TableHeader>
                    <TableBody>
                    {flowsForRole.length > 0 ? (
                        flowsForRole.map((flow) => (
                            <TableRow key={flow.id}>
                                <TableCell className="font-medium">{flow.name}</TableCell>
                                <TableCell>{flow.templateName}</TableCell>
                                <TableCell>{flow.agentCount}</TableCell>
                                <TableCell>{format(new Date(flow.createdAt), 'MMM dd, yyyy')}</TableCell>
                                <TableCell>
                                    <Button variant="outline" size="sm" disabled>Configure</Button>
                                </TableCell>
                            </TableRow>
                        ))
                    ) : (
                        <TableRow>
                            <TableCell colSpan={5} className="h-24 text-center">
                                You haven't created any reusable flows yet.
                                <Button variant="link" asChild className="p-1 h-auto">
                                    <Link href="/automation-flows">Create one from a template</Link>
                                </Button>
                                .
                            </TableCell>
                        </TableRow>
                    )}
                    </TableBody>
                </Table>
            </CardContent>
        </Card>
        </div>
    );
}
