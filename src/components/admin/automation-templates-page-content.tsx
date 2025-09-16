
'use client';

import * as React from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { useRole } from '@/hooks/use-role';
import { useRouter } from 'next/navigation';
import { MoreHorizontal, PlusCircle, Bot, Cpu, Workflow, HelpCircle, FileText, Edit, Trash2 } from 'lucide-react';
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from '@/components/ui/dropdown-menu';
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle, AlertDialogTrigger } from '@/components/ui/alert-dialog';
import type { FlowTemplate } from '@/lib/types';
import type { LucideIcon } from 'lucide-react';
import { AutomationTemplateForm } from './automation-template-form';
import { useBreadcrumbs } from '@/hooks/use-breadcrumbs';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '../ui/table';
import { deleteFlowTemplate } from '@/lib/data';
import { useToast } from '@/hooks/use-toast';

const iconMap: { [key: string]: LucideIcon } = {
  Bot,
  Cpu,
  Workflow,
  HelpCircle,
  FileText,
};

interface AutomationTemplatesPageContentProps {
  initialTemplates: FlowTemplate[];
}

export function AutomationTemplatesPageContent({ initialTemplates }: AutomationTemplatesPageContentProps) {
  const [isFormOpen, setIsFormOpen] = React.useState(false);
  const [selectedTemplate, setSelectedTemplate] = React.useState<FlowTemplate | null>(null);
  const { setBreadcrumbs } = useBreadcrumbs();
  const router = useRouter();
  const { toast } = useToast();

  React.useEffect(() => {
    setBreadcrumbs([
      { label: 'Settings', href: '/settings' },
      { label: 'Automation Templates', href: '/settings/automation-templates' },
    ]);
  }, [setBreadcrumbs]);

  const handleCreate = () => {
    setSelectedTemplate(null);
    setIsFormOpen(true);
  };

  const handleEdit = (template: FlowTemplate) => {
    setSelectedTemplate(template);
    setIsFormOpen(true);
  };

  const handleSave = () => {
    setIsFormOpen(false);
    router.refresh(); // Refresh data on save
  };

  const handleDelete = async (templateId: string) => {
      try {
          await deleteFlowTemplate(templateId);
          toast({ title: "Template Deleted", description: "The automation template has been deleted." });
          router.refresh();
      } catch (error) {
          toast({ variant: 'destructive', title: 'Error', description: 'Could not delete the template.' });
      }
  };
  
  return (
    <>
      <div className="space-y-6">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold tracking-tight">Manage Automation Templates</h1>
            <p className="text-muted-foreground mt-1">
              Create, edit, and delete the core AI flow templates available in the system.
            </p>
          </div>
          <Button onClick={handleCreate}>
            <PlusCircle className="mr-2 h-4 w-4" /> Add New Template
          </Button>
        </div>
        <Card>
          <CardHeader>
            <CardTitle>All Templates</CardTitle>
            <CardDescription>
              These templates are available to all customers when creating reusable flows.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Template Name</TableHead>
                  <TableHead>Description</TableHead>
                  <TableHead><span className="sr-only">Actions</span></TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {initialTemplates.map((template) => {
                  const Icon = iconMap[template.icon] || Workflow;
                  return (
                    <TableRow key={template.id}>
                      <TableCell>
                        <div className="flex items-center gap-3">
                          <Icon className="h-5 w-5 text-muted-foreground" />
                          <span className="font-medium">{template.name}</span>
                        </div>
                      </TableCell>
                      <TableCell>{template.description}</TableCell>
                      <TableCell className="text-right">
                        <AlertDialog>
                          <DropdownMenu>
                            <DropdownMenuTrigger asChild>
                              <Button variant="ghost" size="icon">
                                <MoreHorizontal />
                              </Button>
                            </DropdownMenuTrigger>
                            <DropdownMenuContent>
                              <DropdownMenuItem onClick={() => handleEdit(template)}>
                                <Edit className="mr-2 h-4 w-4" /> Edit
                              </DropdownMenuItem>
                              <AlertDialogTrigger asChild>
                                <DropdownMenuItem className="text-destructive" onSelect={(e) => e.preventDefault()}>
                                  <Trash2 className="mr-2 h-4 w-4" /> Delete
                                </DropdownMenuItem>
                              </AlertDialogTrigger>
                            </DropdownMenuContent>
                          </DropdownMenu>
                          <AlertDialogContent>
                            <AlertDialogHeader>
                              <AlertDialogTitle>Are you sure?</AlertDialogTitle>
                              <AlertDialogDescription>
                                This will permanently delete the "{template.name}" template. This action cannot be undone.
                              </AlertDialogDescription>
                            </AlertDialogHeader>
                            <AlertDialogFooter>
                              <AlertDialogCancel>Cancel</AlertDialogCancel>
                              <AlertDialogAction onClick={() => handleDelete(template.id)}>Confirm Delete</AlertDialogAction>
                            </AlertDialogFooter>
                          </AlertDialogContent>
                        </AlertDialog>
                      </TableCell>
                    </TableRow>
                  )
                })}
              </TableBody>
            </Table>
          </CardContent>
        </Card>
      </div>
      <AutomationTemplateForm
        isOpen={isFormOpen}
        onOpenChange={setIsFormOpen}
        onSave={handleSave}
        template={selectedTemplate}
      />
    </>
  );
}
