
'use client';
import * as React from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from '@/components/ui/form';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { useToast } from '@/hooks/use-toast';
import { PlusCircle, Trash2, Eye } from 'lucide-react';
import { ScrollArea } from '@/components/ui/scroll-area';
import { CareersPreview } from '@/components/website/careers-preview';
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle, AlertDialogTrigger } from '@/components/ui/alert-dialog';
import { updateCareersPageContent } from '@/lib/data';
import { useBreadcrumbs } from '@/hooks/use-breadcrumbs';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';
import { useForm, useFieldArray } from 'react-hook-form';
import type { CareersPageFormValues } from '@/lib/types';


const jobOpeningSchema = z.object({
  title: z.string().min(1, 'Title is required.'),
  department: z.string().min(1, 'Department is required.'),
  location: z.string().min(1, 'Location is required.'),
  description: z.string().min(1, 'Description is required.'),
  applyLink: z.string().url('Please enter a valid URL.'),
});

const careersPageSchema = z.object({
  hero: z.object({
    title: z.string().min(1, 'Title is required.'),
    subtitle: z.string().min(1, 'Subtitle is required.'),
  }),
  jobOpenings: z.array(jobOpeningSchema),
});


export function CareersEditor({ content }: { content: CareersPageFormValues }) {
  const { toast } = useToast();
  const [showPreview, setShowPreview] = React.useState(true);
  const { setBreadcrumbs } = useBreadcrumbs();

  const form = useForm<CareersPageFormValues>({
    resolver: zodResolver(careersPageSchema),
    defaultValues: content,
  });
  
  React.useEffect(() => {
    setBreadcrumbs([
      { label: 'Website CMS', href: '/website-cms' },
      { label: 'Careers', href: '/website-cms/careers' },
    ]);
  }, [setBreadcrumbs]);


  const { fields, append, remove } = useFieldArray({
    control: form.control,
    name: 'jobOpenings',
  });

  const formData = form.watch();

  const onSubmit = async (values: CareersPageFormValues) => {
    try {
        await updateCareersPageContent(values);
        toast({ title: 'Careers Page Updated', description: 'Your changes have been saved.' });
    } catch (error) {
        console.error('Failed to update careers page:', error);
        toast({ variant: 'destructive', title: 'Error', description: 'Could not save changes.' });
    }
  };

  const handleAddNew = () => {
    append({ title: '', department: '', location: '', description: '', applyLink: '#' });
  };
  
  return (
    <Form {...form}>
      <form onSubmit={form.handleSubmit(onSubmit)} className="h-full">
        <div className="flex flex-col h-full">
            <div className="flex items-center justify-between pb-4 border-b">
                <div>
                    <h1 className="text-3xl font-bold tracking-tight">Careers Page Content</h1>
                    <p className="text-muted-foreground mt-1">
                      Manage the content and job listings for your careers page.
                    </p>
                </div>
                <div className='flex gap-2'>
                    <Button variant="outline" onClick={() => setShowPreview(!showPreview)} type="button">
                        <Eye className="mr-2"/>
                        {showPreview ? 'Hide' : 'Show'} Preview
                    </Button>
                    <Button type="submit">Save All Changes</Button>
                </div>
            </div>

            <div className="flex-1 grid grid-cols-1 lg:grid-cols-2 gap-6 overflow-hidden pt-4">
                <div className="h-full lg:col-span-1">
                   <ScrollArea className="h-full pr-6">
                     <div className="space-y-6">
                        <Card>
                            <CardHeader><CardTitle>Hero Section</CardTitle></CardHeader>
                            <CardContent className="space-y-4">
                                <FormField control={form.control} name="hero.title" render={({ field }) => (<FormItem><FormLabel>Title</FormLabel><FormControl><Input {...field} /></FormControl><FormMessage /></FormItem>)} />
                                <FormField control={form.control} name="hero.subtitle" render={({ field }) => (<FormItem><FormLabel>Subtitle</FormLabel><FormControl><Textarea {...field} /></FormControl><FormMessage /></FormItem>)} />
                            </CardContent>
                        </Card>
                        {fields.map((field, index) => (
                          <Card key={field.id}>
                            <CardHeader>
                              <div className="flex justify-between items-center">
                                <CardTitle>Job Opening #{index + 1}</CardTitle>
                                <AlertDialog>
                                    <AlertDialogTrigger asChild>
                                        <Button type="button" variant="destructive" size="sm">
                                            <Trash2 className="mr-2 h-4 w-4" /> Delete
                                        </Button>
                                    </AlertDialogTrigger>
                                    <AlertDialogContent>
                                        <AlertDialogHeader>
                                            <AlertDialogTitle>Are you sure?</AlertDialogTitle>
                                            <AlertDialogDescription>
                                                This action will permanently delete this job opening.
                                            </AlertDialogDescription>
                                        </AlertDialogHeader>
                                        <AlertDialogFooter>
                                            <AlertDialogCancel>Cancel</AlertDialogCancel>
                                            <AlertDialogAction onClick={() => remove(index)}>Delete</AlertDialogAction>
                                        </AlertDialogFooter>
                                    </AlertDialogContent>
                                </AlertDialog>
                              </div>
                            </CardHeader>
                            <CardContent className="space-y-4">
                              <FormField control={form.control} name={`jobOpenings.${index}.title`} render={({ field }) => (<FormItem><FormLabel>Title</FormLabel><FormControl><Input {...field} /></FormControl><FormMessage /></FormItem>)} />
                              <div className="grid grid-cols-2 gap-4">
                                <FormField control={form.control} name={`jobOpenings.${index}.department`} render={({ field }) => (<FormItem><FormLabel>Department</FormLabel><FormControl><Input {...field} /></FormControl><FormMessage /></FormItem>)} />
                                <FormField control={form.control} name={`jobOpenings.${index}.location`} render={({ field }) => (<FormItem><FormLabel>Location</FormLabel><FormControl><Input {...field} /></FormControl><FormMessage /></FormItem>)} />
                              </div>
                              <FormField control={form.control} name={`jobOpenings.${index}.description`} render={({ field }) => (<FormItem><FormLabel>Description</FormLabel><FormControl><Textarea {...field} rows={3} /></FormControl><FormMessage /></FormItem>)} />
                              <FormField control={form.control} name={`jobOpenings.${index}.applyLink`} render={({ field }) => (<FormItem><FormLabel>Apply Link</FormLabel><FormControl><Input {...field} /></FormControl><FormMessage /></FormItem>)} />
                            </CardContent>
                          </Card>
                        ))}
                        <Button type="button" variant="outline" onClick={handleAddNew}>
                          <PlusCircle className="mr-2 h-4 w-4" /> Add New Job
                        </Button>
                      </div>
                   </ScrollArea>
                </div>
                
                {showPreview && (
                    <div className="lg:col-span-1">
                        <div className="sticky top-20 h-[calc(100vh-6rem)]">
                            <Card className="h-full bg-muted rounded-lg overflow-hidden">
                                <div className="h-full bg-white">
                                    <CareersPreview {...formData} />
                                </div>
                            </Card>
                        </div>
                    </div>
                )}
            </div>
        </div>
      </form>
    </Form>
  );
}
