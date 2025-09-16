
'use client';

import * as React from 'react';
import { useRole } from '@/hooks/use-role';
import { useToast } from '@/hooks/use-toast';
import { useBreadcrumbs } from '@/hooks/use-breadcrumbs';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Badge } from '@/components/ui/badge';
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from '@/components/ui/dropdown-menu';
import { MoreHorizontal, Download, FileText, Triangle } from 'lucide-react';
import { Button } from '@/components/ui/button';
import Link from 'next/link';
import { format } from 'date-fns';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import type { Invoice } from '@/lib/types';
import { getInvoices } from '@/lib/data';
import { BillingPageSkeleton } from './billing-page-skeleton';

export function BillingContent() {
    const { role, userProfile } = useRole();
    const { setBreadcrumbs } = useBreadcrumbs();
    const { toast } = useToast();
    const [billingData, setBillingData] = React.useState<Invoice[]>([]);
    const [isLoading, setIsLoading] = React.useState(true);
    const [sortConfig, setSortConfig] = React.useState<{ key: keyof Invoice; dir: 'asc' | 'desc' }>({ key: 'customerName', dir: 'asc' });

    React.useEffect(() => {
        setBreadcrumbs([
            { label: 'Settings', href: '/settings' },
            { label: 'Billing & Invoices', href: '/settings/billing' },
        ]);

        async function fetchData() {
            setIsLoading(true);
            const allInvoices = await getInvoices();
            if (userProfile?.role === 'Customer Admin') {
                setBillingData(allInvoices.filter(inv => inv.customerName === userProfile.companyName));
            } else {
                setBillingData(allInvoices);
            }
            setIsLoading(false);
        }
        fetchData();

    }, [setBreadcrumbs, userProfile]);

    const handleBillingActionClick = (action: string, customerName: string) => {
        toast({
            title: 'Action Triggered',
            description: `${action} for ${customerName}.`,
        });
    }

    const handleSort = (key: keyof Invoice) => {
        setSortConfig(prev => ({
            key,
            dir: prev.key === key && prev.dir === 'asc' ? 'desc' : 'asc',
        }));
    };

    const sortedBillingData = React.useMemo(() => {
        const sortedData = [...billingData];
        if (sortConfig.key) {
            sortedData.sort((a, b) => {
                const key = sortConfig.key as keyof Invoice;
                let aValue = a[key] as any;
                let bValue = b[key] as any;
                
                if (aValue < bValue) return sortConfig.dir === 'asc' ? -1 : 1;
                if (aValue > bValue) return sortConfig.dir === 'asc' ? 1 : -1;
                return 0;
            });
        }
        return sortedData;
    }, [sortConfig, billingData]);
    
    const getBillingStatusBadgeVariant = (status: string) => {
        switch (status) {
            case 'Paid': return 'default';
            case 'Overdue': return 'destructive';
            case 'Pending': return 'secondary';
            default: return 'outline';
        }
    }
    
    const SortableHeader = ({
      label,
      sortKey,
      currentSort,
      onSort,
    }: {
      label: string;
      sortKey: keyof Invoice;
      currentSort: { key: keyof Invoice; dir: 'asc' | 'desc' };
      onSort: (key: keyof Invoice) => void;
    }) => (
      <TableHead onClick={() => onSort(sortKey)} className="cursor-pointer hover:bg-muted">
        <div className="flex items-center gap-2">
          {label}
          {currentSort.key === sortKey && (
            <Triangle className={`h-3 w-3 transition-transform ${currentSort.dir === 'desc' ? 'rotate-180' : ''}`} />
          )}
        </div>
      </TableHead>
    );

    if (isLoading) {
        return <BillingPageSkeleton />;
    }
    
    if (role !== 'Team Owner' && role !== 'Team Admin' && role !== 'Owner' && role !== 'Admin' && role !== 'Customer Admin') {
        return (
             <Card>
                <CardHeader>
                    <CardTitle>Access Denied</CardTitle>
                    <CardDescription>You do not have permission to view this page.</CardDescription>
                </CardHeader>
                <CardContent>
                    <p>You do not have the required permissions to view this content.</p>
                </CardContent>
            </Card>
        )
    }

    return (
         <div className="space-y-6">
            <div className="mb-6">
                <h1 className="text-3xl font-bold tracking-tight">Billing & Invoices</h1>
                <p className="text-muted-foreground mt-1">Manage subscriptions, payments, and invoices.</p>
            </div>

            <Card>
                <CardHeader>
                    <CardTitle>Customer Billing Queue</CardTitle>
                    <CardDescription>A list of all customers and their current billing status.</CardDescription>
                </CardHeader>
                <CardContent>
                    <div className="flex items-center justify-end mb-4">
                        <Button variant="outline" disabled><Download className="mr-2 h-4 w-4" /> Export All</Button>
                    </div>
                    <Table>
                        <TableHeader><TableRow>
                            <SortableHeader label="Customer" sortKey="customerName" currentSort={sortConfig} onSort={handleSort} />
                            <SortableHeader label="Last Payment Date" sortKey="invoiceDate" currentSort={sortConfig} onSort={handleSort} />
                            <SortableHeader label="Amount" sortKey="total" currentSort={sortConfig} onSort={handleSort} />
                            <SortableHeader label="Status" sortKey="status" currentSort={sortConfig} onSort={handleSort} />
                            <SortableHeader label="Due Date" sortKey="dueDate" currentSort={sortConfig} onSort={handleSort} />
                            <TableHead><span className="sr-only">Actions</span></TableHead></TableRow></TableHeader>
                        <TableBody>
                            {sortedBillingData.map(invoice => (
                                <TableRow key={invoice.id}>
                                    <TableCell className="font-medium">{invoice.customerName}</TableCell>
                                    <TableCell>{format(new Date(invoice.invoiceDate), 'MMM dd, yyyy')}</TableCell>
                                    <TableCell>${invoice.total.toLocaleString()}</TableCell>
                                    <TableCell><Badge variant={getBillingStatusBadgeVariant(invoice.status)}>{invoice.status}</Badge></TableCell>
                                    <TableCell>{format(new Date(invoice.dueDate), 'MMM dd, yyyy')}</TableCell>
                                    <TableCell>
                                        <DropdownMenu>
                                            <DropdownMenuTrigger asChild><Button variant="ghost" size="icon"><MoreHorizontal className="h-4 w-4" /></Button></DropdownMenuTrigger>
                                            <DropdownMenuContent>
                                                <DropdownMenuItem asChild><Link href={`/invoice/${invoice.id}`}><FileText className="mr-2 h-4 w-4" /> View Invoice</Link></DropdownMenuItem>
                                                <DropdownMenuItem onClick={() => handleBillingActionClick('View Customer', invoice.customerName)}>View Customer</DropdownMenuItem>
                                                <DropdownMenuItem onClick={() => handleBillingActionClick('Retry Payment', invoice.customerName)} disabled={invoice.status !== 'Overdue'}>Retry Payment</DropdownMenuItem>
                                                <DropdownMenuItem onClick={() => handleBillingActionClick('Send Invoice', invoice.customerName)}>Send Invoice</DropdownMenuItem>
                                            </DropdownMenuContent>
                                        </DropdownMenu>
                                    </TableCell>
                                </TableRow>
                            ))}
                        </TableBody>
                    </Table>
                </CardContent>
            </Card>
        </div>
    )
}

    
