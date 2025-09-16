'use client';

import * as React from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { useRole } from '@/hooks/use-role';
import { useBreadcrumbs } from '@/hooks/use-breadcrumbs';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Badge } from '@/components/ui/badge';
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from '@/components/ui/dropdown-menu';
import { MoreHorizontal, FileText, Send, Edit, Triangle } from 'lucide-react';
import { format } from 'date-fns';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import type { CustomerContract, ContractStatus, SignatureStatus } from '@/lib/types';


type SortKey = keyof CustomerContract | '';

const getContractStatusBadgeVariant = (status: ContractStatus) => {
    switch (status) {
        case 'Created': return 'default';
        case 'Pending': return 'secondary';
        default: return 'outline';
    }
}

const getSignatureStatusBadgeVariant = (status: SignatureStatus) => {
    switch (status) {
        case 'Signed': return 'default';
        case 'Sent': return 'secondary';
        case 'N/A': return 'outline';
        default: return 'outline';
    }
}

const SortableHeader = ({ label, sortKey: key, currentSort, onSort }: { label: string, sortKey: SortKey, currentSort: {key: SortKey, dir: 'asc' | 'desc'}, onSort: (key: SortKey) => void }) => (
    <TableHead onClick={() => onSort(key)} className="cursor-pointer hover:bg-muted">
        <div className="flex items-center gap-2">
            {label}
            {currentSort.key === key && <Triangle className={`h-3 w-3 transition-transform ${currentSort.dir === 'desc' ? 'rotate-180' : ''}`} />}
        </div>
    </TableHead>
);

export function ContractsPageContent({ initialContracts }: { initialContracts: CustomerContract[] }) {
    const { role, checkPermission } = useRole();
    const router = useRouter();
    const { setBreadcrumbs } = useBreadcrumbs();
    const [sortConfig, setSortConfig] = React.useState<{ key: SortKey; dir: 'asc' | 'desc' }>({ key: 'name', dir: 'asc' });
    
    React.useEffect(() => {
        setBreadcrumbs([
            { label: 'Contracts & Signatures', href: '/contracts' },
        ]);
        if (!checkPermission('/contracts', role)) {
            router.replace('/dashboard');
        }
    }, [setBreadcrumbs, role, checkPermission, router]);

    const handleSort = (key: SortKey) => {
        setSortConfig(prev => ({
            key,
            dir: prev.key === key && prev.dir === 'asc' ? 'desc' : 'asc',
        }));
    };
    
    const sortedContractData = React.useMemo(() => {
        const sortedData = [...initialContracts];
        if (sortConfig.key) {
            sortedData.sort((a, b) => {
                const aValue = a[sortConfig.key as keyof CustomerContract];
                const bValue = b[sortConfig.key as keyof CustomerContract];

                if (aValue === null) return 1;
                if (bValue === null) return -1;
                if (aValue < bValue) return sortConfig.dir === 'asc' ? -1 : 1;
                if (aValue > bValue) return sortConfig.dir === 'asc' ? 1 : -1;
                return 0;
            });
        }
        return sortedData;
    }, [sortConfig, initialContracts]);
    
    if (!checkPermission('/contracts', role)) {
        return (
             <Card>
                <CardHeader>
                    <CardTitle>Access Denied</CardTitle>
                </CardHeader>
                <CardContent>
                    <p>You do not have permission to view this page. Redirecting...</p>
                </CardContent>
            </Card>
        )
    }

    return (
        <div className="space-y-6">
            <div className="flex items-center justify-between">
                <div>
                    <h1 className="text-3xl font-bold tracking-tight">Contracts & Signatures</h1>
                    <p className="text-muted-foreground mt-1">Create, send, and track customer contracts and signatures.</p>
                </div>
            </div>
            
            <Card>
                <CardHeader>
                    <CardTitle>Contract Queue</CardTitle>
                    <CardDescription>A list of all customers and their contract status.</CardDescription>
                </CardHeader>
                <CardContent>
                    <Table>
                        <TableHeader>
                            <TableRow>
                                <SortableHeader label="Customer" sortKey="name" currentSort={sortConfig} onSort={handleSort} />
                                <SortableHeader label="Contract Status" sortKey="contractStatus" currentSort={sortConfig} onSort={handleSort} />
                                <SortableHeader label="Signature Status" sortKey="signatureStatus" currentSort={sortConfig} onSort={handleSort} />
                                <SortableHeader label="Views" sortKey="views" currentSort={sortConfig} onSort={handleSort} />
                                <SortableHeader label="Last Viewed" sortKey="lastViewed" currentSort={sortConfig} onSort={handleSort} />
                                <SortableHeader label="Renewal Date" sortKey="renewalDate" currentSort={sortConfig} onSort={handleSort} />
                                <TableHead><span className="sr-only">Actions</span></TableHead>
                            </TableRow>
                        </TableHeader>
                        <TableBody>
                            {sortedContractData.map(customer => (
                                <TableRow key={customer.id}>
                                    <TableCell className="font-medium">{customer.name}</TableCell>
                                    <TableCell><Badge variant={getContractStatusBadgeVariant(customer.contractStatus)}>{customer.contractStatus}</Badge></TableCell>
                                    <TableCell><Badge variant={getSignatureStatusBadgeVariant(customer.signatureStatus)}>{customer.signatureStatus}</Badge></TableCell>
                                     <TableCell>{customer.views > 0 ? customer.views : <span className="text-muted-foreground">N/A</span>}</TableCell>
                                     <TableCell>{customer.lastViewed ? format(new Date(customer.lastViewed), 'MMM dd, yyyy') : <span className="text-muted-foreground">N/A</span>}</TableCell>
                                    <TableCell>
                                        {customer.signatureStatus === 'Signed'
                                            ? format(new Date(customer.renewalDate), 'MMM dd, yyyy')
                                            : <span className="text-muted-foreground">N/A</span>}
                                    </TableCell>
                                    <TableCell className="text-right">
                                       <DropdownMenu>
                                            <DropdownMenuTrigger asChild><Button variant="ghost" size="icon"><MoreHorizontal className="h-4 w-4" /></Button></DropdownMenuTrigger>
                                            <DropdownMenuContent>
                                                <DropdownMenuItem asChild>
                                                    <Link href={`/contracts/${customer.id}`}>
                                                        <Edit className="mr-2 h-4 w-4" /> 
                                                        {customer.contractStatus === 'Pending' ? 'Create Contract' : 'Edit Contract'}
                                                    </Link>
                                                </DropdownMenuItem>
                                                <DropdownMenuItem disabled={customer.contractStatus === 'Pending'}>
                                                    <Send className="mr-2 h-4 w-4" /> Send for Signature
                                                </DropdownMenuItem>
                                                <DropdownMenuItem disabled={customer.contractStatus === 'Pending'}>
                                                    <FileText className="mr-2 h-4 w-4" /> Download PDF
                                                </DropdownMenuItem>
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
