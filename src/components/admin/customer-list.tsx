
'use client';

import * as React from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle, CardFooter } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Button } from '@/components/ui/button';
import { Search, ExternalLink, PlusCircle, MoreHorizontal, Triangle, ArrowUp, UserCog, Edit, CreditCard, Ban, Loader2 } from 'lucide-react';
import { useRole } from '@/hooks/use-role';
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger, DropdownMenuSeparator } from '../ui/dropdown-menu';
import { Badge } from '../ui/badge';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '../ui/select';
import type { Customer, CustomerStatus, CustomerPlan, UserProfile } from '@/lib/types';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { CustomerListSkeleton } from './customer-list-skeleton';
import { useToast } from '@/hooks/use-toast';
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle, AlertDialogTrigger } from '@/components/ui/alert-dialog';
import { useBreadcrumbs } from '@/hooks/use-breadcrumbs';
import { getCustomers } from '@/lib/data';
import { getUsers } from '@/lib/data';


const getStatusBadgeVariant = (status: CustomerStatus) => {
    switch(status) {
        case 'Active': return 'default';
        case 'Trial': return 'secondary';
        case 'Suspended': return 'destructive';
        case 'Inactive': return 'outline';
        default: return 'outline';
    }
}

type SortKey = keyof Customer | '';

export function CustomerList({ statusFilter: initialStatusFilter = 'all' }: { statusFilter?: CustomerStatus | 'all' }) {
  const { role, isLoading: isRoleLoading, checkPermission, userProfile, setRole: impersonateRole } = useRole();
  const router = useRouter();
  
  const [customers, setCustomers] = React.useState<Customer[]>([]);
  const [users, setUsers] = React.useState<UserProfile[]>([]);
  const [isDataLoading, setIsDataLoading] = React.useState(true);
  const [isImpersonating, setIsImpersonating] = React.useState(false);

  const [searchTerm, setSearchTerm] = React.useState('');
  const [statusFilter, setStatusFilter] = React.useState<CustomerStatus | 'all'>(initialStatusFilter);
  const [sortKey, setSortKey] = React.useState<SortKey>('name');
  const [sortDirection, setSortDirection] = React.useState<'asc' | 'desc'>('asc');
  const [rowsPerPage, setRowsPerPage] = React.useState(10);
  const [currentPage, setCurrentPage] = React.useState(1);
  const { toast } = useToast();
  const { setBreadcrumbs } = useBreadcrumbs();

  const canCreateCustomer = checkPermission('/accounts/new');
  
  React.useEffect(() => {
    setBreadcrumbs([{ label: 'Accounts', href: '/accounts' }]);
    setStatusFilter(initialStatusFilter);
    
    async function fetchData() {
      setIsDataLoading(true);
      const [customerData, userData] = await Promise.all([
        getCustomers(),
        getUsers()
      ]);
      setCustomers(customerData);
      setUsers(userData);
      setIsDataLoading(false);
    }

    if (userProfile) { // Only fetch data if user profile is loaded
        fetchData();
    }

  }, [initialStatusFilter, setBreadcrumbs, userProfile]);

  const hasPermission = checkPermission('/accounts', role);
  
  React.useEffect(() => {
    if (!isRoleLoading && !hasPermission) {
        router.replace('/dashboard');
    }
  }, [isRoleLoading, hasPermission, router]);


  const handleSort = (key: SortKey) => {
    if (sortKey === key) {
        setSortDirection(sortDirection === 'asc' ? 'desc' : 'asc');
    } else {
        setSortKey(key);
        setSortDirection('asc');
    }
  }

  const handleImpersonate = async (customer: Customer) => {
    const customerAdmin = users.find(u => u.companyId === customer.id && u.role === 'Customer Admin');
    if (customerAdmin) {
        setIsImpersonating(true);
        await impersonateRole(customerAdmin);
        toast({
            title: `Now viewing as ${customerAdmin.name}`,
            description: `You are now impersonating the admin for ${customer.name}.`,
        });
    } else {
        toast({
            variant: 'destructive',
            title: 'Error',
            description: `No Customer Admin found for ${customer.name}.`,
        });
    }
  }

  const sortedAndFilteredCustomers = React.useMemo(() => {
    let filteredCustomers = customers
        .filter(c => c.name.toLowerCase().includes(searchTerm.toLowerCase()));

    if (statusFilter !== 'all') {
        filteredCustomers = filteredCustomers.filter(c => c.status === statusFilter);
    }
    
    if (sortKey) {
        filteredCustomers.sort((a, b) => {
            const aVal = a[sortKey];
            const bVal = b[sortKey];
            if (aVal < bVal) return sortDirection === 'asc' ? -1 : 1;
            if (aVal > bVal) return sortDirection === 'asc' ? 1 : -1;
            return 0;
        });
    }

    return filteredCustomers;
  }, [customers, searchTerm, statusFilter, sortKey, sortDirection]);
  
  const totalPages = Math.ceil(sortedAndFilteredCustomers.length / rowsPerPage);
  const paginatedCustomers = sortedAndFilteredCustomers.slice(
    (currentPage - 1) * rowsPerPage,
    currentPage * rowsPerPage
  );

  const handlePageChange = (page: number) => {
    if (page >= 1 && page <= totalPages) {
        setCurrentPage(page);
    }
  }

  const SortableHeader = ({ label, sortKey: key }: { label: string, sortKey: SortKey }) => (
    <TableHead onClick={() => handleSort(key)} className="cursor-pointer hover:bg-muted">
        <div className="flex items-center gap-2">
            {label}
            {sortKey === key && <Triangle className={`h-3 w-3 transition-transform ${sortDirection === 'desc' ? 'rotate-180' : ''}`} />}
        </div>
    </TableHead>
  );

  const scrollToTop = () => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };
  
  const showBackToTop = rowsPerPage > 10 && sortedAndFilteredCustomers.length > 15;

  const handleSuspend = (customerName: string) => {
      toast({
          title: 'Account Suspended',
          description: `${customerName}'s account has been suspended.`,
      })
  }

    if (isRoleLoading || isDataLoading) {
        return <CustomerListSkeleton />;
    }
    
  return (
    <div className="space-y-6">
        {isImpersonating && (
            <div className="fixed inset-0 bg-background/80 flex flex-col items-center justify-center z-50">
                <Loader2 className="h-12 w-12 animate-spin text-primary" />
                <p className="mt-4 text-muted-foreground">Switching context...</p>
            </div>
        )}
        <div className="flex items-center justify-between">
            <div>
                <h1 className="text-3xl font-bold tracking-tight">Accounts</h1>
                <p className="text-muted-foreground mt-1">
                Manage all customer accounts and view their campaigns.
                </p>
            </div>
            {canCreateCustomer && (
                <Button asChild>
                    <Link href="/accounts/new">
                        <PlusCircle className="mr-2 h-4 w-4" />
                        Create Account
                    </Link>
                </Button>
            )}
        </div>
        <Card>
            <CardContent className="pt-6">
                <div className="mb-4 flex items-center gap-4">
                    <div className="relative flex-grow">
                    <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                    <Input
                        placeholder="Search by company name..."
                        className="pl-10"
                        value={searchTerm}
                        onChange={(e) => setSearchTerm(e.target.value)}
                    />
                    </div>
                    <Select value={statusFilter} onValueChange={(value) => setStatusFilter(value as CustomerStatus | 'all')}>
                        <SelectTrigger className="w-[180px]">
                            <SelectValue placeholder="Filter by status" />
                        </SelectTrigger>
                        <SelectContent>
                            <SelectItem value="all">All Statuses</SelectItem>
                            <SelectItem value="Active">Active</SelectItem>
                            <SelectItem value="Trial">Trial</SelectItem>
                            <SelectItem value="Suspended">Suspended</SelectItem>
                            <SelectItem value="Inactive">Inactive</SelectItem>
                        </SelectContent>
                    </Select>
                </div>
                <div className="flex items-center justify-between text-sm text-muted-foreground p-2 mb-2">
                    <div>
                        Showing {paginatedCustomers.length} of {sortedAndFilteredCustomers.length} customers.
                    </div>
                    <div className="flex items-center gap-4">
                        <div className="flex items-center gap-2">
                            <span>Rows per page</span>
                            <Select value={String(rowsPerPage)} onValueChange={(value) => { setRowsPerPage(Number(value)); setCurrentPage(1); }}>
                                <SelectTrigger className="w-20">
                                    <SelectValue />
                                </SelectTrigger>
                                <SelectContent>
                                    <SelectItem value="5">5</SelectItem>
                                    <SelectItem value="10">10</SelectItem>
                                    <SelectItem value="25">25</SelectItem>
                                    <SelectItem value="50">50</SelectItem>
                                </SelectContent>
                            </Select>
                        </div>
                        <div>Page {currentPage} of {totalPages}</div>
                        <div className="flex items-center gap-1">
                            <Button variant="outline" size="icon" onClick={() => handlePageChange(1)} disabled={currentPage === 1}>
                                &laquo;
                            </Button>
                            <Button variant="outline" size="icon" onClick={() => handlePageChange(currentPage - 1)} disabled={currentPage === 1}>
                                &lsaquo;
                            </Button>
                            <Button variant="outline" size="icon" onClick={() => handlePageChange(currentPage + 1)} disabled={currentPage === totalPages}>
                                &rsaquo;
                            </Button>
                            <Button variant="outline" size="icon" onClick={() => handlePageChange(totalPages)} disabled={currentPage === totalPages}>
                            &raquo;
                            </Button>
                        </div>
                    </div>
                </div>
                <Table>
                    <TableHeader>
                    <TableRow>
                        <SortableHeader label="Company Name" sortKey="name" />
                        <SortableHeader label="Status" sortKey="status" />
                        <SortableHeader label="Plan" sortKey="plan" />
                        <SortableHeader label="Campaigns" sortKey="campaignCount" />
                        <SortableHeader label="Agents" sortKey="agentCount" />
                        <SortableHeader label="Credits Used" sortKey="creditsUsed" />
                        <TableHead><span className="sr-only">Actions</span></TableHead>
                    </TableRow>
                    </TableHeader>
                    <TableBody>
                    {paginatedCustomers.map((customer) => (
                        <TableRow key={customer.id}>
                        <TableCell>
                            <span className="font-medium">
                                {customer.name}
                            </span>
                        </TableCell>
                        <TableCell><Badge variant={getStatusBadgeVariant(customer.status)}>{customer.status}</Badge></TableCell>
                        <TableCell>{customer.plan}</TableCell>
                        <TableCell>{customer.campaignCount}</TableCell>
                        <TableCell>{customer.agentCount}</TableCell>
                        <TableCell>{customer.creditsUsed.toLocaleString()}</TableCell>
                        <TableCell className="text-right">
                            <AlertDialog>
                                <DropdownMenu>
                                    <DropdownMenuTrigger asChild>
                                        <Button variant="ghost" size="icon">
                                        <MoreHorizontal className="h-4 w-4" />
                                        <span className="sr-only">Toggle menu</span>
                                        </Button>
                                    </DropdownMenuTrigger>
                                    <DropdownMenuContent align="end">
                                        <DropdownMenuItem asChild>
                                            <Link href={`/contracts/${customer.id}`}><Edit className="mr-2 h-4 w-4" /> Edit Contract</Link>
                                        </DropdownMenuItem>
                                        <DropdownMenuItem onClick={() => handleImpersonate(customer)}>
                                            <UserCog className="mr-2 h-4 w-4" /> Impersonate Admin
                                        </DropdownMenuItem>
                                        <DropdownMenuItem asChild>
                                            <Link href="/settings/billing"><CreditCard className="mr-2 h-4 w-4" /> Manage Billing</Link>
                                        </DropdownMenuItem>
                                        <DropdownMenuSeparator />
                                        <AlertDialogTrigger asChild>
                                            <DropdownMenuItem className="text-destructive" onSelect={e => e.preventDefault()}>
                                                <Ban className="mr-2 h-4 w-4" /> Suspend Account
                                            </DropdownMenuItem>
                                        </AlertDialogTrigger>
                                    </DropdownMenuContent>
                                </DropdownMenu>
                                <AlertDialogContent>
                                    <AlertDialogHeader>
                                        <AlertDialogTitle>Are you sure you want to suspend this account?</AlertDialogTitle>
                                        <AlertDialogDescription>
                                            This will temporarily disable all campaigns and AI agents for {customer.name}. This action can be undone.
                                        </AlertDialogDescription>
                                    </AlertDialogHeader>
                                    <AlertDialogFooter>
                                        <AlertDialogCancel>Cancel</AlertDialogCancel>
                                        <AlertDialogAction onClick={() => handleSuspend(customer.name)}>Confirm</AlertDialogAction>
                                    </AlertDialogFooter>
                                </AlertDialogContent>
                            </AlertDialog>
                        </TableCell>
                        </TableRow>
                    ))}
                    </TableBody>
                </Table>
            </CardContent>
            {showBackToTop && (
            <CardFooter className="pt-4 border-t">
                <Button variant="ghost" size="sm" className="w-full" onClick={scrollToTop}>
                    <ArrowUp className="mr-2 h-4 w-4" />
                    Back to Top
                </Button>
            </CardFooter>
            )}
        </Card>
    </div>
  );
}
