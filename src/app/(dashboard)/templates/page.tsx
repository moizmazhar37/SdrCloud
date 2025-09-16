
'use client';

import * as React from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from '@/components/ui/dropdown-menu';
import { FilePlus, MoreHorizontal, Video, FileText, Eye, Edit, Archive } from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import { useBreadcrumbs } from '@/hooks/use-breadcrumbs';
import Link from 'next/link';

const mockTemplates = [
  { id: '1', name: 'Q4 Follow-up Video', type: 'Video', sheet: 'Q4 Prospect List' },
  { id: '2', name: 'New Lead Welcome HVO', type: 'HVO', sheet: 'New Inbound Leads' },
  { id: '3', name: 'Cold Outreach Video - Tech', type: 'Video', sheet: 'Tech Industry Prospects' },
  { id: '4', name: 'Post-Demo HVO Page', type: 'HVO', sheet: 'Recent Demos' },
];

export default function TemplatesPage() {
  const { setBreadcrumbs } = useBreadcrumbs();
  
  React.useEffect(() => {
    setBreadcrumbs([
        { label: 'Templates', href: '/templates' },
    ]);
  }, [setBreadcrumbs]);
  
  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Create & Manage Templates</h1>
          <p className="text-muted-foreground mt-1">Build reusable templates for your campaigns.</p>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <Card className="flex flex-col items-center justify-center text-center p-8">
            <Video className="h-12 w-12 text-primary mb-4" />
            <CardTitle>Video Templates</CardTitle>
            <CardDescription className="mt-2 mb-4">Create dynamic video templates for personalized outreach at scale.</CardDescription>
            <Button asChild>
                <Link href="/templates/new-video">
                    <FilePlus className="mr-2 h-4 w-4" />
                    Create Video Template
                </Link>
            </Button>
        </Card>
        <Card className="flex flex-col items-center justify-center text-center p-8">
            <FileText className="h-12 w-12 text-primary mb-4" />
            <CardTitle>HVO Templates</CardTitle>
            <CardDescription className="mt-2 mb-4">Build personalized landing pages for your high-value offers.</CardDescription>
            <Button asChild>
                <Link href="/templates/new-hvo">
                    <FilePlus className="mr-2 h-4 w-4" />
                    Create HVO Template
                </Link>
            </Button>
        </Card>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>My Templates</CardTitle>
          <CardDescription>A list of all the templates you have built.</CardDescription>
        </CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Template Name</TableHead>
                <TableHead>Type</TableHead>
                <TableHead>Connected Sheet</TableHead>
                <TableHead><span className="sr-only">Actions</span></TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {mockTemplates.map((template) => (
                <TableRow key={template.id}>
                  <TableCell className="font-medium">{template.name}</TableCell>
                  <TableCell>
                    <Badge variant={template.type === 'Video' ? 'default' : 'secondary'}>
                      {template.type}
                    </Badge>
                  </TableCell>
                  <TableCell>{template.sheet}</TableCell>
                  <TableCell className="text-right">
                    <DropdownMenu>
                      <DropdownMenuTrigger asChild>
                        <Button variant="ghost" size="icon">
                          <MoreHorizontal className="h-4 w-4" />
                        </Button>
                      </DropdownMenuTrigger>
                      <DropdownMenuContent align="end">
                        <DropdownMenuItem><Eye className="mr-2 h-4 w-4" />View</DropdownMenuItem>
                        <DropdownMenuItem><Edit className="mr-2 h-4 w-4" />Edit</DropdownMenuItem>
                        <DropdownMenuItem className="text-destructive"><Archive className="mr-2 h-4 w-4" />Archive</DropdownMenuItem>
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
  );
}
