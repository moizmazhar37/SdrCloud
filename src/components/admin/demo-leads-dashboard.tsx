
'use client';

import * as React from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow, CardFooter } from '@/components/ui/table';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Checkbox } from '@/components/ui/checkbox';
import { Input } from '@/components/ui/input';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';
import { Calendar } from '@/components/ui/calendar';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { DemoLead, IdentifiedVisitor, Campaign } from '@/lib/types';
import { getDemoLeads, getIdentifiedVisitors, updateDemoLeadStatus, updateVisitorStatus, getCampaigns } from '@/lib/data';
import { format, subDays } from 'date-fns';
import { DateRange } from 'react-day-picker';
import { Archive, CalendarIcon, Download, Search, Globe, FileText, Triangle, ArrowUp, Tv2, Users } from 'lucide-react';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '../ui/select';
import { Sheet, SheetContent, SheetHeader, SheetTitle, SheetDescription } from '../ui/sheet';
import dynamic from 'next/dynamic';
import { Skeleton } from '../ui/skeleton';
import { useToast } from '@/hooks/use-toast';
import { LeadsDashboardSkeleton } from './leads-dashboard-skeleton';
import { useRole } from '@/hooks/use-role';


const EnrichedLeadCard = dynamic(() => import('@/components/admin/enriched-lead-card').then(mod => mod.EnrichedLeadCard), {
    loading: () => <Skeleton className="w-full h-full" />,
    ssr: false
});


type SortKey<T> = keyof T | '';

function LeadsTable<T extends { id: string; status?: string }>({
  data,
  columns,
  onArchive,
  onRowClick,
}: {
  data: T[];
  columns: { header: string; accessor: keyof T; sortable?: boolean; cell?: (item: T) => React.ReactNode }[];
  onArchive: (ids: string[]) => void;
  onRowClick?: (item: T) => void;
}) {
  const [searchTerm, setSearchTerm] = React.useState('');
  const [selectedIds, setSelectedIds] = React.useState<string[]>([]);
  const [dateRange, setDateRange] = React.useState<DateRange | undefined>({
    from: subDays(new Date(), 30),
    to: new Date(),
  });
  const [sortKey, setSortKey] = React.useState<SortKey<T>>('');
  const [sortDirection, setSortDirection] = React.useState<'asc' | 'desc'>('asc');
  const [rowsPerPage, setRowsPerPage] = React.useState(10);
  const [currentPage, setCurrentPage] = React.useState(1);

  const handleSort = (key: SortKey<T>) => {
    if(!key) return;
    if (sortKey === key) {
        setSortDirection(sortDirection === 'asc' ? 'desc' : 'asc');
    } else {
        setSortKey(key);
        setSortDirection('asc');
    }
  }

  const filteredAndSortedData = React.useMemo(() => {
    let items = data.filter(item => item.status !== 'Archived');

    if (searchTerm) {
      items = items.filter(item =>
        Object.values(item).some(val =>
          String(val).toLowerCase().includes(searchTerm.toLowerCase())
        )
      );
    }
    
    // Date filtering would go here if the data had dates

    if (sortKey) {
        items.sort((a, b) => {
            const aVal = a[sortKey];
            const bVal = b[sortKey];
            if (aVal < bVal) return sortDirection === 'asc' ? -1 : 1;
            if (aVal > bVal) return sortDirection === 'asc' ? 1 : -1;
            return 0;
        });
    }

    return items;
  }, [data, searchTerm, dateRange, sortKey, sortDirection]);
  
  const totalPages = Math.ceil(filteredAndSortedData.length / rowsPerPage);
  const paginatedData = filteredAndSortedData.slice(
    (currentPage - 1) * rowsPerPage,
    currentPage * rowsPerPage
  );


  const handleSelectAll = (checked: boolean) => {
    setSelectedIds(checked ? paginatedData.map(item => item.id) : []);
  };

  const handleArchiveClick = () => {
    onArchive(selectedIds);
    setSelectedIds([]);
  };
  
  const handlePageChange = (page: number) => {
    if (page >= 1 && page <= totalPages) {
        setCurrentPage(page);
    }
  }

  const SortableHeader = ({ label, sortKey: key, sortable }: { label:string, sortKey: SortKey<T>, sortable?: boolean}) => (
    <TableHead onClick={() => sortable && handleSort(key)} className={sortable ? "cursor-pointer hover:bg-muted" : ""}>
         <div className="flex items-center gap-2">
            {label}
            {sortKey === key && sortable && <Triangle className={`h-3 w-3 transition-transform ${sortDirection === 'desc' ? 'rotate-180' : ''}`} />}
        </div>
    </TableHead>
  )

  const scrollToTop = () => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };


  return (
    <div>
      <div className="flex items-center justify-between gap-4 mb-4">
        <div className="flex items-center gap-2">
          <div className="relative flex-grow">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
            <Input
              placeholder="Search..."
              className="pl-10 w-auto"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
          </div>
          <Popover>
            <PopoverTrigger asChild>
              <Button variant="outline" className="w-[280px] justify-start text-left font-normal">
                <CalendarIcon className="mr-2 h-4 w-4" />
                {dateRange?.from ? (
                  dateRange.to ? (
                    `${format(dateRange.from, 'LLL dd, y')} - ${format(dateRange.to, 'LLL dd, y')}`
                  ) : (
                    format(dateRange.from, 'LLL dd, y')
                  )
                ) : (
                  <span>Pick a date</span>
                )}
              </Button>
            </PopoverTrigger>
            <PopoverContent className="w-auto p-0" align="start">
              <Calendar
                initialFocus
                mode="range"
                defaultMonth={dateRange?.from}
                selected={dateRange}
                onSelect={setDateRange}
                numberOfMonths={2}
              />
            </PopoverContent>
          </Popover>
        </div>
        <div className="flex items-center gap-2">
           <Button variant="outline" disabled={selectedIds.length === 0} onClick={handleArchiveClick}>
            <Archive className="mr-2 h-4 w-4" /> Archive ({selectedIds.length})
          </Button>
          <Button variant="outline" size="icon" disabled>
            <Download className="h-4 w-4" />
            <span className="sr-only">Export</span>
          </Button>
        </div>
      </div>
        <div className="flex items-center justify-between text-sm text-muted-foreground p-2 mb-2">
            <div>
              {selectedIds.length} of {filteredAndSortedData.length} row(s) selected.
            </div>
            <div className="flex items-center gap-4">
                <div className="flex items-center gap-2">
                    <span>Rows per page</span>
                     <Select value={String(rowsPerPage)} onValueChange={(value) => { setRowsPerPage(Number(value)); setCurrentPage(1); }}>
                        <SelectTrigger className="w-20">
                            <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                            <SelectItem value="10">10</SelectItem>
                            <SelectItem value="25">25</SelectItem>
                            <SelectItem value="50">50</SelectItem>
                            <SelectItem value="100">100</SelectItem>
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
      <div className="border rounded-md">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead padding="checkbox">
                <Checkbox
                  checked={selectedIds.length > 0 && selectedIds.length === paginatedData.length}
                  onCheckedChange={(checked) => handleSelectAll(Boolean(checked))}
                />
              </TableHead>
              {columns.map(col => (
                <SortableHeader key={String(col.accessor)} label={col.header} sortKey={col.accessor} sortable={col.sortable}/>
              ))}
            </TableRow>
          </TableHeader>
          <TableBody>
            {paginatedData.map(item => (
              <TableRow 
                key={item.id} 
                data-state={selectedIds.includes(item.id) && "selected"}
                onClick={() => onRowClick?.(item)}
                className={onRowClick ? 'cursor-pointer' : ''}
              >
                <TableCell padding="checkbox" onClick={(e) => e.stopPropagation()}>
                  <Checkbox
                    checked={selectedIds.includes(item.id)}
                    onCheckedChange={(checked) =>
                      setSelectedIds(
                        checked ? [...selectedIds, item.id] : selectedIds.filter(id => id !== item.id)
                      )
                    }
                  />
                </TableCell>
                {columns.map(col => (
                  <TableCell key={String(col.accessor)}>
                    {col.cell ? col.cell(item) : String(item[col.accessor] || '')}
                  </TableCell>
                ))}
              </TableRow>
            ))}
          </TableBody>
        </Table>
         <div className="p-2 border-t">
              <Button variant="ghost" size="sm" className="w-full" onClick={scrollToTop}>
                <ArrowUp className="mr-2 h-4 w-4" />
                Back to Top
              </Button>
          </div>
      </div>
    </div>
  );
}


export function DemoLeadsDashboard({ initialTab }: { initialTab: 'visitors' | 'leads' }) {
  const [leads, setLeads] = React.useState<DemoLead[]>([]);
  const [visitors, setVisitors] = React.useState<IdentifiedVisitor[]>([]);
  const [campaigns, setCampaigns] = React.useState<Campaign[]>([]);
  const [loading, setLoading] = React.useState(true);
  const [selectedVisitor, setSelectedVisitor] = React.useState<IdentifiedVisitor | null>(null);
  const { toast } = useToast();
  const { role } = useRole();

  const fetchData = React.useCallback(async () => {
    setLoading(true);
    const [demoLeads, identifiedVisitors, allCampaigns] = await Promise.all([
      getDemoLeads(),
      getIdentifiedVisitors(),
      getCampaigns()
    ]);
    setLeads(demoLeads);
    setVisitors(identifiedVisitors);
    setCampaigns(allCampaigns);
    setLoading(false);
  }, []);

  React.useEffect(() => {
    fetchData();
  }, [fetchData]);


  const handleArchiveLeads = async (ids: string[]) => {
    try {
        await Promise.all(ids.map(id => updateDemoLeadStatus(id, 'Archived')));
        toast({ title: `${ids.length} lead(s) archived.` });
        fetchData();
    } catch (e) {
        toast({ variant: 'destructive', title: 'Error', description: 'Could not archive leads.' });
    }
  };
  
  const handleArchiveVisitors = async (ids: string[]) => {
    try {
        await Promise.all(ids.map(id => updateVisitorStatus(id, 'Archived')));
        toast({ title: `${ids.length} visitor(s) archived.` });
        fetchData();
    } catch (e) {
        toast({ variant: 'destructive', title: 'Error', description: 'Could not archive visitors.' });
    }
  }

  const handleVisitorClick = (visitor: IdentifiedVisitor) => {
    setSelectedVisitor(visitor);
  }

  const visitorColumns: { header: string; accessor: keyof IdentifiedVisitor, sortable?: boolean, cell?: (item: IdentifiedVisitor) => React.ReactNode }[] = [
    { header: 'Company', accessor: 'companyName', sortable: true, cell: (item) => <div className="font-medium">{item.companyName}</div> },
    { header: 'Location', accessor: 'location', sortable: true },
    { header: 'Source', accessor: 'sourceType', sortable: true, cell: (item) => (
      <div className="flex items-center gap-2">
        {item.sourceType === 'HVO Page' ? <Tv2 className="h-4 w-4 text-muted-foreground" /> : <Users className="h-4 w-4 text-muted-foreground" />}
        <div>
            <p className="text-sm font-medium">{item.sourceType}</p>
            <p className="text-xs text-muted-foreground">for {item.sourceProspectName}</p>
        </div>
      </div>
    )},
    { header: 'First Visit', accessor: 'firstVisit', sortable: true, cell: (item) => format(new Date(item.firstVisit), 'MMM dd, yyyy') },
    { header: 'Status', accessor: 'status', sortable: true, cell: (item) => <Badge variant={item.status === 'New' ? 'default' : 'secondary'}>{item.status}</Badge>},
  ];

  const leadColumns: { header: string; accessor: keyof DemoLead, sortable?: boolean, cell?: (item: DemoLead) => React.ReactNode }[] = [
    { header: 'Name', accessor: 'name', sortable: true, cell: (item) => <div className="font-medium">{item.name}</div> },
    { header: 'Email', accessor: 'email', sortable: true },
    { header: 'Submission Date', accessor: 'submissionDate', sortable: true, cell: (item) => format(new Date(item.submissionDate), 'MMM dd, yyyy') },
    { header: 'Status', accessor: 'status', sortable: true, cell: (item) => <Badge variant={item.status === 'New' ? 'default' : 'secondary'}>{item.status}</Badge> },
  ];
  
  const canViewDemoSubmissions = role === 'Owner' || role === 'Admin' || role === 'Team Owner' || role === 'Team Admin';

  if (loading) {
      return <LeadsDashboardSkeleton />;
  }

  return (
    <>
      <div className="space-y-6">
          <div className="flex items-center justify-between">
              <div>
                  <h1 className="text-3xl font-bold tracking-tight">Lead Inbox</h1>
                  <p className="text-muted-foreground mt-1">
                      View identified website visitors and demo submissions in one place.
                  </p>
              </div>
          </div>
          <Card>
              <CardContent className="pt-6">
                  <Tabs defaultValue={initialTab}>
                      <TabsList className="mb-4">
                          <TabsTrigger value="visitors"><Globe className="mr-2 h-4 w-4"/>Identified Visitors ({visitors.filter(v => v.status !== 'Archived').length})</TabsTrigger>
                          {canViewDemoSubmissions && (
                            <TabsTrigger value="leads"><FileText className="mr-2 h-4 w-4"/>Demo Submissions ({leads.filter(l => l.status !== 'Archived').length})</TabsTrigger>
                          )}
                      </TabsList>
                      <TabsContent value="visitors">
                          <LeadsTable data={visitors} columns={visitorColumns} onArchive={handleArchiveVisitors} onRowClick={handleVisitorClick} />
                      </TabsContent>
                      {canViewDemoSubmissions && (
                        <TabsContent value="leads">
                            <LeadsTable data={leads} columns={leadColumns} onArchive={handleArchiveLeads} />
                        </TabsContent>
                      )}
                  </Tabs>
              </CardContent>
          </Card>
      </div>
      <Sheet open={!!selectedVisitor} onOpenChange={(isOpen) => !isOpen && setSelectedVisitor(null)}>
        <SheetContent className="w-[500px] sm:max-w-none sm:w-1/2 md:w-2/5">
            {selectedVisitor && (
                <>
                    <SheetHeader>
                      <SheetTitle className="sr-only">Enriched Lead: {selectedVisitor.companyName}</SheetTitle>
                    </SheetHeader>
                    <EnrichedLeadCard visitor={selectedVisitor} campaigns={campaigns} />
                </>
            )}
        </SheetContent>
      </Sheet>
    </>
  );
}
