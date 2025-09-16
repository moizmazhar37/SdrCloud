
'use client';

import * as React from 'react';
import type { LegalDocument } from '@/lib/types';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Form, FormControl, FormDescription, FormField, FormItem, FormLabel, FormMessage } from '@/components/ui/form';
import { RadioGroup, RadioGroupItem } from '../ui/radio-group';
import { useToast } from '@/hooks/use-toast';
import { Switch } from '../ui/switch';
import { useRole } from '@/hooks/use-role';

const editorSchema = z.object({
  id: z.string().optional(),
  title: z.string().min(3, 'Title is required.'),
  content: z.string().min(10, 'Content must be at least 10 characters.'),
  visibility: z.enum(['public', 'in-app', 'both']),
  status: z.enum(['Active', 'Draft']),
  lastUpdated: z.string().optional(),
});

type EditorFormValues = z.infer<typeof editorSchema>;

type LegalDocumentEditorProps = {
  document: LegalDocument | null;
  onSave: (document: LegalDocument) => void;
  onCancel: () => void;
};

export function LegalDocumentEditor({ document, onSave, onCancel }: LegalDocumentEditorProps) {
  const { toast } = useToast();
  const { role, isReadOnly } = useRole();

  const form = useForm<EditorFormValues>({
    resolver: zodResolver(editorSchema),
    defaultValues: document || {
      title: '',
      content: '<h2>Section 1</h2>\n<p>Your content here.</p>',
      visibility: 'public',
      status: 'Draft',
    },
  });
  
  const onSubmit = (values: EditorFormValues) => {
    const docToSave = {
        ...values,
        lastUpdated: new Date().toISOString(),
    }
    onSave(docToSave as LegalDocument);
    toast({ title: 'Document Saved!', description: `"${values.title}" has been successfully saved.` });
  };
  
  if (role !== 'Owner' && role !== 'Admin') {
    return (
        <Card>
            <CardHeader>
                <CardTitle>Access Denied</CardTitle>
                <CardDescription>You do not have permission to edit legal documents.</CardDescription>
            </CardHeader>
        </Card>
    );
  }

  return (
    <Form {...form}>
      <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
        <div className="flex items-center justify-between mb-6">
            <div>
                <h1 className="text-3xl font-bold tracking-tight">{document ? 'Edit Document' : 'Create New Document'}</h1>
                <p className="text-muted-foreground mt-1">
                Configure the content and visibility for this legal document.
                </p>
            </div>
            <div className="flex gap-2">
                <Button variant="outline" type="button" onClick={onCancel}>Cancel</Button>
                <Button type="submit" disabled={isReadOnly}>Save Document</Button>
            </div>
        </div>
        
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            <div className="lg:col-span-2 space-y-6">
                <Card>
                    <CardHeader>
                        <CardTitle>Content Editor</CardTitle>
                        <CardDescription>
                            Use the editor below to write the content of your document. Basic HTML tags like `h2`, `p`, `ul`, `li`, and `a` are supported for formatting.
                        </CardDescription>
                    </CardHeader>
                    <CardContent className="space-y-4">
                        <FormField
                          control={form.control}
                          name="content"
                          render={({ field }) => (
                              <FormItem>
                                  <FormLabel className="sr-only">Document Content</FormLabel>
                                  <FormControl>
                                    <Textarea {...field} rows={25} placeholder="<h2>Terms of Service</h2><p>Your terms go here...</p>" disabled={isReadOnly} />
                                  </FormControl>
                                  <FormMessage />
                              </FormItem>
                          )}
                        />
                    </CardContent>
                </Card>
            </div>
            <div className="lg:col-span-1 space-y-6">
                 <Card>
                    <CardHeader>
                        <CardTitle>Configuration</CardTitle>
                    </CardHeader>
                    <CardContent className="space-y-6">
                        <FormField control={form.control} name="title" render={({ field }) => ( <FormItem><FormLabel>Document Title</FormLabel><FormControl><Input {...field} placeholder="e.g., Terms of Service" disabled={isReadOnly} /></FormControl><FormMessage /></FormItem> )} />
                         <FormField
                            control={form.control}
                            name="visibility"
                            render={({ field }) => (
                                <FormItem>
                                <FormLabel>Visibility</FormLabel>
                                <RadioGroup onValueChange={field.onChange} defaultValue={field.value} className="space-y-1" disabled={isReadOnly}>
                                    <FormItem className="flex items-center space-x-2"><FormControl><RadioGroupItem value="public" /></FormControl><FormLabel className="font-normal">Public Website Only</FormLabel></FormItem>
                                    <FormItem className="flex items-center space-x-2"><FormControl><RadioGroupItem value="in-app" /></FormControl><FormLabel className="font-normal">In-App Only</FormLabel></FormItem>
                                    <FormItem className="flex items-center space-x-2"><FormControl><RadioGroupItem value="both" /></FormControl><FormLabel className="font-normal">Both</FormLabel></FormItem>
                                </RadioGroup>
                                </FormItem>
                            )}
                         />
                          <FormField
                            control={form.control}
                            name="status"
                            render={({ field }) => (
                                <FormItem className="flex flex-row items-center justify-between rounded-lg border p-3 shadow-sm">
                                    <div className="space-y-0.5">
                                        <FormLabel>Status</FormLabel>
                                        <FormDescription>
                                        {form.getValues('status') === 'Active' ? 'This document is live.' : 'This document is a draft.'}
                                        </FormDescription>
                                    </div>
                                    <FormControl>
                                        <Switch
                                            checked={field.value === 'Active'}
                                            onCheckedChange={(checked) => field.onChange(checked ? 'Active' : 'Draft')}
                                            disabled={isReadOnly}
                                        />
                                    </FormControl>
                                </FormItem>
                            )}
                        />
                    </CardContent>
                </Card>
            </div>
        </div>
      </form>
    </Form>
  );
}
