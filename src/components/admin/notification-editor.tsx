
'use client';

import * as React from 'react';
import type { SystemNotification } from '@/lib/types';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Switch } from '@/components/ui/switch';
import { Form, FormControl, FormDescription, FormField, FormItem, FormLabel, FormMessage } from '@/components/ui/form';
import { RadioGroup, RadioGroupItem } from '../ui/radio-group';
import { Badge } from '../ui/badge';
import { Copy } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';

const editorSchema = z.object({
  id: z.string().optional(),
  title: z.string().min(3, 'Title is required.'),
  description: z.string().min(3, 'Description is required.'),
  channel: z.enum(['Email', 'In-App']),
  status: z.enum(['Active', 'Draft']),
  subject: z.string().optional(),
  body: z.string().min(10, 'Body content is required.'),
  variables: z.array(z.string()).optional(),
});

type EditorFormValues = z.infer<typeof editorSchema>;

type NotificationEditorProps = {
  template: SystemNotification | null;
  onSave: (template: SystemNotification) => void;
  onCancel: () => void;
};

export function NotificationEditor({ template, onSave, onCancel }: NotificationEditorProps) {
  const { toast } = useToast();
  const form = useForm<EditorFormValues>({
    resolver: zodResolver(editorSchema),
    defaultValues: template || {
      title: '',
      description: '',
      channel: 'Email',
      status: 'Draft',
      subject: '',
      body: '',
      variables: [],
    },
  });
  
  const channel = form.watch('channel');

  const onSubmit = (values: EditorFormValues) => {
    onSave(values as SystemNotification);
  };
  
  const copyToClipboard = (text: string) => {
    navigator.clipboard.writeText(text);
    toast({ title: 'Copied!', description: `"${text}" copied to clipboard.` });
  }

  return (
    <Form {...form}>
      <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
        <div className="flex items-center justify-between mb-6">
            <div>
                <h1 className="text-3xl font-bold tracking-tight">{template ? 'Edit Template' : 'Create Template'}</h1>
                <p className="text-muted-foreground mt-1">
                Configure the content and settings for this notification.
                </p>
            </div>
            <div className="flex gap-2">
                <Button variant="outline" type="button" onClick={onCancel}>Cancel</Button>
                <Button type="submit">Save Template</Button>
            </div>
        </div>
        
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            <div className="lg:col-span-2 space-y-6">
                <Card>
                    <CardHeader>
                        <CardTitle>Content</CardTitle>
                        <CardDescription>
                            {channel === 'Email' ? 'Edit the subject and body of the email.' : 'Edit the content of the in-app alert.'}
                        </CardDescription>
                    </CardHeader>
                    <CardContent className="space-y-4">
                        {channel === 'Email' && (
                            <FormField
                            control={form.control}
                            name="subject"
                            render={({ field }) => (
                                <FormItem>
                                <FormLabel>Email Subject</FormLabel>
                                <FormControl>
                                    <Input {...field} placeholder="e.g., Welcome to SDRCloud.AI!" />
                                </FormControl>
                                <FormMessage />
                                </FormItem>
                            )}
                            />
                        )}
                         <FormField
                            control={form.control}
                            name="body"
                            render={({ field }) => (
                                <FormItem>
                                <FormLabel>Body</FormLabel>
                                <FormControl>
                                    <Textarea {...field} rows={12} placeholder="Type your message here. Use variables from the list on the right." />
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
                        <FormField control={form.control} name="title" render={({ field }) => ( <FormItem><FormLabel>Template Name</FormLabel><FormControl><Input {...field} /></FormControl><FormMessage /></FormItem> )} />
                        <FormField control={form.control} name="description" render={({ field }) => ( <FormItem><FormLabel>Description</FormLabel><FormControl><Textarea {...field} rows={3} /></FormControl><FormMessage /></FormItem> )} />
                         <FormField
                            control={form.control}
                            name="channel"
                            render={({ field }) => (
                                <FormItem>
                                <FormLabel>Channel</FormLabel>
                                <RadioGroup onValueChange={field.onChange} defaultValue={field.value} className="flex gap-4">
                                    <FormItem className="flex items-center space-x-2"><FormControl><RadioGroupItem value="Email" /></FormControl><FormLabel className="font-normal">Email</FormLabel></FormItem>
                                    <FormItem className="flex items-center space-x-2"><FormControl><RadioGroupItem value="In-App" /></FormControl><FormLabel className="font-normal">In-App Alert</FormLabel></FormItem>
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
                                        {form.getValues('status') === 'Active' ? 'This notification is live.' : 'This notification is a draft.'}
                                        </FormDescription>
                                    </div>
                                    <FormControl>
                                        <Switch
                                            checked={field.value === 'Active'}
                                            onCheckedChange={(checked) => field.onChange(checked ? 'Active' : 'Draft')}
                                        />
                                    </FormControl>
                                </FormItem>
                            )}
                        />
                    </CardContent>
                </Card>
                <Card>
                    <CardHeader>
                        <CardTitle>Personalization</CardTitle>
                        <CardDescription>Click to copy and paste variables into your content.</CardDescription>
                    </CardHeader>
                    <CardContent className="flex flex-wrap gap-2">
                        {template?.variables?.map(variable => (
                            <Badge 
                                key={variable} 
                                variant="secondary" 
                                className="cursor-pointer hover:bg-primary hover:text-primary-foreground"
                                onClick={() => copyToClipboard(variable)}
                            >
                                {variable} <Copy className="ml-2 h-3 w-3" />
                            </Badge>
                        ))}
                         {(!template?.variables || template.variables.length === 0) && (
                            <p className="text-xs text-muted-foreground">No variables for this template.</p>
                         )}
                    </CardContent>
                </Card>
            </div>
        </div>
      </form>
    </Form>
  );
}
