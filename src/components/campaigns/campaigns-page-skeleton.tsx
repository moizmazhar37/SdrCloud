
'use client';

import { Card, CardContent } from '@/components/ui/card';
import { Skeleton } from '@/components/ui/skeleton';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';

export function CampaignsPageSkeleton() {
  return (
    <div className="flex flex-col h-full space-y-6 animate-pulse">
      <div className="flex items-center justify-between">
        <div>
          <Skeleton className="h-8 w-32" />
          <Skeleton className="h-4 w-72 mt-2" />
        </div>
        <div className="flex items-center gap-2">
            <Skeleton className="h-10 w-40" />
        </div>
      </div>
      
      <Card>
        <CardContent className="pt-6">
            <Skeleton className="h-24 w-full" />
        </CardContent>
      </Card>

      <div className="space-y-6">
          <Card>
              <CardContent className="pt-6">
                  <div className="mb-4">
                      <div className="relative">
                          <Skeleton className="h-10 w-full" />
                      </div>
                  </div>
                  <div className="flex items-center justify-between text-sm text-muted-foreground p-2 mb-2">
                      <div>
                        <Skeleton className="h-4 w-48" />
                      </div>
                      <div className="flex items-center gap-4">
                          <Skeleton className="h-4 w-24" />
                          <Skeleton className="h-10 w-20" />
                          <Skeleton className="h-4 w-24" />
                          <div className="flex items-center gap-1">
                              <Skeleton className="h-10 w-10" />
                              <Skeleton className="h-10 w-10" />
                              <Skeleton className="h-10 w-10" />
                              <Skeleton className="h-10 w-10" />
                          </div>
                      </div>
                  </div>
                  
                  <Table>
                      <TableHeader>
                      <TableRow>
                          <TableHead><Skeleton className="h-5 w-32" /></TableHead>
                          <TableHead><Skeleton className="h-5 w-24" /></TableHead>
                          <TableHead><Skeleton className="h-5 w-16" /></TableHead>
                          <TableHead><Skeleton className="h-5 w-24" /></TableHead>
                          <TableHead><span className="sr-only">Actions</span></TableHead>
                      </TableRow>
                      </TableHeader>
                      <TableBody>
                      {Array.from({ length: 5 }).map((_, i) => (
                          <TableRow key={i}>
                            <TableCell><Skeleton className="h-5 w-40" /></TableCell>
                            <TableCell><Skeleton className="h-5 w-24" /></TableCell>
                            <TableCell><Skeleton className="h-6 w-20 rounded-full" /></TableCell>
                            <TableCell><Skeleton className="h-5 w-24" /></TableCell>
                            <TableCell><Skeleton className="h-8 w-24" /></TableCell>
                          </TableRow>
                      ))}
                      </TableBody>
                  </Table>
              </CardContent>
          </Card>
      </div>
    </div>
  );
}
