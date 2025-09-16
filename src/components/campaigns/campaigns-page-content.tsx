
'use client';

import * as React from 'react';
import Link from 'next/link';
import { Card, CardContent, CardHeader, CardTitle, CardDescription, CardFooter } from '@/components/ui/card';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import type { Campaign } from '@/lib/types';
import { useRole } from '@/hooks/use-role';
import { ArrowRight, PlusCircle, Search, Bell, Triangle, ArrowUp } from 'lucide-react';
import { Input } from '@/components/ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { checkPermission } from '@/lib/rbac';
import { useRouter } from 'next/navigation';
import { CampaignPerformanceSummary } from './campaign-performance-summary';
import { UserDashboard } from '../dashboard/user-dashboard';

type SortKey = keyof Campaign | '';

const getStatusBadgeVariant = (status: string) => {
  switch (status) {
    case 'Active':
      return 'default';
    case 'Completed':
      return 'secondary';
    case 'Paused':
      return 'outline';
    default:
      return 'destructive';
  }
};

export function CampaignsPageContent({ initialCampaigns }: { initialCampaigns: Campaign[] }) {
  const { role, userProfile, isLoading: isRoleLoading } = useRole();
  const router = useRouter();
  const [searchTerm, setSearchTerm] = React.useState('');
  const [rowsPerPage, setRowsPerPage] = React.useState(10);
  const [currentPage, setCurrentPage] = React.useState(1);
  const [sortConfig, setSortConfig] = React.useState<{ key: SortKey; dir: 'asc' | 'desc' }>({ key: 'name', dir: 'asc' });

  const canCreateCampaign = checkPermission('/campaigns/new', role);
  
  React.useEffect(() => {
    if (!isRoleLoading && !userProfile) {
        router.push('/login');
    }
  }, [userProfile, isRoleLoading, router]);
  
  const campaignsForRole = React.useMemo(() => {
    if (!userProfile) return [];
    if (role === 'Owner' || role === 'Admin' || role === 'Team Owner' || role === 'Team Admin') {
        return initialCampaigns;
    }
     if ((role === 'Customer Admin' || role === 'Customer User') && userProfile.companyName) {
        return initialCampaigns.filter(c => c.companyName === userProfile.companyName);
    }
    return [];
  }, [role, initialCampaigns, userProfile]);
  
  const handleSort = (key: SortKey) => {
    if (sortConfig.key === key) {
        setSortConfig({ key, dir: sortConfig.dir === 'asc' ? 'desc' : 'asc' });
    } else {
        setSortConfig({ key, dir: 'asc' });
    }
  }

  const sortedAndFilteredCampaigns = React.useMemo(() => {
    let filtered = campaignsForRole.filter(campaign => 
      campaign.name.toLowerCase().includes(searchTerm.toLowerCase())
    );

    if (sortConfig.key) {
        filtered.sort((a, b) => {
            const aVal = (a as any)[sortConfig.key] || '';
            const bVal = (b as any)[sortConfig.key] || '';
            if (aVal < bVal) return sortConfig.dir === 'asc' ? -1 : 1;
            if (aVal > bVal) return sortConfig.dir === 'asc' ? 1 : -1;
            return 0;
        });
    }

    return filtered;
  }, [searchTerm, sortConfig, campaignsForRole]);
  
  const totalPages = Math.ceil(sortedAndFilteredCampaigns.length / rowsPerPage);
  const paginatedCampaigns = sortedAndFilteredCampaigns.slice(
    (currentPage - 1) * rowsPerPage,
    currentPage * rowsPerPage
  );

  const handlePageChange = (page: number) => {
    if (page >= 1 && page <= totalPages) {
        setCurrentPage(page);
    }
  }
  
  const scrollToTop = () => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };
  
  const showBackToTop = rowsPerPage > 10 && sortedAndFilteredCampaigns.length > 15;
  const showCompanyColumn = role === 'Owner' || role === 'Admin' || role === 'Team Owner' || role === 'Team Admin';

  const SortableHeader = ({ label, sortKey: key }: { label: string, sortKey: SortKey }) => (
    <TableHead onClick={() => handleSort(key)} className="cursor-pointer hover:bg-muted">
        <div className="flex items-center gap-2">
            {label}
            {sortConfig.key === key && <Triangle className={'h-3 w-3 transition-transform ' + (sortConfig.dir === 'desc' ? 'rotate-180' : '')} />}
        </div>
    </TableHead>
  );

  if (isRoleLoading) {
      return null;
  }
  
  if (role === 'Customer User') {
    return <UserDashboard />;
  }

  return (
    <div className="flex flex-col h-full space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Campaigns</h1>
          <p className="text-muted-foreground mt-1">
            Manage and monitor all your sales outreach campaigns.
          </p>
        </div>
        <div className="flex items-center gap-2">
            {canCreateCampaign && (
                <Button asChild>
                    <Link href="/campaigns/new">
                        <PlusCircle className="mr-2 h-4 w-4" />
                        Create Campaign
                    </Link>
                </Button>
            )}
        </div>
      </div>
      
      <CampaignPerformanceSummary />

      <div className="space-y-6">
          <Card>
              <CardHeader>
                  <CardTitle>All Campaigns</CardTitle>
                  <CardDescription>A list of all your active and past campaigns.</CardDescription>
              </CardHeader>
              <CardContent>
                  <div className="mb-4">
                      <div className="relative">
                          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                          <Input
                              placeholder="Find a campaign..."
                              className="pl-10"
                              value={searchTerm}
                              onChange={(e) => setSearchTerm(e.target.value)}
                          />
                      </div>
                  </div>
                  <div className="flex items-center justify-between text-sm text-muted-foreground p-2 mb-2">
                      <div>
                      Showing {paginatedCampaigns.length} of {sortedAndFilteredCampaigns.length} campaigns.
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
                          <SortableHeader label="Campaign Name" sortKey="name" />
                          {showCompanyColumn && <SortableHeader label="Company" sortKey="companyName" />}
                          <SortableHeader label="Goal" sortKey="goal" />
                          <SortableHeader label="Status" sortKey="status" />
                          <SortableHeader label="Assigned Seller" sortKey="sellerName" />
                          <TableHead><span className="sr-only">Actions</span></TableHead>
                      </TableRow>
                      </TableHeader>
                      <TableBody>
                        {paginatedCampaigns.length > 0 ? (
                            paginatedCampaigns.map((campaign) => (
                                <TableRow key={campaign.id}>
                                <TableCell className="font-medium">{campaign.name}</TableCell>
                                {showCompanyColumn && <TableCell>{campaign.companyName}</TableCell>}
                                <TableCell>{campaign.goal}</TableCell>
                                <TableCell>
                                    <Badge variant={getStatusBadgeVariant(campaign.status)}>{campaign.status}</Badge>
                                </TableCell>
                                <TableCell>{campaign.sellerName}</TableCell>
                                <TableCell>
                                    <Button variant="outline" size="sm" asChild>
                                    <Link href={`/campaigns/${campaign.id}`}>View <ArrowRight className="ml-2 h-4 w-4"/></Link>
                                    </Button>
                                </TableCell>
                                </TableRow>
                            ))
                        ) : (
                            <TableRow>
                                <TableCell colSpan={showCompanyColumn ? 6 : 5} className="h-24 text-center">
                                    No campaigns found. 
                                    {canCreateCampaign && (
                                        <Link href="/campaigns/new" className="font-medium text-primary hover:underline"> Create one now</Link>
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
    </div>
  );
}
