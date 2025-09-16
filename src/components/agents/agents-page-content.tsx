
'use client';

import * as React from 'react';
import Link from 'next/link';
import { Card, CardContent, CardHeader, CardTitle, CardFooter } from '@/components/ui/card';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import type { Agent, Campaign, UserProfile } from '@/lib/types';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Input } from '@/components/ui/input';
import { Search, PlusCircle, Bell, Triangle, ArrowRight, Workflow, ArrowUp } from 'lucide-react';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { useRole } from '@/hooks/use-role';
import { checkPermission } from '@/lib/rbac';
import { useRouter } from 'next/navigation';

type SortKey = keyof Agent | '';

const getStatusBadgeVariant = (status: string) => {
  switch (status) {
    case 'Active':
      return 'default';
    case 'Paused':
      return 'outline';
    default:
      return 'destructive';
  }
};

interface AgentsPageContentProps {
    initialAgents: Agent[];
    campaigns: Campaign[];
    users: UserProfile[];
}

export function AgentsPageContent({ initialAgents, campaigns, users }: AgentsPageContentProps) {
  const { role, userProfile } = useRole();
  const router = useRouter();
  const [searchTerm, setSearchTerm] = React.useState('');
  const [rowsPerPage, setRowsPerPage] = React.useState(10);
  const [currentPage, setCurrentPage] = React.useState(1);
  const [sortConfig, setSortConfig] = React.useState<{ key: SortKey; dir: 'asc' | 'desc' }>({ key: 'name', dir: 'asc' });

  const canCreateAgent = checkPermission('/agents/new', role);
  
  React.useEffect(() => {
    if (!userProfile) {
        router.push('/login');
    }
  }, [userProfile, router]);
  
  const agentsForRole = React.useMemo(() => {
    if (!userProfile) return [];
    if (role === 'Owner' || role === 'Admin' || role === 'Team Owner' || role === 'Team Admin') {
        return initialAgents;
    }
     if ((role === 'Customer Admin' || role === 'Customer User') && userProfile.companyName) {
        return initialAgents.filter(a => a.companyName === userProfile.companyName);
    }
    return [];
  }, [role, initialAgents, userProfile]);

  const handleSort = (key: SortKey) => {
    if (sortConfig.key === key) {
        setSortConfig({ key, dir: sortConfig.dir === 'asc' ? 'desc' : 'asc' });
    } else {
        setSortConfig({ key, dir: 'asc' });
    }
  }

  const sortedAndFilteredAgents = React.useMemo(() => {
    let filtered = agentsForRole.filter(agent => 
      agent.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      agent.sellerName.toLowerCase().includes(searchTerm.toLowerCase()) ||
      agent.campaignName.toLowerCase().includes(searchTerm.toLowerCase())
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
  }, [searchTerm, sortConfig, agentsForRole]);
  
  const totalPages = Math.ceil(sortedAndFilteredAgents.length / rowsPerPage);
  const paginatedAgents = sortedAndFilteredAgents.slice(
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

  const showBackToTop = rowsPerPage > 10 && sortedAndFilteredAgents.length > 15;
  const showCompanyColumn = role === 'Owner' || role === 'Admin' || role === 'Team Owner' || role === 'Team Admin';

   const SortableHeader = ({ label, sortKey: key }: { label: string, sortKey: SortKey }) => (
    <TableHead onClick={() => handleSort(key)} className="cursor-pointer hover:bg-muted">
        <div className="flex items-center gap-2">
            {label}
            {sortConfig.key === key && <Triangle className={`h-3 w-3 transition-transform ${sortConfig.dir === 'desc' ? 'rotate-180' : ''}`} />}
        </div>
    </TableHead>
  );

  return (
    <div className="flex flex-col w-full space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">AI Agents</h1>
          <p className="text-muted-foreground mt-1">
            Manage and monitor all your AI agents.
          </p>
        </div>
        <div className="flex items-center gap-2">
            <Button asChild disabled={!canCreateAgent}>
                <Link href="/agents/new">
                    <PlusCircle className="mr-2 h-4 w-4" />
                    Create AI Agent
                </Link>
            </Button>
        </div>
      </div>

      <Card>
          <CardContent className="pt-6">
              <div className="mb-4">
                  <div className="relative">
                      <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                      <Input
                          placeholder="Find an AI agent..."
                          className="pl-10"
                          value={searchTerm}
                          onChange={(e) => setSearchTerm(e.target.value)}
                      />
                  </div>
              </div>
               <div className="flex items-center justify-between text-sm text-muted-foreground p-2 mb-2">
                  <div>
                  Showing {paginatedAgents.length} of {sortedAndFilteredAgents.length} AI agents.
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
                      <SortableHeader label="AI Agent Name" sortKey="name" />
                      {showCompanyColumn && <SortableHeader label="Company" sortKey="companyName" />}
                      <SortableHeader label="Assigned Seller" sortKey="sellerName" />
                      <SortableHeader label="Campaign" sortKey="campaignName" />
                      <SortableHeader label="Status" sortKey="status" />
                      <TableHead><span className="sr-only">Actions</span></TableHead>
                  </TableRow>
                  </TableHeader>
                  <TableBody>
                  {paginatedAgents.length > 0 ? (
                    paginatedAgents.map((agent) => (
                      <TableRow key={agent.id}>
                      <TableCell>
                          <div className="flex items-center gap-3">
                          <Avatar className="h-8 w-8">
                              <AvatarImage src={'https://placehold.co/40x40.png?text=AI'} alt={agent.name} data-ai-hint="logo" />
                              <AvatarFallback>AI</AvatarFallback>
                          </Avatar>
                          <span className="font-medium">{agent.name}</span>
                          </div>
                      </TableCell>
                       {showCompanyColumn && <TableCell>{agent.companyName}</TableCell>}
                      <TableCell>{agent.sellerName}</TableCell>
                      <TableCell>{agent.campaignName}</TableCell>
                      <TableCell>
                          <Badge variant={getStatusBadgeVariant(agent.status)}>{agent.status}</Badge>
                      </TableCell>
                      <TableCell>
                          <Button variant="outline" size="sm" asChild>
                            <Link href={`/agents/${agent.id}`}>View <ArrowRight className="ml-2 h-4 w-4"/></Link>
                          </Button>
                      </TableCell>
                      </TableRow>
                  ))
                  ) : (
                    <TableRow>
                        <TableCell colSpan={showCompanyColumn ? 6 : 5} className="h-24 text-center">
                            No agents found.
                            {canCreateAgent && (
                                <Link href="/agents/new" className="font-medium text-primary hover:underline"> Create one now</Link>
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
