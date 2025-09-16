
'use client';

import * as React from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';
import { Button } from '@/components/ui/button';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from '@/components/ui/form';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Bot, Cpu, Workflow, HelpCircle, FileText } from 'lucide-react';
import type { FlowTemplate } from '@/lib/types';

const templateSchema = z.object({
  id: z.string().optional(),
  name: z.string().min(3, 'Template name is required.'),
  description: z.string().min(10, 'Description is required.'),
  icon: z.string().min(1, 'Please select an icon.'),
});

type TemplateFormValues = z.infer<typeof templateSchema>;

interface AutomationTemplateFormProps {
  isOpen: boolean;
  onOpenChange: (open: boolean) => void;
  onSave: (template: Omit<FlowTemplate, 'id'> & { id?: string }) => void;
  template: FlowTemplate | null;
}

const icons = [
  { value: 'Bot', label: 'Bot' },
  { value: 'Cpu', label: 'CPU' },
  { value: 'Workflow', label: 'Workflow' },
  { value: 'HelpCircle', label: 'HelpCircle' },
  { value: 'FileText', label: 'FileText' },
];

export function AutomationTemplateForm({ isOpen, onOpenChange, onSave, template }: AutomationTemplateFormProps) {
  const form = useForm<TemplateFormValues>({
    resolver: zodResolver(templateSchema),
    defaultValues: template || {
      name: '',
      description: '',
      icon: '',
    },
  });
  
  React.useEffect(() => {
      form.reset(template || { name: '', description: '', icon: ''});
  }, [template, isOpen, form]);

  const onSubmit = (values: TemplateFormValues) => {
    onSave(values);
  };

  return (
    <Dialog open={isOpen} onOpenChange={onOpenChange}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>{template ? 'Edit Template' : 'Create New Template'}</DialogTitle>
          <DialogDescription>
            Fill out the details for the automation template below.
          </DialogDescription>
        </DialogHeader>
        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4 py-4">
            <FormField
              control={form.control}
              name="name"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Template Name</FormLabel>
                  <FormControl>
                    <Input placeholder="e.g., Generate Personalized Messages" {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            <FormField
              control={form.control}
              name="description"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Description</FormLabel>
                  <FormControl>
                    <Textarea placeholder="Describe what this template does..." {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            <FormField
              control={form.control}
              name="icon"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Icon</FormLabel>
                  <Select onValueChange={field.onChange} defaultValue={field.value}>
                    <FormControl>
                      <SelectTrigger>
                        <SelectValue placeholder="Select an icon" />
                      </SelectTrigger>
                    </FormControl>
                    <SelectContent>
                      {icons.map(icon => (
                        <SelectItem key={icon.value} value={icon.value}>{icon.label}</SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                  <FormMessage />
                </FormItem>
              )}
            />
            <DialogFooter>
              <Button type="button" variant="outline" onClick={() => onOpenChange(false)}>Cancel</Button>
              <Button type="submit">Save Template</Button>
            </DialogFooter>
          </form>
        </Form>
      </DialogContent>
    </Dialog>
  );
}
