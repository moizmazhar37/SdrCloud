
'use client';

import * as React from 'react';
import Link from 'next/link';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle, CardDescription, CardFooter } from '@/components/ui/card';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Badge } from '@/components/ui/badge';
import { MoreHorizontal, PlusCircle, Search, Upload, ArrowUp, Triangle } from 'lucide-react';
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from '@/components/ui/dropdown-menu';
import { Avatar, AvatarImage, AvatarFallback } from '@/components/ui/avatar';
import { useRole } from '@/hooks/use-role';
import { Input } from '@/components/ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle, AlertDialogTrigger } from '@/components/ui/alert-dialog';
import { checkPermission } from '@/lib/rbac';
import { useRouter } from 'next/navigation';
import { deleteProspect } from '@/lib/data';
import type { Prospect, Agent, Campaign } from '@/lib/types';
import { useToast } from '@/hooks/use-toast';

type SortKey = keyof Prospect | '';

const getBadgeVariant = (status: string) => {
  switch (status) {
    case 'Engaged':
      return 'default';
    case 'Converted':
      return 'secondary';
    case 'New':
    case 'Awaiting Re-engagement':
        return 'outline';
    default:
      return 'destructive';
  }
};

export function ProspectsPageContent({ initialData }: { initialData: { prospects: Prospect[], agents: Agent[], campaigns: Campaign[] } }) {
  const { role, userProfile } = useRole();
  const router = useRouter();
  const { toast } = useToast();
  const { prospects, agents, campaigns } = initialData;

  const [searchTerm, setSearchTerm] = React.useState('');
  const [rowsPerPage, setRowsPerPage] = React.useState(10);
  const [currentPage, setCurrentPage] = React.useState(1);
  const [sortConfig, setSortConfig] = React.useState<{ key: SortKey; dir: 'asc' | 'desc' }>({ key: 'score', dir: 'desc' });
  
  const fetchProspectsData = React.useCallback(async () => {
    router.refresh();
  }, [router]);

  const handleDeleteProspect = async (prospectId: string) => {
    try {
        await deleteProspect(prospectId);
        toast({
            title: 'Prospect Deleted',
            description: 'The prospect has been successfully removed.',
        });
        fetchProspectsData();
    } catch (error) {
        toast({
            variant: 'destructive',
            title: 'Error',
            description: 'There was a problem deleting the prospect.',
        });
    }
  };
  
  const prospectsForRole = React.useMemo(() => {
    if (!userProfile) return [];
    if (role === 'Owner' || role === 'Admin' || role === 'Team Owner' || role === 'Team Admin') {
        return prospects;
    }
    if (role === 'Customer Admin' && userProfile.companyName) {
      const companyCampaigns = campaigns.filter(c => c.companyName === userProfile.companyName).map(c => c.id);
      return prospects.filter(p => companyCampaigns.includes(p.campaignId));
    }
    if (role === 'Customer User' && userProfile.name) {
      const userAgents = agents.filter(a => a.sellerName === userProfile.name).map(a => a.name);
      return prospects.filter(p => userAgents.includes(p.agentName)); 
    }
    return [];
  }, [role, prospects, agents, campaigns, userProfile]);

  const filteredProspects = prospectsForRole.filter(prospect =>
    prospect.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
    prospect.company.toLowerCase().includes(searchTerm.toLowerCase())
  );
    
  const sortedProspects = React.useMemo(() => {
    let sortableItems = [...filteredProspects];
    if (sortConfig.key) {
        sortableItems.sort((a, b) => {
            const aVal = a[sortConfig.key!] as any;
            const bVal = b[sortConfig.key!] as any;
            if (aVal < bVal) return sortConfig.dir === 'asc' ? -1 : 1;
            if (aVal > bVal) return sortConfig.dir === 'asc' ? 1 : -1;
            return 0;
        });
    }
    return sortableItems;
  }, [filteredProspects, sortConfig]);

  const totalPages = Math.ceil(sortedProspects.length / rowsPerPage);
  const paginatedProspects = sortedProspects.slice(
    (currentPage - 1) * rowsPerPage,
    currentPage * rowsPerPage
  );

  const handlePageChange = (page: number) => {
    if (page >= 1 && page <= totalPages) {
        setCurrentPage(page);
    }
  }

  const handleSort = (key: SortKey) => {
    if (sortConfig.key === key) {
        setSortConfig({ ...sortConfig, dir: sortConfig.dir === 'asc' ? 'desc' : 'asc' });
    } else {
        setSortConfig({ key, dir: 'desc' });
    }
  };
  
  const canCreateProspect = checkPermission('/prospects/new', role);
  const canImportProspects = checkPermission('/prospects/import', role);
  const showCompanyColumn = role === 'Owner' || role === 'Admin' || role === 'Team Owner' || role === 'Team Admin';

  const pageTitle = 'Prospects';
  const pageDescription = 'A list of all active prospects in your accessible campaigns.';

  const scrollToTop = () => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };
  
  const showBackToTop = rowsPerPage > 10 && sortedProspects.length > 15;
  
  const SortableHeader = ({ label, sortKey: key }: { label: string, sortKey: SortKey }) => (
    <TableHead onClick={() => handleSort(key)} className="cursor-pointer hover:bg-muted">
        <div className="flex items-center gap-2">
            {label}
            {sortConfig.key === key && <Triangle className={`h-3 w-3 transition-transform ${sortConfig.dir === 'desc' ? 'rotate-180' : ''}`} />}
        </div>
    </TableHead>
  );

  return (
    <div className="flex flex-col w-full">
      <div className="flex items-center justify-between mb-6">
        <div>
            <h1 className="text-3xl font-bold tracking-tight">{pageTitle}</h1>
            <p className="text-muted-foreground mt-1">{pageDescription}</p>
        </div>
        <div className="flex gap-2">
            {canImportProspects && (
                <Button asChild variant="outline">
                    <Link href="/prospects/import">
                        <Upload className="mr-2 h-4 w-4" />
                        Import Prospects
                    </Link>
                </Button>
            )}
            {canCreateProspect && (
                <Button asChild>
                    <Link href="/prospects/new">
                    <PlusCircle className="mr-2 h-4 w-4" />
                    Add Prospect
                    </Link>
                </Button>
            )}
        </div>
      </div>

      <Card>
        <CardContent className="pt-6">
            <div className="relative">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                <Input
                    placeholder="Search by name or company..."
                    className="pl-10"
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                />
            </div>
            <div className="flex items-center justify-between text-sm text-muted-foreground p-2 my-2">
              <div>
                Showing {paginatedProspects.length} of {sortedProspects.length} prospects.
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
                    <SortableHeader label="Name" sortKey="name" />
                    {showCompanyColumn && <SortableHeader label="Company" sortKey="company" />}
                    <SortableHeader label="Status" sortKey="status" />
                    <SortableHeader label="Score" sortKey="score" />
                    <SortableHeader label="Last Contacted" sortKey="lastContacted" />
                    <TableHead>
                      <span className="sr-only">Actions</span>
                    </TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {paginatedProspects.length > 0 ? (
                    paginatedProspects.map((prospect) => (
                    <TableRow key={prospect.id}>
                      <TableCell>
                        <Link href={`/prospects/${prospect.id}`} className="flex items-center gap-3 group">
                            <Avatar>
                                <AvatarImage src={prospect.avatarUrl} alt={prospect.name} data-ai-hint="person" />
                                <AvatarFallback>{prospect.name.charAt(0)}</AvatarFallback>
                            </Avatar>
                            <div className="font-medium group-hover:text-primary transition-colors">{prospect.name}</div>
                        </Link>
                      </TableCell>
                      {showCompanyColumn && <TableCell>{prospect.company}</TableCell>}
                      <TableCell>
                        <Badge variant={getBadgeVariant(prospect.status)}>{prospect.status}</Badge>
                      </TableCell>
                      <TableCell>{prospect.score}</TableCell>
                      <TableCell>{prospect.lastContacted}</TableCell>
                      <TableCell>
                        <AlertDialog>
                            <DropdownMenu>
                            <DropdownMenuTrigger asChild>
                                <Button aria-haspopup="true" size="icon" variant="ghost">
                                <MoreHorizontal className="h-4 w-4" />
                                <span className="sr-only">Toggle menu</span>
                                </Button>
                            </DropdownMenuTrigger>
                            <DropdownMenuContent align="end">
                                <DropdownMenuItem>
                                <Link href={`/prospects/${prospect.id}`} className="w-full h-full">View Details</Link>
                                </DropdownMenuItem>
                                <DropdownMenuItem disabled={!canCreateProspect}>Edit</DropdownMenuItem>
                                <AlertDialogTrigger asChild>
                                    <DropdownMenuItem className="text-destructive" disabled={!canCreateProspect} onSelect={(e) => e.preventDefault()}>
                                        Delete
                                    </DropdownMenuItem>
                                </AlertDialogTrigger>
                            </DropdownMenuContent>
                            </DropdownMenu>
                            <AlertDialogContent>
                                <AlertDialogHeader>
                                    <AlertDialogTitle>Are you absolutely sure?</AlertDialogTitle>
                                    <AlertDialogDescription>
                                        This action cannot be undone. This will permanently delete {prospect.name} and all associated data.
                                    </AlertDialogDescription>
                                </AlertDialogHeader>
                                <AlertDialogFooter>
                                    <AlertDialogCancel>Cancel</AlertDialogCancel>
                                    <AlertDialogAction onClick={() => handleDeleteProspect(prospect.id)}>Delete</AlertDialogAction>
                                </AlertDialogFooter>
                            </AlertDialogContent>
                        </AlertDialog>
                      </TableCell>
                    </TableRow>
                  ))
                  ) : (
                    <TableRow>
                        <TableCell colSpan={showCompanyColumn ? 6 : 5} className="h-24 text-center">
                            No prospects found.
                            {canCreateProspect && (
                                <Link href="/prospects/new" className="font-medium text-primary hover:underline"> Add one now</Link>
                            )}
                            {canImportProspects && " or "}
                            {canImportProspects && (
                                <Link href="/prospects/import" className="font-medium text-primary hover:underline">import a list</Link>
                            )}
                            .
                        </TableCell>
                    </TableRow>
                  )}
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
